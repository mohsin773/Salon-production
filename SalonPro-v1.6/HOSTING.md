# 🌐 SalonPro — Hosting, Data & Customization Guide

This guide answers three things:
1. **How to put SalonPro online** so real customers can use it (and book themselves).
2. **Where your data is stored** and how to keep it safe.
3. **How to change/extend anything** — including how I can help.

There are **two tiers**. Start with Tier 1 today; move to Tier 2 when your friend has paying salons that need automatic reminders and multi-device sync.

---

## 🧭 The two tiers at a glance

| | **Tier 1 — Standalone (today)** | **Tier 2 — Cloud (upgrade)** |
|---|---|---|
| Setup | Open a file, or drag it to a host | A small backend + hosting |
| Cost | **Free** | ~ $0–25 / month to start |
| Online booking page | ✅ Yes (`#book` link) | ✅ Yes (real-time, secure) |
| Confirmations & reminders | ✅ **One-click** WhatsApp/SMS/Email | ✅ **Fully automatic** (sent by a server) |
| Data location | This browser/device | Central cloud database |
| Multiple devices see same data | ❌ (each device separate) | ✅ Synced everywhere |
| Best for | Single reception desk, demos, pilots | Live multi-staff / multi-device salons |

You already have Tier 1. Everything below is optional growth.

---

## 1) Hosting the standalone app (Tier 1)

`SalonPro.html` is one self-contained file, so "hosting" just means putting that file somewhere a browser can open it.

### Option A — Netlify Drop (easiest, free, ~2 minutes)
1. Go to **https://app.netlify.com/drop**
2. Drag **`SalonPro.html`** onto the page.
3. You instantly get a public link like `https://your-salon.netlify.app/SalonPro.html`.
4. Your **online booking link** is that URL **+ `#book`**, e.g. `https://your-salon.netlify.app/SalonPro.html#book`.
5. (Optional) In Netlify settings, rename the site or add your own domain (e.g. `book.yoursalon.com`).

> Tip: rename the file to `index.html` before dropping, and the link becomes just `https://your-salon.netlify.app/` (and `/#book`).

### Option B — Vercel
Create a free account at vercel.com → "Add New Project" → drag the file (or a folder containing it) → deploy. Same `#book` rule for the booking link.

### Option C — GitHub Pages (free)
1. Create a GitHub repo, upload `SalonPro.html` (rename to `index.html`).
2. Repo → Settings → Pages → deploy from `main` branch.
3. Site appears at `https://<username>.github.io/<repo>/` and booking at `…/#book`.

### Option D — Any normal web host / cPanel
Upload `SalonPro.html` to the `public_html` (or `www`) folder via the host's File Manager or FTP. Done.

### Option E — No hosting at all
Keep the file on the salon's reception computer or tablet and open it in the browser. Use **Chrome/Edge → menu → "Install / Create shortcut"** to pin it like a native app. Customers can self-book on that tablet in kiosk mode.

### Sharing the booking page with customers
- The booking link is always your app URL **with `#book`** on the end.
- In the app: **Settings → Online Booking → Copy booking link**.
- Put that link in your **Instagram bio, Google Business Profile, WhatsApp, and printed QR codes** (generate a free QR from the link at any QR site).

⚠️ **Security note for Tier 1:** because it's one file, the `#book` page and the admin screens live in the same file, so a curious visitor could reach the admin screens by editing the URL. That's fine for a pilot, a demo, or a trusted reception tablet. For a truly public, locked-down booking site, use **Tier 2** (below), which separates the customer page from your private admin and adds a login.

---

## 2) Where is my data stored?

**Tier 1:** All data (clients, appointments, sales, settings) is stored **locally in the web browser** on the device you use, via the browser's `localStorage`. 

What this means in practice:
- ✅ Private — nothing leaves the device; no cloud, no accounts, no fees.
- ✅ Fast and works offline.
- ⚠️ **Per-device / per-browser.** The salon laptop and the owner's phone do **not** share data automatically. A customer booking from home on the standalone link saves to *their* browser, not yours — which is exactly why online booking becomes "real" only in Tier 2.
- ⚠️ Clearing the browser's site data, or "private/incognito" windows, will erase it.

