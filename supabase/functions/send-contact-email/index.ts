import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const TO_EMAIL = "viralist.llc@gmail.com";
// Use verified domain from your Resend account
const FROM_EMAIL = "Viralist <no-reply@viralist.live>";

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
      c
    ]!)
  );
}

serve(async (req) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders, status: 204 });
  }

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
    const website = (body.company_website ?? "").trim(); // honeypot

    console.log(`Contact form received from: ${email}`);

    // Honeypot: silently succeed
    if (website) {
      console.log("Honeypot triggered, silently discarding");
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "content-type": "application/json", ...corsHeaders },
        status: 200,
      });
    }

    // Validation
    if (!name) {
      return new Response(JSON.stringify({ ok: false, error: "Name is required" }), {
        headers: { "content-type": "application/json", ...corsHeaders },
        status: 400,
      });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ ok: false, error: "Valid email is required" }), {
        headers: { "content-type": "application/json", ...corsHeaders },
        status: 400,
      });
    }
    if (!message || message.length < 5) {
      return new Response(JSON.stringify({ ok: false, error: "Message must be at least 5 characters" }), {
        headers: { "content-type": "application/json", ...corsHeaders },
        status: 400,
      });
    }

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
    const text =
      `New Contact Form Submission\n\nName: ${name}\nEmail: ${email}\nBrand: ${brand || "-"}\n\nMessage:\n${message}\n`;

    // Send via Resend with correct API structure
    const { data: mailData, error: mailError } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [TO_EMAIL],
      reply_to: email,  // snake_case for Resend v2
      subject,
      html,
      text,
    });

    if (mailError) {
      console.error("Resend error:", mailError);
      return new Response(JSON.stringify({ ok: false, error: "Failed to send message (mailer)" }), {
        headers: { "content-type": "application/json", ...corsHeaders },
        status: 502,
      });
    }

    console.log("Contact email sent successfully:", mailData?.id);

    return new Response(JSON.stringify({ ok: true }), {
      headers: { "content-type": "application/json", ...corsHeaders },
      status: 200,
    });
  } catch (err) {
    console.error("Unhandled error:", err);
    return new Response(JSON.stringify({ ok: false, error: "Failed to send message" }), {
      headers: { "content-type": "application/json", ...corsHeaders },
      status: 500,
    });
  }
});