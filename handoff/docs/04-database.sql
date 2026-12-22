-- Maa Sarswati: first launch schema (Supabase / PostgreSQL). Run once in the Supabase SQL editor.
-- Rule: visitors can only READ visible products, rates and settings.
-- Enquiries and crop offers are written ONLY by server code that uses the service role key.

create type public.user_role as enum ('customer', 'staff', 'owner');
create type public.account_type as enum ('business', 'home', 'farmer', 'partner');
create type public.approval_status as enum ('approved', 'waiting', 'papers_needed', 'rejected');
create type public.enquiry_status as enum ('new', 'contacted', 'quotation_sent', 'converted', 'closed');
create type public.buyer_kind as enum ('business', 'home');

create table public.divisions (
  id text primary key,
  name_en text not null, name_hi text not null,
  intro text not null default '', sort int not null default 0
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  division_id text not null references public.divisions(id),
  name_en text not null, name_hi text not null,
  summary text not null default '', description text not null default '',
  specs jsonb not null default '[]',            -- [{"label":"Pack size","value":"50 kg"}]
  search_words text not null default '',        -- "gehu gehun गेहूं"
  tile_bg text not null default '#16306b', tile_ink text not null default '#ffffff',
  units text[] not null default '{kg}',
  is_visible boolean not null default true, is_featured boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.products (division_id, sort);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  path text not null, alt text not null default '', sort int not null default 0
);
create index on public.product_images (product_id, sort);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'customer',
  account_type public.account_type not null default 'home',
  approval public.approval_status not null default 'approved',
  full_name text not null default '', phone text, email text,
  business_name text, gstin text check (gstin is null or gstin ~ '^[0-9A-Z]{15}$'),
  village text, district text, state text, pin text,
  language text not null default 'en' check (language in ('en', 'hi')),
  whatsapp_ok boolean not null default false,
  created_at timestamptz not null default now()
);

create sequence public.enquiry_no start 1001;
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default ('MS-' || nextval('public.enquiry_no')),
  buyer public.buyer_kind not null,
  full_name text not null check (length(full_name) between 2 and 120),
  phone text not null check (phone ~ '^\+91[6-9][0-9]{9}$'),
  email text, business_name text, buyer_type text, gstin text,
  city text not null, state text, pin text,
  needed_by date, delivery text, message text check (length(message) <= 3000),
  status public.enquiry_status not null default 'new',
  assigned_to uuid references public.profiles(id) on delete set null,
  customer_id uuid references public.profiles(id) on delete set null,
  call_again_on date,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.enquiries (status, created_at desc);
create index on public.enquiries (phone);
create index on public.enquiries (customer_id);

create table public.enquiry_items (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null, quantity numeric(12,2) not null check (quantity > 0),
  unit text not null, note text
);
create index on public.enquiry_items (enquiry_id);

create table public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  body text not null, created_at timestamptz not null default now()
);
create index on public.enquiry_notes (enquiry_id, created_at);

create table public.crop_offers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null, phone text not null check (phone ~ '^\+91[6-9][0-9]{9}$'),
  crop text not null, quantity_quintal numeric(10,2) not null check (quantity_quintal > 0),
  village text not null, ready_from date, dried text, transport text,
  status text not null default 'new' check (status in ('new', 'visit_fixed', 'bought', 'not_bought')),
  created_at timestamptz not null default now()
);

create table public.rates (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  grade text not null default '', unit text not null, price numeric(12,2) not null check (price >= 0),
  is_published boolean not null default false, updated_at timestamptz not null default now(),
  unique (product_id, grade, unit)
);

create table public.settings (             -- phone, timings, GSTIN, licence numbers...
  key text primary key, value text not null default '',
  is_public boolean not null default false  -- false = not confirmed yet, never shown on the site
);

-- helpers ------------------------------------------------------------------
create function public.touch() returns trigger language plpgsql set search_path = '' as
$$ begin new.updated_at = now(); return new; end $$;
create trigger t_products before update on public.products for each row execute function public.touch();
create trigger t_enquiries before update on public.enquiries for each row execute function public.touch();
create trigger t_rates before update on public.rates for each row execute function public.touch();

create function public.new_profile() returns trigger language plpgsql security definer set search_path = '' as
$$ begin insert into public.profiles (id, phone, email) values (new.id, new.phone, new.email); return new; end $$;
create trigger t_new_user after insert on auth.users for each row execute function public.new_profile();

create function public.is_staff() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = (select auth.uid()) and role in ('staff', 'owner')) $$;

-- row level security ---------------------------------------------------------
alter table public.divisions enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.profiles enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_items enable row level security;
alter table public.enquiry_notes enable row level security;
alter table public.crop_offers enable row level security;
alter table public.rates enable row level security;
alter table public.settings enable row level security;

create policy "read divisions" on public.divisions for select using (true);
create policy "read visible products" on public.products for select using (is_visible or public.is_staff());
create policy "read images" on public.product_images for select
  using (exists (select 1 from public.products p where p.id = product_id and (p.is_visible or public.is_staff())));
create policy "read published rates" on public.rates for select using (is_published or public.is_staff());
create policy "read public settings" on public.settings for select using (is_public or public.is_staff());

