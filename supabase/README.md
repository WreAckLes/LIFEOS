# Supabase setup for LIFEOS

## 1. Create the database schema

1. Open the LIFEOS Supabase project.
2. Open **SQL Editor** and choose a new query.
3. Copy the complete contents of `migrations/202612150001_initial_lifeos_schema.sql` from this repository.
4. Run it once. It creates the initial tables, indexes, signup profile trigger, and row-level security policies.

The migration intentionally does not add sample job listings or fake user data. Opportunity rows must come from a verified source or an explicitly labelled demo import.

## 2. Configure the frontend

Create a local `.env.local` file based on the repository's `.env.example`:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_LEGACY_ANON_KEY
```

Use the Supabase **Project URL** and **Publishable key** (or legacy anon key). Never put a database password, service-role key, or secret key in frontend code, Vite variables, or Git.

For a deployed frontend, add the same two variables to the hosting provider's environment-variable settings and redeploy.

## 3. Verify

After applying the migration, run:

```sql
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_type = 'BASE TABLE'
order by table_name;
```

Expected application tables: `applications`, `blocks`, `connections`, `dismissed`, `education`, `experience`, `opportunities`, `profiles`, `saved`, and `skills`.

Then test signup/login and user-owned insert/read/update/delete operations through the app. The SQL migration being committed does not itself mean the migration has been applied or that the frontend is connected.
