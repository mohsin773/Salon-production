# 💳 SalonPro — Payments Setup

SalonPro supports two ways to take money, and you can use either or both.
Everything is configured in **Settings → 💳 Payments**.

> I built and tested the in‑app parts. Taking a *real* card payment needs **your**
> gateway account and keys — I can't create accounts or enter keys for you, but the
> setup below is short and I'll help if you hit an error.

---

## Option 1 — Pay by link + QR (works now, any gateway)
The simplest, most flexible option. Works with **Stripe, Tap, PayTabs, Telr, Network International**, PayPal — anything that gives you a payment URL.

1. In your payment provider, create a **payment link** (e.g. Stripe → *Payment Links*, or Tap/PayTabs "payment link").
2. In SalonPro → **Settings → Payments** → tick **Enable payments** → paste the link into **Your payment link** → **Save**.
3. Now, on any invoice (Billing & POS → 👁️ view), you'll see:
   - a **Pay by link** button, a **QR code** the customer can scan, a **Copy link** button, and **Send payment link** (WhatsApp/SMS/email).
4. When the customer pays, click **✓ Mark as paid**.

**Deposits:** tick **Require a deposit for online bookings** and set a **%**. Customers see the deposit amount (and a Pay button) when they book online.

*Note:* a single payment link usually carries a **fixed or customer‑entered** amount. For the **exact invoice total to be charged automatically**, use Option 2.

---

## Option 2 — Full card checkout (exact amount, via Stripe)
Charges the precise invoice/deposit amount on a Stripe‑hosted page and returns the customer to your site. No card data touches SalonPro.

**You'll need:** a free **Stripe** account (works in the US and UAE) and the Supabase project you already set up.

1. Get your **Stripe secret key**: Stripe Dashboard → **Developers → API keys** → *Secret key* (`sk_live_…` or `sk_test_…` for testing).
2. Deploy the checkout function (from this package's `cloud/payments/`):
   - Supabase → **Edge Functions → Create function** → name it **`create-checkout`** → paste `cloud/payments/index.ts` → **Deploy**.
     *(Or CLI: `supabase functions deploy create-checkout --no-verify-jwt`.)*
3. Set its secrets (Edge Functions → Secrets):
   ```
   STRIPE_SECRET_KEY   = sk_test_...        (use a TEST key first)
   CHECKOUT_SUCCESS_URL = https://<your-site>/#paid
   CHECKOUT_CANCEL_URL  = https://<your-site>/
   ```
4. Copy the function's **URL** (shown after deploy, e.g. `https://<proj>.supabase.co/functions/v1/create-checkout`).
5. In SalonPro → **Settings → Payments** → paste it into **Stripe checkout function URL** → **Save**.
6. On an invoice you'll now see a **Card checkout** button — it opens Stripe for the exact total.

**Test first:** use Stripe **test mode** and card `4242 4242 4242 4242`, any future expiry, any CVC. When it works, swap the secret to your live key.

*(Optional next step: a Stripe webhook to auto‑mark invoices paid. Ask me and I'll add it.)*

---

## Which should I use?
- **Just starting / want it working today** → **Option 1** (pay by link + QR).
- **Want exact‑amount card charges and deposits enforced** → add **Option 2**.

Region notes: **Stripe** works for both US and UAE. In the UAE, **Tap**, **PayTabs**, **Telr**, and **Network International** are popular and all work with **Option 1** (payment link). Tell me your gateway and I'll tailor the steps.