### Backup discipline (important for Tier 1)
- **Settings → Export / Backup** downloads a dated `.json` file. Do this weekly (and before any big change).
- **Settings → Restore Backup** loads a `.json` onto any device — this is also how you move data to a new computer.
- Keep backups in Google Drive / iCloud / email so a lost laptop never means lost records.

---

## 3) Going live for real customers (Tier 2 — cloud upgrade)

When your friend signs real salons that need **automatic reminders** and **the same data on every device**, we move the data from the browser into a small cloud backend. The whole interface you already have stays the same — only where it reads/writes data changes.

### Recommended, low-cost stack
- **Database + login:** [Supabase](https://supabase.com) (free tier, Postgres) or Google **Firebase**. This gives real-time sync and secure staff logins.
- **Hosting:** Netlify or Vercel (free tier).
- **Automatic messages:**
  - **WhatsApp** (huge in the UAE) via the **WhatsApp Business Cloud API** (Meta) or **Twilio**.
  - **SMS** via **Twilio** or a regional gateway (e.g. Unifonic in the GCC).
  - **Email** via **SendGrid / Resend / Mailgun**.
- **Automatic reminders:** a tiny **scheduled function** (Supabase Edge Function / Netlify scheduled function / cron) that runs each evening, finds tomorrow's appointments, and sends the reminder message — no one has to click.

### What changes in the code
- The app already keeps **all data in one clean `DB` object** with `save()` / `load()`. In Tier 2 we swap those two functions to talk to Supabase/Firebase instead of `localStorage`. **The screens, booking flow, POS, and reports stay exactly as they are.**
- We split the public `#book` page onto its own address and lock the admin behind a login.

### Rough effort & cost
- Typical starting cost: **free to ~$25/month** depending on message volume (WhatsApp/SMS have small per-message fees).
- This is a focused upgrade — **I can do it with you** when you're ready (see section 4).

### Region notes
- **UAE:** WhatsApp is the preferred channel; the app already defaults to it. VAT (5%) invoicing is built in. For the WhatsApp *Business API* you'll verify a business number with Meta.
- **USA:** SMS/email are common; the app supports both. US carriers may require A2P 10DLC registration for business SMS via Twilio (a one-time setup).
- **Privacy:** you're storing customer contact data, so honor local rules (UAE **PDPL**, US state privacy laws, GDPR if you ever serve the EU): collect only what you need, don't share it, and let customers ask to be removed. *(General guidance, not legal advice.)*

---

## 4) Changing or extending anything — with my help

The app is **one file** of clean, commented, dependency-free code (see **CUSTOMIZATION.md** for the map and recipes). You can do a lot yourself in **Settings** with no code:
- Salon name, logo, address, phone, currency, tax/VAT rate & label
- Language (English / Arabic), light/dark theme
- Business hours, booking on/off, time-slot length, booking welcome message
- Message templates (confirmation / reminder / review) in each language
- Loyalty points (earn rate, point value) and tips on/off
- Add dozens of services in one click via **Services → Add from library**

### For anything deeper, just tell me — in plain English — what you want. Good requests look like:
- "Add a **gift card / voucher** feature."
- "Add **deposits** — take 20% when a customer books online."
- "Add **packages/memberships** (e.g. 5 blow-dries prepaid)."
- "Add a **staff login** so each stylist only sees their own calendar."
- "Add a **printable end-of-day VAT report** for the UAE."
- "Make the online booking page match my brand color **#E91E63** and my logo."
- "Set it up on the cloud (Tier 2) with automatic WhatsApp reminders." 

Include: what should happen, for whom (staff or customer), and any numbers (prices, %, timings). I'll implement it, test it, and hand you the updated file — same as this one.

### Handy: how to reset for a real salon
1. **Settings → Reset all data** (this clears the demo).
2. Set your salon profile, region, currency, tax, hours, and templates.
3. **Services → Add from library** to build your menu fast, then adjust prices.
4. Add your team, then start booking. Export a backup once it's set up.

---

*Questions or a change request? Send it over and I'll build it.*
