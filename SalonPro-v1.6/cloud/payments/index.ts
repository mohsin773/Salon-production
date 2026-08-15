// ============================================================
// SalonPro — Stripe Checkout (Supabase Edge Function, Deno)
// Optional "full card checkout" for the exact invoice amount.
// The app POSTs { amount, currency, label } and gets back { url };
// it opens that Stripe-hosted checkout page. No card data ever
// touches SalonPro or your server.
//
// Deploy:
//   supabase functions deploy create-checkout --no-verify-jwt
// Secrets:
//   supabase secrets set STRIPE_SECRET_KEY=sk_live_or_test_xxx \
//     CHECKOUT_SUCCESS_URL=https://your-site/#paid \
//     CHECKOUT_CANCEL_URL=https://your-site/
// Then in SalonPro → Settings → Payments, paste this function's URL
// into "Stripe checkout function URL".
// Full walkthrough: SETUP-PAYMENTS.md
// ============================================================
const env = (k: string) => Deno.env.get(k) || "";

// CORS so the browser app can call this function
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  try {
    const { amount, currency, label } = await req.json();
    if (!amount || amount < 50) return json({ error: "invalid amount" }, 400);

    // Create a Stripe Checkout Session (one-time payment)
    const body = new URLSearchParams();
    body.set("mode", "payment");
    body.set("success_url", env("CHECKOUT_SUCCESS_URL") || "https://example.com/");
    body.set("cancel_url", env("CHECKOUT_CANCEL_URL") || "https://example.com/");
    body.set("line_items[0][quantity]", "1");
    body.set("line_items[0][price_data][currency]", (currency || "usd"));
    body.set("line_items[0][price_data][unit_amount]", String(Math.round(amount)));
    body.set("line_items[0][price_data][product_data][name]", label || "Salon payment");

    const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + env("STRIPE_SECRET_KEY"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });
    const data = await r.json();
    if (!r.ok) return json({ error: data?.error?.message || "stripe error" }, 400);
    return json({ url: data.url, id: data.id });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

function json(o: unknown, status = 200) {
  return new Response(JSON.stringify(o), { status, headers: { ...cors, "content-type": "application/json" } });
}
