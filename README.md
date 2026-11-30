# Chemistry Academy Website

Next.js (JavaScript + JSX) · normal CSS · Supabase (database, auth, storage).
No Tailwind, no TypeScript, no online payments.

## 1. Run it on your computer

1. Install **Node.js 20 or newer** from https://nodejs.org
2. Open a terminal in this folder and run: `npm install`
3. Copy `.env.example` to a new file named `.env.local` and fill in the three values (see step 2 below).
4. Run `npm run dev` and open http://localhost:3000

## 2. Set up Supabase (one time)

1. Create a free project at https://supabase.com
2. **Project Settings → API**: copy the *Project URL* and the *anon public* key into `.env.local`
   (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
   Never use or share the `service_role` key – this project does not need it.
3. **SQL Editor → New query**: paste the whole of `supabase/schema.sql` and click **Run**.
   This creates all tables, security rules (RLS) and the two storage buckets.
4. *(Optional)* run `supabase/sample_courses.sql` the same way to get 4 starter courses.

## 3. Create your admin login

1. Supabase → **Authentication → Users → Add user** → enter your email and a strong password
   (tick “Auto Confirm User”).
2. In the SQL Editor run (use your own email):

   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
3. Supabase → **Authentication → Sign In / Providers** → turn **OFF** “Allow new users to sign up”.
   (Nobody can become an admin by registering; admin needs `role = 'admin'` in `profiles`.)
4. Open http://localhost:3000/admin and sign in.

## 4. First things to do in the admin

1. **Website Settings** – academy name, logo, faculty details/photo, email, WhatsApp number, social links.
2. **Courses** – edit or add courses, set price + currency (AED, INR, …), publish.
3. Submit a test enquiry on `/contact` and check it appears under **Enquiries**.

## 5. Deploy (Vercel)

1. Upload this project to a GitHub repository (`.env.local` is git-ignored – good).
2. Import it on https://vercel.com and add the same three environment variables
   (set `NEXT_PUBLIC_SITE_URL` to your real domain).
3. Deploy. Then in Supabase → **Authentication → URL Configuration** set the Site URL to your domain.

## How private data stays private

| Data | Who can see it |
|---|---|
| Published courses, published testimonials, website settings, active batches | Public |
| Enquiries, students, batch members, **Zoom links & passcodes** | Admins only (RLS has no public policy; `anon` role is revoked) |
| Enquiry submission | Public can only *insert* through the `submit_enquiry` database function (validated, duplicate-protected, rate-limited) |
| Study material marked **Enrolled Students Only** | Admins only. Stored in a private bucket |
| Study material marked **Public** + published | Public, via short-lived signed links |
| Admin pages | Middleware + server layout both check Supabase login **and** `profiles.role = 'admin'` |

## Project structure

```
app/(site)/…        public pages (home, about, courses, live-classes, study-material, contact, legal)
app/admin/…         admin login + dashboard sections
app/api/enquiries   enquiry API (server-side validation)
components/         public components;  components/admin/ = dashboard components
lib/                helpers, Supabase clients, validation, time-zone helpers
styles/             globals.css, components.css, admin.css (plain CSS)
supabase/           schema.sql (+ sample_courses.sql)
middleware.js       protects /admin
```

## Notes

- Class times are stored with a time zone and always shown in **Dubai/UAE time and India time**.
- In **Zoom Classes**, the copy button builds a ready-to-paste invitation for the batch WhatsApp group.
- Privacy Policy / Terms are neutral starter text – please have them reviewed for your jurisdiction.
- Testimonials start empty; add only genuine feedback.
