# ☁️ SalonPro — Tier 2 Cloud Setup (real online booking + automatic reminders)

This turns SalonPro from single-device into a **live, multi-device system** where:
- customers **book online** and it lands in your schedule automatically,
- staff see the **same data on every device** (synced),
- **reminders send themselves** every evening (no clicking).

**Time:** ~20 minutes. **Cost:** free to start (see §7).

> ⚠️ **What I can and can't do for you.** I built and tested all the code (the app, the sync module, the schema, the reminder function). But I **can't create your Supabase/Meta/Twilio accounts or type in your API keys** — those are yours, and account/credential steps have to be done by you. Do the steps below and **send me any error you hit — I'll debug it with you.** The live round-trip is verified by you here at setup; everything up to that point is done.

The pieces live in this package:
- `cloud/schema.sql` — the database + security rules
- `cloud/salonpro-cloud.js` — the sync module the app loads
- `cloud/reminders/index.ts` — the automatic-reminder server function
- `SalonPro.html` — already has the **Cloud & Security** panel and hooks built in

---

## 1) Create a free Supabase project
1. Go to **https://supabase.com** → sign up → **New project**.
2. Pick a name and a strong database password; choose the region closest to your salon (e.g. **Frankfurt/Bahrain** for UAE, **US East** for the US).
3. Wait ~2 minutes for it to provision.

## 2) Create the tables + security rules
1. In your project: **SQL Editor → New query**.
2. Open `cloud/schema.sql`, copy everything, paste it in, click **Run**.
3. You should see the three tables under **Table Editor**: `salon_state`, `booking_config`, `booking_requests`.

## 3) Create a staff login
1. **Authentication → Users → Add user** → enter an email + password for yourself (and one per staff member who needs admin access).
2. (Optional) **Authentication → Providers → Email**: turn **Confirm email** off for the fastest start, or leave it on and confirm via the email link.

## 4) Get your keys
1. **Project Settings → API**.
2. Copy the **Project URL** (like `https://abcd.supabase.co`) and the **anon public** key.
   - The **anon** key is safe to put in the app (it's public by design; the security rules protect your data). **Never** put the **service_role** key in the app — that one is only for the server function in §6.

## 5) Turn on cloud mode in the app
You have two ways to include the sync module:

**Option A — keep it two files (simplest):** put `SalonPro.html` and `salonpro-cloud.js` in the same folder/host, and add this one line right before `</body>` in `SalonPro.html`:
```html
<script src="salonpro-cloud.js"></script>
```

**Option B — one file:** ask me and I'll hand you a **merged single-file cloud build** (the module baked in), so you still ship just one `.html`.

Then:
1. Open the app → **Settings → 🔐 Cloud Sync & Security**.
2. Paste your **Project URL**, **anon key**, and a **Salon ID** (any unique word, e.g. `luxe-hair` — use the SAME value in §6).
3. Tick **Enable cloud mode** → **Save** → **Test connection** (should say *Connected ✓*).
4. A **staff sign-in** box appears → log in with the user from step 3. Your data now syncs to the cloud and to every other signed-in device.
5. **Set a Staff PIN** in the same panel so the admin screens are locked on shared/hosted devices.

**Your online booking link** is your hosted app URL + `#book` (Settings → Online Booking → *Copy booking link*). Because cloud is on, customer bookings now flow into `booking_requests` and appear as toasts/among your appointments — with **no salon data exposed** to customers (they only ever read the safe `booking_config`).

> Hosting the files: any static host works — see **HOSTING.md** (Netlify Drop / Vercel / GitHub Pages). Put `SalonPro.html` + `salonpro-cloud.js` together.

## 6) Automatic reminders (the server function)
This is the part that sends reminders **by itself** each evening.

1. Install the Supabase CLI: https://supabase.com/docs/guides/cli
2. From this folder:
   ```bash
   supabase login
   supabase link --project-ref <your-project-ref>
   supabase functions deploy reminders --no-verify-jwt
   ```
   (`cloud/reminders/index.ts` is the function.)
3. Set secrets (service_role key is under Project Settings → API):
   ```bash
   supabase secrets set \
     SUPABASE_URL=https://abcd.supabase.co \
     SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY \
     SALON_ID=luxe-hair \
     CHANNEL=whatsapp
   ```
4. Add the secrets for your chosen channel (§7), then **schedule** the function to run daily:
   - Supabase Dashboard → **Edge Functions → your function → Schedules → New schedule**, cron `0 15 * * *` (that's 15:00 UTC — pick a time that's early evening in your timezone).

That's it — every day it finds tomorrow's appointments, sends each customer a reminder, and marks them reminded.

## 7) Choose a message channel

**WhatsApp (recommended for UAE)** — WhatsApp Business Cloud API (Meta):
- Create a Meta app + WhatsApp Business number (business.facebook.com).
- Because reminders are "business-initiated," WhatsApp requires a **pre-approved message template** with one text parameter. Create it, then set:
  ```bash
  supabase secrets set WA_PHONE_NUMBER_ID=... WA_TOKEN=... WA_TEMPLATE=your_template_name
  ```
- Cost: WhatsApp charges a small fee per conversation.

**SMS (simple, US-friendly)** — Twilio:
```bash
supabase secrets set CHANNEL=sms TWILIO_SID=... TWILIO_TOKEN=... TWILIO_FROM=+1XXXXXXXXXX
```
(US business SMS may require one-time A2P 10DLC registration.)

**Email (free & easy to test first)** — Resend:
```bash
supabase secrets set CHANNEL=email RESEND_KEY=... RESEND_FROM="Salon <you@yourdomain.com>"
```

> Tip: start with **email** to confirm the whole pipeline works end-to-end, then switch `CHANNEL` to whatsapp/sms.

### Rough monthly cost
- Supabase: **free** tier is plenty to start (upgrades ~$25/mo at scale).
- Hosting: **free** (Netlify/Vercel/GitHub Pages).
- Messages: pay-as-you-go — WhatsApp/SMS a few cents each; email effectively free at low volume.

---

## 8) Security notes
- The **anon key** in the app is meant to be public; your data is protected by the Row-Level Security policies in `schema.sql` (customers can only read the safe booking info and submit a request — they can't read clients or revenue).
- The **service_role key** lives ONLY in the server function's secrets — never in the HTML.
- The **Staff PIN** locks the admin UI on shared devices; Supabase login is the real authentication for data access.
- You're storing customer contact data — follow local rules (UAE **PDPL**, US state laws, GDPR if EU). Collect only what you need; honor deletion requests. *(General guidance, not legal advice.)*

---

## 9) I'm here to finish it with you
Send me:
- any red error from the SQL editor, the app's *Test connection*, or `supabase functions deploy`,
- and which channel you picked,

and I'll get it green. If you'd rather I hand you the **merged single-file cloud build** or tighten the security rules for a **multi-salon** setup, just say the word.
