-- Maa Sarswati: second migration. Run after 04-database.sql.
-- Filters, one-step enquiry saving, email queue, rate limits, change log, AI assistant.
-- Every function here is for server code only (service_role), except where noted.

-- 1. Filters -------------------------------------------------------------------
alter table public.products add column product_type text not null default '';
update public.products set product_type = case
  when slug in ('wheat', 'rice') then 'Grain'
  when slug in ('moong', 'chana', 'masoor', 'arhar') then 'Dal and pulses'
  when slug = 'seeds' then 'Seeds'
  when slug in ('urea', 'dap', 'npk', 'mixture') then 'Khad in bags'
  when slug = 'liquid' then 'Liquid khad'
  when slug in ('cement', 'tmt') then 'Cement and steel'
  else 'Pipes and fittings' end;
create index on public.products (product_type);
create index on public.products using gin (units);

-- 2. Enquiry: never saved twice, never half saved --------------------------------
alter table public.enquiries add column request_id uuid unique;   -- made once by the browser form
alter table public.enquiries add column source text not null default 'form' check (source in ('form', 'list', 'contact', 'assistant'));

create table public.email_queue (
  id uuid primary key default gen_random_uuid(),
  kind text not null, enquiry_id uuid references public.enquiries(id) on delete cascade,
  status text not null default 'waiting' check (status in ('waiting', 'sent', 'failed')),
  tries int not null default 0, last_error text,
  next_try_at timestamptz not null default now(), created_at timestamptz not null default now()
);
create index on public.email_queue (status, next_try_at);

create function public.create_enquiry(p jsonb, p_items jsonb, p_customer uuid default null)
returns text language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_ref text; v_req uuid := (p->>'request_id')::uuid;
begin
  if v_req is null then raise exception 'request_id is required'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'send 1 to 30 items'; end if;
  insert into public.enquiries (request_id, source, buyer, full_name, phone, email, business_name, buyer_type, gstin,
      city, state, pin, needed_by, delivery, message, customer_id)
  values (v_req, coalesce(p->>'source', 'form'), (p->>'buyer')::public.buyer_kind, p->>'full_name', p->>'phone', p->>'email',
      p->>'business_name', p->>'buyer_type', p->>'gstin', p->>'city', p->>'state', p->>'pin',
      (p->>'needed_by')::date, p->>'delivery', p->>'message', p_customer)
  on conflict (request_id) do nothing returning id, ref into v_id, v_ref;
  if v_id is null then                                   -- the same form was sent again
    select ref into v_ref from public.enquiries where request_id = v_req; return v_ref;
  end if;
  insert into public.enquiry_items (enquiry_id, product_id, product_name, quantity, unit, note)
  select v_id, pr.id, coalesce(pr.name_en, i->>'product_name'), (i->>'quantity')::numeric, i->>'unit', i->>'note'
  from jsonb_array_elements(p_items) i left join public.products pr on pr.slug = i->>'slug' and pr.is_visible;
  insert into public.email_queue (kind, enquiry_id) values ('new_enquiry', v_id);
  return v_ref;
end $$;

-- 3. Rate limits. Returns false when the limit is over. --------------------------
create table public.rate_limits (
  key text not null, window_start timestamptz not null, hits int not null default 0,
  primary key (key, window_start)
);
create function public.use_limit(p_key text, p_max int, p_seconds int)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_hits int;
begin
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, to_timestamp(floor(extract(epoch from now()) / p_seconds) * p_seconds), 1)
  on conflict (key, window_start) do update set hits = r.hits + 1 returning hits into v_hits;
  return v_hits <= p_max;
end $$;

