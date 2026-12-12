# Personal test setup (real-estate edition)

How to stand up your own copy of this CRM to try it out before it goes
into Boardroom. You need three accounts, all with free or low-cost
tiers: Supabase (database and sign-in), Meta for Developers (WhatsApp)
and Vercel (hosting). Plan on about an hour.

## 1. Database: Supabase

1. Create a new Supabase project (keep it separate from any live
   brokerage project). Note its **Project URL**, **anon key** and
   **service-role key** (Project Settings → API).
2. Apply every file in `supabase/migrations/`, in filename order. The
   easiest way is the Supabase CLI from this folder:
   `npx supabase link --project-ref <ref>` then `npx supabase db push`.
3. Authentication → URL Configuration: set the Site URL to your Vercel
   address (step 3) once you have it.

## 2. WhatsApp: Meta for Developers

1. At developers.facebook.com create an app of type **Business** and
   add the **WhatsApp** product. Meta gives you a free **test phone
   number** that can message up to five numbers you verify (add your
   own mobile under "To").
2. Note the **Phone number ID**, the **WhatsApp Business Account ID**
   and a token. The temporary token lasts 24 hours; for anything longer
   create a System User in Business Settings and give it a permanent
   token with `whatsapp_business_messaging` and
   `whatsapp_business_management`.
3. App Settings → Basic: note the **App secret** (and App ID).
4. After the app is deployed (step 3), WhatsApp → Configuration →
   Webhook: callback URL `https://<your-app>/api/whatsapp/webhook`,
   verify token = any phrase you also enter in the CRM's WhatsApp
   settings. Subscribe to the `messages` field.

## 3. Hosting: Vercel

1. Import this GitHub repository into Vercel (framework: Next.js).
2. Environment variables (names only here; values from the steps
   above):
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
     `SUPABASE_SERVICE_ROLE_KEY`
   - `ENCRYPTION_KEY`: 64 hex characters, e.g. from
     `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `META_APP_SECRET`, and optionally `META_APP_ID`
   - `NEXT_PUBLIC_SITE_URL`: your Vercel address
3. Deploy. Every merge to `main` redeploys automatically.

## 4. First run

1. Open the site, sign up (the first user owns the account).
2. Settings → WhatsApp: paste the phone number ID, WABA ID, token and
   the verify token from step 2.4, then save and run the health check.
3. Settings → Fields & tags → **Add real-estate starter**. This adds
   Buyer/Seller/Tenant/Landlord/Investor tags, contact fields (budget,
   preferred areas, pre-approval, move timeline…), **Buyers** and
   **Listings** pipelines, and four quick replies. Clicking it again
   adds nothing new.
4. From your own phone, message the test number. The chat appears in
   the inbox; reply from the CRM.

## Notes for the Boardroom integration later

- The optional AI reply assistant sends conversation text to OpenAI or
  Anthropic with your own key. Leave it off for real client chats until
  Boardroom's rule on personal information and online AI services has
  been applied to it.
- The real-estate kit is jurisdiction-neutral and lives in one file,
  `src/lib/real-estate/starter.ts`, applied by one API route, so it can
  later become a brokerage-level setting.