create policy "staff divisions" on public.divisions for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff products" on public.products for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff images" on public.product_images for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff rates" on public.rates for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff settings" on public.settings for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff enquiries" on public.enquiries for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff items" on public.enquiry_items for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff notes" on public.enquiry_notes for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff crops" on public.crop_offers for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "own enquiries" on public.enquiries for select to authenticated using (customer_id = (select auth.uid()));
create policy "own items" on public.enquiry_items for select to authenticated
  using (exists (select 1 from public.enquiries e where e.id = enquiry_id and e.customer_id = (select auth.uid())));

create policy "own profile read" on public.profiles for select to authenticated using (id = (select auth.uid()) or public.is_staff());
create policy "own profile change" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- A person may change only these columns. role and approval are changed by server code only.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name, business_name, gstin, village, district, state, pin, language, whatsapp_ok) on public.profiles to authenticated;

-- starting data --------------------------------------------------------------
insert into public.divisions (id, name_en, name_hi, sort) values
  ('agri', 'Agricultural products', 'अनाज', 1),
  ('fert', 'Fertilizers', 'खाद', 2),
  ('build', 'Construction materials', 'निर्माण', 3);

insert into public.products (slug, division_id, name_en, name_hi, summary, search_words, tile_bg, tile_ink, units, is_featured, sort) values
  ('wheat', 'agri', 'Wheat', 'गेहूं', 'Whole wheat grain for milling, trading and home use.', 'gehu gehun गेहूं', '#f5b81c', '#1a2233', '{quintal,kg,tonne}', true, 1),
  ('rice', 'agri', 'Rice', 'चावल', 'Rice for wholesale lots and household buying.', 'chawal चावल', '#1b7a4b', '#ffffff', '{quintal,kg,tonne}', false, 2),
  ('moong', 'agri', 'Moong', 'मूंग', 'Green gram, supplied whole.', 'mung मूंग', '#3f6f1d', '#ffffff', '{quintal,kg,tonne}', false, 3),
  ('chana', 'agri', 'Chana', 'चना', 'Chickpeas for dal mills, traders and kitchens.', 'chickpea चना', '#8a4b16', '#ffffff', '{quintal,kg,tonne}', false, 4),
  ('masoor', 'agri', 'Masoor', 'मसूर', 'Red lentils for wholesale and retail buyers.', 'masur मसूर', '#b92d1d', '#ffffff', '{quintal,kg,tonne}', false, 5),
  ('arhar', 'agri', 'Arhar / Toor dal', 'अरहर दाल', 'Pigeon pea dal, an everyday staple.', 'toor tur dal अरहर', '#f5b81c', '#7a1a0e', '{quintal,kg,tonne}', false, 6),
  ('seeds', 'agri', 'Seeds', 'बीज', 'Seeds for the coming sowing season.', 'beej बीज', '#17693a', '#ffe28a', '{quintal,kg,tonne}', false, 7),
  ('urea', 'fert', 'Urea', 'यूरिया', 'Nitrogen fertilizer for leafy growth.', 'yuria यूरिया khad', '#17699c', '#ffffff', '{bags,tonne}', false, 8),
  ('dap', 'fert', 'DAP', 'डीएपी', 'Phosphorus and nitrogen, used at sowing.', 'डीएपी khad', '#7a3d10', '#ffffff', '{bags,tonne}', true, 9),
  ('npk', 'fert', 'NPK', 'एनपीके', 'Nitrogen, phosphorus and potassium together.', 'एनपीके khad', '#17693a', '#ffffff', '{bags,tonne}', false, 10),
  ('mixture', 'fert', 'Mixture fertilizers', 'मिक्सचर खाद', 'Blended nutrients for different crops.', 'khad मिक्सचर', '#a3341f', '#ffe28a', '{bags,tonne}', false, 11),
  ('liquid', 'fert', 'Liquid fertilizers', 'तरल खाद', 'Liquid nutrients for spraying or drip.', 'khad तरल', '#0f6f68', '#ffffff', '{litre,pcs}', false, 12),
  ('cement', 'build', 'Cement', 'सीमेंट', 'Cement for foundations, slabs and plaster.', 'siment सीमेंट', '#39445a', '#ffffff', '{bags,tonne}', true, 13),
  ('tmt', 'build', 'TMT steel', 'सरिया', 'TMT bars for columns, beams and slabs.', 'sariya saria steel rebar सरिया', '#f3e4bd', '#16306b', '{tonne,kg,pcs}', true, 14),
  ('pipes', 'build', 'Pipes', 'पाइप', 'Pipes for water supply and drainage.', 'pipe पाइप', '#17699c', '#ffffff', '{pcs}', false, 15),
  ('electrical', 'build', 'Electrical items', 'बिजली सामान', 'Wiring and fittings for homes and sites.', 'wire taar बिजली', '#b92d1d', '#ffe28a', '{pcs}', false, 16),
  ('hardware', 'build', 'Hardware', 'हार्डवेयर', 'Fasteners, fittings and everyday site hardware.', 'bolt nut हार्डवेयर', '#4a3b78', '#ffffff', '{pcs}', false, 17);

insert into public.settings (key, value, is_public) values
  ('phone', '+91 84341 09055', true),
  ('email', 'contact@maasarswati.com', true),
  ('address', 'Taropur, Narhat, Nawada, Bihar', true),
  ('pin', '', false),
  ('timings', '', false),
  ('gstin', '', false),
  ('fssai', '', false),
  ('fertilizer_licence', '', false),
  ('iso_certificate', '', false),
  ('farmer_accounts', '', false),
  ('business_partners', '', false);
