# Backend

## Layers

```
page or form
  -> server action or route      checks input (Zod), limit, role
    -> service (src/features/*)  business rules
      -> database                constraints and row level security
```

Each layer checks for itself. A mistake in one must not open the data.

## Rules

| Area | Rule |
|---|---|
| Input | One Zod schema per form, shared by browser and server. Reject unknown fields. |
| Enquiries | Save only through `create_enquiry()`. The form makes one `request_id`, so a double tap or bad network never creates two. |
| Email | Never send inside the save. A job reads `email_queue`, retries after 1, 5, 30 and 120 minutes, then marks failed. Admin shows failed ones. |
| Limits | `use_limit()` on enquiry, contact, crop form, login and assistant. Start with 5 enquiries an hour per phone and 20 per IP. |
| Bots | Hidden honeypot field first. Add a CAPTCHA only if spam arrives. |
| Admin | `requireStaff()` or `requireOwner()` is the first line of every admin page and action. Two-step login for owners. |
| Roles | Staff handle enquiries and products. Only the owner changes roles, settings and the assistant limit. The database currently lets any staff edit settings: add an owner-only policy in a new migration. |
| Change log | `change_log` records product, rate, setting, role and enquiry status changes. Pass the real user, not the service key, for admin edits, or the name is lost. |
| Files | Photos: JPG, PNG or WebP up to 5 MB. Check the real file type, use a random name, resize. Customer papers go in a private bucket with links that expire. |
| Errors | Customer sees a plain sentence and a short code. The full error goes to the log without phone numbers or keys. |
| Headers | Content Security Policy, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, no framing. |
| Speed | Cache products and refresh the cache when admin saves. Do not cache anything personal. |
| Database | Every change is a new migration file. Never edit a table by hand on the live project. |

## Two projects

Use one Supabase project for testing and one for live. Preview deployments use the test one. Test data never enters live.

## Scheduled jobs

| Job | When |
|---|---|
| Send waiting emails | Every 5 minutes, plus once right after an enquiry |
| `clean_old()` | Daily |
| Backup check | Weekly |

Protect job routes with a secret header. Check which intervals the Vercel plan allows; Supabase Cron is the alternative.

## Backup

Check what backup the chosen Supabase plan includes. If it has none, export the database weekly to private storage. Practise one restore before launch.

## Tests that must pass

- A visitor cannot read enquiries, profiles, chats or the change log
- A customer sees only their own enquiries and cannot change their role
- Every admin action fails without login and fails for a customer
- The same enquiry sent twice creates one row
- Email service down: the enquiry is still saved
- The sixth enquiry in an hour from one phone is refused politely
- Browser: menu on phone, filters, full quote form, admin login, one status change

Run type check, lint, unit tests and browser tests on every pull request with GitHub Actions.

## Watch after launch

Error tracking, an uptime check on `/api/health`, and an alert to the owner when an email fails or the assistant limit is reached.
