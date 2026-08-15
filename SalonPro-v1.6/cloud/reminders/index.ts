// ============================================================
// SalonPro — Automatic reminders (Supabase Edge Function, Deno)
// Deploy this and schedule it to run once a day (e.g. every evening).
// It reads tomorrow's appointments and sends each customer a reminder
// via WhatsApp, SMS, or Email — with NO manual clicking.
//
// Deploy (Supabase CLI):
//   supabase functions deploy reminders --no-verify-jwt
// Secrets:
//   supabase secrets set SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... SALON_ID=luxe-hair
//   (+ the provider secrets for whichever channel you use — see below)
// Schedule (Supabase Dashboard → Edge Functions → Schedules, or pg_cron):
//   cron:  0 15 * * *      (runs 15:00 UTC daily — adjust to your timezone)
// ============================================================
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const env = (k: string) => Deno.env.get(k) || "";

Deno.serve(async () => {
  const supabase = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));
  const salonId = env("SALON_ID");

  const { data } = await supabase.from("salon_state").select("state").eq("id", salonId).maybeSingle();
  if (!data?.state) return json({ error: "no state for salon " + salonId });

  const db = data.state as any;
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);

  const due = (db.appointments || []).filter((a: any) =>
    a.date === tomorrow && (a.status === "booked" || a.status === "confirmed") && !a.reminded);

  let sent = 0; const errors: string[] = [];
  for (const a of due) {
    const c = (db.clients || []).find((x: any) => x.id === a.clientId);
    if (!c) continue;
    const text = fillTemplate(db, a, c);
    try { await send(c, text, db.settings); a.reminded = true; sent++; }
    catch (e) { errors.push(String(e)); }
  }
  if (sent) await supabase.from("salon_state").upsert({ id: salonId, state: db, updated_at: new Date().toISOString() });

  return json({ sent, due: due.length, errors });
});

function json(o: unknown) { return new Response(JSON.stringify(o), { headers: { "content-type": "application/json" } }); }

function fillTemplate(db: any, a: any, c: any): string {
  const sv = (db.services || []).find((x: any) => x.id === a.serviceId);
  const st = (db.staff || []).find((x: any) => x.id === a.staffId);
  const lang = db.settings?.lang || "en";
  const tpl = db.settings?.templates?.reminder?.[lang] || db.settings?.templates?.reminder?.en ||
    "Reminder: your {service} at {salon} is on {date} at {time}.";
  const staffStr = st ? (lang === "ar" ? " مع " + st.name : " with " + st.name) : "";
  return tpl
    .replaceAll("{name}", c.name || "")
    .replaceAll("{salon}", db.settings?.salonName || "")
    .replaceAll("{service}", sv?.name || "")
    .replaceAll("{date}", a.date)
    .replaceAll("{time}", a.time)
    .replaceAll("{staff}", staffStr);
}

// ---- Channel senders. Configure ONE via env; the code picks by CHANNEL. ----
async function send(client: any, text: string, settings: any) {
  const channel = env("CHANNEL") || settings?.notifyChannel || "email";
  if (channel === "whatsapp") return sendWhatsApp(client.phone, text);
  if (channel === "sms")      return sendTwilioSMS(client.phone, text);
  return sendEmail(client.email, text, settings);
}

// WhatsApp Cloud API (Meta). NOTE: business-initiated messages must use a
// PRE-APPROVED message template. Create a template named in WA_TEMPLATE with
// one body parameter, and we pass the reminder text as that parameter.
async function sendWhatsApp(phone: string, text: string) {
  const id = env("WA_PHONE_NUMBER_ID"), token = env("WA_TOKEN"), tpl = env("WA_TEMPLATE");
  const to = (phone || "").replace(/[^\d]/g, "");
  const body = tpl
    ? { messaging_product: "whatsapp", to, type: "template",
        template: { name: tpl, language: { code: "en" },
          components: [{ type: "body", parameters: [{ type: "text", text }] }] } }
    : { messaging_product: "whatsapp", to, type: "text", text: { body: text } }; // works only inside 24h window
  const r = await fetch(`https://graph.facebook.com/v20.0/${id}/messages`, {
    method: "POST",
    headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error("WhatsApp " + r.status + " " + (await r.text()));
}

// Twilio SMS
async function sendTwilioSMS(phone: string, text: string) {
  const sid = env("TWILIO_SID"), token = env("TWILIO_TOKEN"), from = env("TWILIO_FROM");
  const form = new URLSearchParams({ To: phone, From: from, Body: text });
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: { "Authorization": "Basic " + btoa(`${sid}:${token}`), "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  if (!r.ok) throw new Error("Twilio " + r.status + " " + (await r.text()));
}

// Email via Resend
async function sendEmail(to: string, text: string, settings: any) {
  if (!to) throw new Error("no email");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Authorization": "Bearer " + env("RESEND_KEY"), "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env("RESEND_FROM") || "SalonPro <onboarding@resend.dev>",
      to, subject: (settings?.salonName || "Salon") + " — appointment reminder",
      text,
    }),
  });
  if (!r.ok) throw new Error("Resend " + r.status + " " + (await r.text()));
}