-- 4. Change log: who changed what in admin ----------------------------------------
create table public.change_log (
  id bigint generated always as identity primary key,
  actor_id uuid, table_name text not null, row_id text not null, action text not null,
  before jsonb, after jsonb, created_at timestamptz not null default now()
);
create index on public.change_log (table_name, row_id, created_at desc);
create function public.log_change() returns trigger language plpgsql security definer set search_path = '' as $$
declare o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end; n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
begin
  insert into public.change_log (actor_id, table_name, row_id, action, before, after)
  values (auth.uid(), tg_table_name, coalesce(n->>'id', n->>'key', o->>'id', o->>'key'), lower(tg_op), o, n);
  return null;
end $$;
create trigger log_products after insert or update or delete on public.products for each row execute function public.log_change();
create trigger log_rates after insert or update or delete on public.rates for each row execute function public.log_change();
create trigger log_settings after insert or update or delete on public.settings for each row execute function public.log_change();
create trigger log_status after update of status, assigned_to on public.enquiries for each row execute function public.log_change();
create trigger log_role after update of role, approval on public.profiles for each row execute function public.log_change();

-- 5. AI assistant -------------------------------------------------------------------
create table public.ai_answers (                 -- the only company facts the assistant may state
  id uuid primary key default gen_random_uuid(),
  question text not null, answer text not null, is_approved boolean not null default false,
  updated_at timestamptz not null default now()
);
create table public.ai_chats (
  id uuid primary key default gen_random_uuid(),
  visitor_hash text not null, customer_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(), last_at timestamptz not null default now()
);
create table public.ai_messages (
  id bigint generated always as identity primary key,
  chat_id uuid not null references public.ai_chats(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')), body text not null check (length(body) <= 8000),
  not_answered boolean not null default false,
  tokens_in int not null default 0, tokens_out int not null default 0,
  created_at timestamptz not null default now()
);
create index on public.ai_messages (chat_id, id);
create index on public.ai_messages (created_at);

create function public.ai_tokens_today() returns bigint language sql stable security definer set search_path = '' as
$$ select coalesce(sum(tokens_in + tokens_out), 0) from public.ai_messages
   where created_at >= date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata' $$;

-- run once a day
create function public.clean_old(p_chat_days int default 90) returns void language sql security definer set search_path = '' as $$
  delete from public.ai_chats where last_at < now() - make_interval(days => p_chat_days);
  delete from public.rate_limits where window_start < now() - interval '2 days';
$$;

insert into public.settings (key, value, is_public) values
  ('ai_enabled', 'false', true), ('ai_daily_tokens', '200000', false), ('ai_per_hour', '20', false), ('ai_keep_days', '90', false);
insert into public.ai_answers (question, answer, is_approved) values
  ('What do you sell?', 'Agricultural products, fertilizers and construction materials.', true),
  ('How do I get a rate?', 'Make a list and send a request. The team confirms the rate.', true),
  ('How do I sell my crop?', 'Fill the crop form with crop, quantity and village. The team will contact you.', true),
  ('What are your timings?', '', false), ('Which places do you deliver to?', '', false), ('How can I pay?', '', false);

-- 6. Security ------------------------------------------------------------------------
alter table public.email_queue enable row level security;
alter table public.rate_limits enable row level security;    -- no policy: server only
alter table public.change_log enable row level security;
alter table public.ai_answers enable row level security;
alter table public.ai_chats enable row level security;
alter table public.ai_messages enable row level security;
create policy "staff read queue" on public.email_queue for select to authenticated using (public.is_staff());
create policy "staff read log" on public.change_log for select to authenticated using (public.is_staff());
create policy "staff answers" on public.ai_answers for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff read chats" on public.ai_chats for select to authenticated using (public.is_staff());
create policy "staff read messages" on public.ai_messages for select to authenticated using (public.is_staff());

revoke execute on function public.create_enquiry(jsonb, jsonb, uuid), public.use_limit(text, int, int),
  public.ai_tokens_today(), public.clean_old(int) from public, anon, authenticated;
grant execute on function public.create_enquiry(jsonb, jsonb, uuid), public.use_limit(text, int, int),
  public.ai_tokens_today(), public.clean_old(int) to service_role;
