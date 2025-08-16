import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
// ✅ must match your verified domain in Resend
const FROM_EMAIL = "Viralist <no-reply@viralist.live>";
const TO_EMAIL = "viralist.llc@gmail.com";

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]!));
}

function jsonError(msg: string, status = 500) {
  return new Response(JSON.stringify({ ok: false, error: msg }), {
    headers: { "content-type": "application/json", ...corsHeaders },
    status,
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders, status: 204 });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
      headers: { "content-type": "application/json", ...corsHeaders },
      status: 405,
    });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim();
    const brand = (body.brand ?? "").trim();
    const message = (body.message ?? "").trim();
    const honeypot = (body.company_website ?? "").trim();

    // Honeypot -> silently succeed
    if (honeypot) {
      console.log("Honeypot triggered");
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "content-type": "application/json", ...corsHeaders },
        status: 200,
      });
    }

    // Validation
    if (!name) return jsonError("Name is required", 400);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonError("Valid email is required", 400);
    if (!message || message.length < 5) return jsonError("Message must be at least 5 characters", 400);

    const subject = `New Contact Form: ${name}${brand ? ` • ${brand}` : ""}`;
    const html = `
      <div style="font-family:Inter,system-ui,Segoe UI,Roboto,Helvetica,Arial,sans-serif">
        <h2>New Contact Form Submission</h2>
        <p><b>Name:</b> ${escapeHtml(name)}</p>
        <p><b>Email:</b> ${escapeHtml(email)}</p>
        ${brand ? `<p><b>Brand:</b> ${escapeHtml(brand)}</p>` : ""}
        <p><b>Message:</b></p>
        <pre style="white-space:pre-wrap">${escapeHtml(message)}</pre>
        <hr/>
        <small>Sent from Viralist contact form</small>
      </div>
    `;
    const text = `New Contact Form Submission

Name: ${name}
Email: ${email}
Brand: ${brand || "-"}

Message:
${message}
`;

    // ✅ Correct Resend v2 usage
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [TO_EMAIL],
      replyTo: email, // optional
      subject,
      html,
      text,
    });

    if (error) {
      console.error("Resend error:", error);
      return jsonError("Failed to send message (mailer)", 502);
    }

    console.log("Contact email sent:", data?.id);
    return new Response(JSON.stringify({ ok: true }), {
      headers: { "content-type": "application/json", ...corsHeaders },
      status: 200,
    });
  } catch (err) {
    console.error("Unhandled error:", err);
    return jsonError("Failed to send message", 500);
  }
});