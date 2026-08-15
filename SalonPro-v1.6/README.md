# 💇 SalonPro — Standalone Salon Management Software

A complete, ready-to-use salon & spa management app for the **US and UAE** markets.
It is a **single file** (`SalonPro.html`) that runs in any modern web browser — **no installation, no internet, no server, no accounts**. Just double-click and go.

---

## ✅ Why this fits the brief

| Requirement | How SalonPro delivers |
|---|---|
| **Standalone application** | One `.html` file. Runs offline in Chrome, Edge, Safari, Firefox. Works on Windows, Mac, tablets. |
| **Not too high-end / not too low-end** | Covers everything a real salon needs (booking, clients, POS, inventory, reports) without enterprise complexity or a monthly bill. |
| **Ready to use** | Ships with 3 full demo salons. Open the file → pick a demo → start clicking. |
| **Very easy to use** | Clean, modern interface. No manual required. Every action is 1–2 clicks. |
| **US & UAE ready** | Region presets: USD + Sales Tax (US) and AED + 5% VAT (UAE). Arabic language + right-to-left layout built in. |
| **Customizable going forward** | Salon name, logo, currency, tax rate & label, language, theme all editable in Settings. The code is organized in clear modules so new features drop in easily. |
| **Email from the system** | Email receipts/invoices to clients with one click, and email a data backup to yourself. |
| **2–3 demos** | Three complete demo businesses included (see below). |

---

## 🚀 Getting started (30 seconds)

1. Double-click **`SalonPro.html`** — it opens in your default browser.
2. On the welcome screen, pick a starter:
   - 🇺🇸 **Luxe Hair Studio** (US salon, USD, 8.25% sales tax)
   - 🇦🇪 **Royal Beauty Lounge** (Dubai salon, AED, 5% VAT)
   - 💆 **Serene Spa & Nails** (spa/nails, USD)
   - ✨ **Start empty** (blank — build your own from scratch)
3. Explore. Everything is live and editable.

> 💡 For your own salon, choose **Start empty**, then open **Settings** to enter your salon name, logo, region, currency and tax rate.

---

## 🧩 What's inside

- **Dashboard** — today's bookings, revenue today & this month, top services, upcoming appointments, a **reminders-to-send** panel, and a **new-online-bookings** alert.
- **Online Booking page** — a branded, mobile-friendly, bilingual page customers open via a link (`…#book`) to book themselves: pick service → professional → date/time (availability-aware, respects your business hours) → confirm.
- **Messaging & reminders** — one-click **WhatsApp / SMS / Email** confirmations, reminders and review requests, with **editable templates** in English & Arabic.
- **Appointments** — book, edit, filter, "Online" source tags, one-click "Bill" to turn an appointment into a sale.
- **Clients (CRM)** — profiles, contact info, notes, visit count, total spent, last visit, and **loyalty points**.
- **Services** — organized by category, with duration and price, plus a **one-click Service Library** of 80+ salon/spa services (including UAE favorites like Moroccan bath and henna).
- **Team** — staff members, roles, commission %, and per-person revenue.
- **Inventory** — products with cost, price, stock and low-stock alerts (stock auto-decrements on sale).
- **Billing & POS** — build a sale from services + products, apply discount, **add tips**, **redeem loyalty points**, auto-calculate tax/VAT, take payment, print or email the receipt.
- **Reports** — all-time revenue, tax collected, tips, average ticket, online-bookings count, 7-day revenue chart, revenue by service, team performance & estimated commission.
- **Settings** — salon profile, region/currency/tax, language, theme, **business hours**, **online booking**, **messaging templates**, **loyalty & tips**, and backup/restore.

## 🌐 Hosting & going live

See **HOSTING.md** to put the app online for real customers, where your data is stored, and how to back it up.

For the full **Tier 2 cloud upgrade** — real self-service online booking that lands in your schedule, the **same data synced across every device**, a **staff PIN lock**, and **automatic reminders** sent by a server each evening — follow **SETUP-CLOUD.md** (≈20 min). The app already ships with the Cloud & Security panel and hooks built in; the `cloud/` folder has the database schema, sync module, and reminder function.

---

## 💾 Where is my data?

All data is stored **privately in the browser on the device**, using local storage. Nothing is sent anywhere.

**Important:** because it's stored per-device/per-browser, use these habits:
- **Back up regularly:** Settings → *Export / Backup* downloads a `.json` file.
- **Move to a new computer:** copy `SalonPro.html`, open it, then Settings → *Restore Backup* and load your `.json`.

---

## ✉️ Emailing

- **Receipts to clients:** open any invoice → *Email receipt*. It opens your email app with the receipt pre-filled to the client.
- **Backup to yourself:** Settings → *Email backup to myself*.
- **Sending the software to someone:** simply attach `SalonPro.html` to any email — it's just one file.

---

## 🎨 Customizing going forward

Everything the average salon needs is in Settings (no coding). For deeper changes, the single file is written in clean, commented vanilla JavaScript organized into labelled sections:

```
DASHBOARD / APPOINTMENTS / CLIENTS / SERVICES / STAFF /
PRODUCTS / INVOICES(POS) / REPORTS / SETTINGS / DEMO DATA
```

Common future additions and where they'd go:
- **New language** → add a block to the `I18N` object.
- **New currency** → add one line to the `CURRENCIES` map.
- **New report / KPI** → extend the `vReports()` function.
- **Cloud sync / multi-location** → the `DB` object is a clean JSON schema; it can be pointed at an API later without rewriting the UI.

See **CUSTOMIZATION.md** for a developer walkthrough.

---

## 📁 Files in this package

| File | Purpose |
|---|---|
| `SalonPro.html` | The application — standalone/offline (this is the whole product). |
| `SalonPro-Cloud.html` | Same app with the **cloud engine baked in** (use this for online booking + sync). |
| `CLOUD-QUICKSTART.md` | The **easy, click-only** cloud setup (start here for cloud). |
| `SalonPro-Overview.html` | One-page visual overview — nice to show your friend / for sales. |
| `README.md` | This quick-start guide. |
| `HOSTING.md` | How to host it online, where data lives, and the cloud upgrade path. |
| `SETUP-CLOUD.md` | Turn on real online booking, multi-device sync & automatic reminders. |
| `cloud/` | The cloud kit: `schema.sql`, `salonpro-cloud.js`, `reminders/index.ts`. |
| `CUSTOMIZATION.md` | Developer guide for extending the app. |

---

*SalonPro v1.0 — built to be simple, complete, and easy to grow.*
