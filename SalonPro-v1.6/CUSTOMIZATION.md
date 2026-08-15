# 🛠️ SalonPro — Customization & Developer Guide

SalonPro is intentionally a **single, dependency-free HTML file**. There is no build step, no npm, no framework. This keeps it a true standalone app and makes it easy to hand off or extend. Open `SalonPro.html` in any code editor.

## Architecture at a glance

```
<style>   ...  design system (CSS variables → theming, light/dark, RTL)
<script>
  I18N        → translation dictionaries (en, ar)
  DB          → the entire data model (one JSON object)
  save/load   → persistence via localStorage
  helpers     → money(), fmtDate(), uid(), esc(), etc.
  toast/modal → UI primitives
  render()    → top-level renderer + hash router
  vDashboard / vAppointments / vClients / vServices / vStaff /
  vProducts  / vInvoices / vReports / vSettings   → one function per screen
  buildDemo() → the 3 seeded demo businesses
```

Everything reacts to one global object, `DB`. Change `DB`, call `save()`, then `render()`.

## Data model (`DB`)

```js
DB = {
  settings: { salonName, logo, region, currency, currencySymbol,
              taxRate, taxLabel, address, phone, email, lang,
              theme, invoiceCounter, setupDone },
  clients:      [{ id, name, phone, email, notes, created }],
  staff:        [{ id, name, role, commission, phone, email }],
  services:     [{ id, name, category, duration, price }],
  products:     [{ id, name, category, sku, cost, price, stock, lowStock }],
  appointments: [{ id, clientId, serviceId, staffId, date, time, status, notes }],
  invoices:     [{ id, no, clientId, date, items:[{type,refId,name,price,qty,staffId}],
                   discount, subtotal, tax, total, payment, status }]
}
```

Because it's plain JSON, this same schema can later be served from a REST API or synced to the cloud with **no UI rewrite** — only `save()`/`load()` would change.

## Recipes

**Add a language**
```js
I18N.fr = { dashboard:"Tableau de bord", appointments:"Rendez-vous", /* … */ };
```
Then add `<option value="fr">Français</option>` in `vSettings()`.

**Add a currency**
```js
const CURRENCIES = { USD:"$", AED:"د.إ", /* add: */ KWD:"د.ك" };
```

**Add a new field to clients** — add the input in `clientModal()`, read it in `saveClient()`, show it in `vClients()`.

**Add a KPI or chart** — extend `vDashboard()` or `vReports()`. Charts are pure CSS/HTML (no chart library), so they stay offline-safe.

**Add a new demo salon** — add a key to the `cfg`, `staffSets`, `svcSets`, `prodSets`, `nameSets` maps inside `buildDemo()`, and a card in `renderWelcome()`.

## Ideas for future versions
- Online booking page for clients (a second standalone HTML that writes to the same schema).
- SMS/WhatsApp reminders (UAE-popular) via a messaging API.
- Multi-location / cloud sync (swap `localStorage` for an API layer).
- Loyalty points & gift cards.
- Packages & memberships.
- Printable end-of-day / VAT reports (UAE FTA-style).

## Deploying / distributing
- **Email or USB:** just send `SalonPro.html`.
- **Web link:** upload the single file to any static host (Netlify drop, GitHub Pages, S3) and share the URL.
- **Desktop app feel:** in Chrome/Edge, open the file → menu → *Install / Create shortcut* to pin it like a native app.
