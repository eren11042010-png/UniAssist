# UniAssist Official Website

## Authentication setup

1. Create a Supabase project.
2. Copy `/.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
   - `VITE_SUPABASE_PUBLISHABLE_KEY` is also accepted as a fallback.
4. In Supabase, enable Email auth.
5. Configure the site URL and redirect URLs:
   - Local: `http://localhost:5173/reset-password`
   - Production: `https://your-domain/reset-password`
6. Apply `supabase/migrations/202612100001_initial_uniassist_schema.sql`.
7. Configure an email provider or use Supabase's development email service for testing.
8. Do not add a Supabase service-role key to this website or any `VITE_*` variable.

## Development

```powershell
npm install
npm run dev
npm run build
```
