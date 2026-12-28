# OPPORTUNITY OS — Full Starter

A bilingual English/Arabic student opportunity discovery app built with React, Vite, Tailwind CSS and Supabase.

## Included
- Responsive bilingual UI (English / Arabic RTL)
- Email/password sign-up and sign-in when Supabase is configured
- Student onboarding: interests, skills, education level, country, age and goals
- Student profile storage
- Opportunity discovery, search and category filter
- Explainable starter matching score based on profile tags
- Basic rule-based eligibility checks (unknown requirements stay unknown)
- Save opportunities
- Application tracker and notes
- Supabase SQL schema with Row Level Security policies
- Supabase Edge Function starter for a future server-side AI assistant
- Preview mode using browser localStorage when Supabase is not configured

## 1. Run the app

Install Node.js LTS, then open this folder in VS Code and run:

```bash
npm install
npm run dev
```

Open the Local URL printed by Vite, usually http://localhost:5173.

To test a production build:

```bash
npm run build
npm run preview
```

## 2. Connect Supabase (required for real accounts/cloud data)

1. Create a project in Supabase.
2. In Supabase Dashboard, open SQL Editor.
3. Open `supabase/schema.sql`, copy all SQL and run it.
4. Open Project Settings > API.
5. Copy the Project URL and the publishable/anon key (never the service_role key).
6. Copy `.env.example` to a new file named `.env.local` in this project root.
7. Fill in:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

8. Stop the Vite server with Ctrl+C and restart:

```bash
npm run dev
```

9. Test creating a new account and signing in. If email confirmation is enabled, confirm the email first.

Do not send your password, service_role key, or private credentials to anyone. The browser key used here is the publishable/anon key and is protected by database RLS; never use the service_role key in frontend code.

## 3. Add real opportunities

The two visible sample cards in preview mode are explicitly labelled DEMO DATA and use example.org. They are NOT real opportunities and must not be used to apply.

For real listings, an administrator should insert rows into `public.opportunities` through Supabase Dashboard or a trusted server-side admin tool. Set `is_published = true` only after checking the official organizer page.

Required fields:
- title
- organization
- category
- description
- official_url (official source)
- interest_tags and skill_tags
- deadline and eligibility fields when confirmed
- verified_at (date last checked)
- is_published = true

Never infer missing eligibility rules. Leave unknown fields empty and show them as unknown to students. Re-check deadlines and official links regularly.

## 4. What is implemented vs. what still needs configuration

Implemented in this starter:
- UI and bilingual navigation
- Supabase auth integration (once credentials and schema are configured)
- Onboarding and profile saving
- Opportunity browsing, filtering and saving
- Rule-based matching and basic eligibility checks
- Application tracking

Not a fully configured external service yet:
- No real opportunity catalogue is bundled; demo cards are clearly marked.
- Matching is a transparent tag-overlap baseline, not a trained AI model.
- AI assistant Edge Function is a safe placeholder until you configure a server-side AI provider.
- No automated web crawler or deadline verification is included.
- Admin opportunity-management interface is not included; manage listings securely in Supabase for now.
- Email delivery, production domain, monitoring, backups, privacy notice and parental/guardian workflows must be configured before public launch.

## 5. Security and privacy
- RLS policies limit profiles, saved opportunities and applications to their owner.
- Public users can read only published opportunities.
- Do not expose a Supabase service_role key in the frontend.
- Collect only data needed for recommendations. Avoid collecting sensitive personal information.
- Because students may be minors, review applicable privacy and consent requirements before public launch.
- Eligibility output is informational and never guarantees acceptance.

## 6. Troubleshooting
- `ENOENT package.json`: run commands from the folder containing package.json.
- `localhost refused`: ensure `npm run dev` is running and open the exact Local URL from terminal.
- Supabase connection error: verify `.env.local`, restart Vite, and check Project URL and anon/publishable key.
- Database relation/policy error: make sure the entire `supabase/schema.sql` ran successfully.
