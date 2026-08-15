# 🤖 SalonPro — AI Setup

SalonPro's AI comes in two tiers.

- **Tier 1 — Smart suggestions (already on, no setup):** the Dashboard shows a **✨ Smart suggestions** card — clients due to rebook and quiet upcoming days to promote. Pure heuristics, offline, free.
- **Tier 2 — Claude-powered AI (this guide):** an **owner AI Assistant** (ask about your business; draft promos/messages) and a **customer concierge** chatbot on the booking page (answers FAQs, recommends services). ~15 minutes.

> **What I can and can't do:** I built and wired everything. Tier 2 calls the **Claude API**, which needs *your* Anthropic API key on a small backend — I can't create your account or enter your key. Do the steps below and send me any error; I'll fix it.

Uses the Supabase project you already set up (or any Deno/Edge host).

---

## 1) Get a Claude API key
1. Go to **console.anthropic.com** → sign in → **API Keys** → **Create Key**.
2. Copy it (starts with `sk-ant-...`). Add a little credit, and set a **monthly usage limit** (Billing → Limits) so costs stay capped.

## 2) Deploy the AI function
1. Supabase → **Edge Functions → Create function** → name it **`ai`**.
2. Open `cloud/ai/index.ts` from this package, copy everything, paste, **Deploy**.
   *(CLI alternative: `supabase functions deploy ai --no-verify-jwt`.)*
3. Set secrets (Edge Functions → Secrets):
   ```
   ANTHROPIC_API_KEY = sk-ant-...           (required)
   AI_MODEL          = claude-opus-5        (optional — the default)
   ALLOWED_ORIGIN    = https://your-site    (optional — see §5)
   ```

## 3) Turn it on in SalonPro
1. Copy the function's **URL** (e.g. `https://<proj>.supabase.co/functions/v1/ai`).
2. App → **Settings → 🤖 AI Assistant** → paste the URL → tick **Enable AI features** → **Save**.
3. Click **🤖 Ask AI** (top bar) and try: *"How's this month?"* or *"Draft a WhatsApp promo for my top 3 services for Eid."*
4. The customer concierge (💬 **Ask the salon**) now appears on your `#book` page — tick/untick "Show AI concierge" to control it.

## 4) Model & cost
- Default is **`claude-opus-5`** (highest quality). To cut cost for high chat volume, set `AI_MODEL` to **`claude-haiku-4-5`** (cheapest/fastest) or **`claude-sonnet-5`** (balanced) and redeploy — no app change needed.
- The function runs at low "effort" for snappy, economical replies; costs are typically a fraction of a cent per message on Haiku/Sonnet, a bit more on Opus.

## 5) A note on abuse (important for a public chatbot)
The concierge calls this function from customers' browsers, so the URL is public and spends your Claude credit. Protect it:
- Keep a **monthly spend limit** on your Anthropic key (§1).
- Set **`ALLOWED_ORIGIN`** to your site's address so only your page can call it (the function rejects other origins).
- For heavier protection later, add a rate limit or a shared token — ask me and I'll add it.

---

### What the AI can see (privacy)
- **Owner Assistant** receives a compact **snapshot** (this month's revenue, counts, top services, upcoming count, low-stock names) — not your full client list.
- **Concierge** receives only your **public** services, prices, and hours — never client data.

Send me any error from deploy, the secrets screen, or the in-app **Ask AI**, and I'll get it working.
