// ============================================================
// SalonPro — AI Assistant + Concierge (Supabase Edge Function, Deno)
// Powers the owner "AI Assistant" and the customer "Ask the salon"
// concierge, using the Claude API. Your Claude API key stays here on
// the server — never in the app.
//
// Deploy:
//   supabase functions deploy ai --no-verify-jwt
// Secrets:
//   supabase secrets set ANTHROPIC_API_KEY=sk-ant-...        (required)
//   supabase secrets set AI_MODEL=claude-opus-5              (optional; default)
//   supabase secrets set ALLOWED_ORIGIN=https://yoursite     (optional; light abuse guard)
// Then paste the function URL into SalonPro → Settings → AI.
// Full walkthrough: SETUP-AI.md
// ============================================================
import Anthropic from "npm:@anthropic-ai/sdk";

const env = (k: string) => Deno.env.get(k) || "";

function corsHeaders(origin: string) {
  const allow = env("ALLOWED_ORIGIN");
  return {
    "Access-Control-Allow-Origin": allow || "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
  };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const cors = corsHeaders(origin);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405, cors);

  // Optional origin allowlist
  const allow = env("ALLOWED_ORIGIN");
  if (allow && origin && origin !== allow) return json({ error: "forbidden" }, 403, cors);

  try {
    const { mode, message, context, history } = await req.json();
    if (!message || typeof message !== "string") return json({ error: "no message" }, 400, cors);

    const client = new Anthropic({ apiKey: env("ANTHROPIC_API_KEY") });
    const system = buildSystem(mode, context);

    // keep the last 10 turns of history; ensure it starts with a user turn
    const hist = Array.isArray(history) ? history.slice(-10) : [];
    while (hist.length && hist[0].role !== "user") hist.shift();
    const messages = [...hist, { role: "user", content: String(message).slice(0, 2000) }];

    const resp = await client.messages.create({
      model: env("AI_MODEL") || "claude-opus-5",
      max_tokens: 2048,
      output_config: { effort: "low" }, // fast + economical for chat; raise for deeper answers
      system,
      messages,
    } as any);

    if ((resp as any).stop_reason === "refusal") {
      return json({ reply: "Sorry, I can't help with that one." }, 200, cors);
    }
    const reply = (resp.content.find((b: any) => b.type === "text") as any)?.text || "";
    return json({ reply }, 200, cors);
  } catch (e) {
    return json({ error: String(e) }, 500, cors);
  }
});

function json(o: unknown, status = 200, cors: Record<string, string> = {}) {
  return new Response(JSON.stringify(o), { status, headers: { ...cors, "content-type": "application/json" } });
}

function buildSystem(mode: string, context: unknown): string {
  const ctx = JSON.stringify(context ?? {}, null, 0);
  if (mode === "concierge") {
    return [
      "You are a warm, concise booking concierge on the public booking page of a hair & beauty salon.",
      "You are talking to CUSTOMERS. Help them pick a service, explain prices and durations, and answer FAQs.",
      "Only reference services, prices, and hours from the DATA below — never invent offerings or quote prices that aren't listed.",
      "Keep replies short (1–4 sentences), friendly, and encourage them to book. Reply in the customer's language (English or Arabic).",
      "If asked something you can't know (a specific stylist's availability, medical advice), say so briefly and suggest they book or contact the salon.",
      "DATA (services, hours, salon): " + ctx,
    ].join(" ");
  }
  // owner / manager assistant
  return [
    "You are the AI assistant inside SalonPro, a salon management app. You are helping the salon OWNER or manager.",
    "Use the BUSINESS SNAPSHOT below to answer questions about their salon (revenue, top services, upcoming appointments, low stock, etc.).",
    "When asked, draft ready-to-send marketing or client messages (WhatsApp/SMS/email), promotions, and campaigns — concise and on-brand, using the salon's currency.",
    "Be practical and brief. Use plain text (no markdown headers). If the snapshot doesn't contain something, say so in one line rather than guessing numbers.",
    "BUSINESS SNAPSHOT: " + ctx,
  ].join(" ");
}
