// deno-lint-ignore-file no-explicit-any
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(res: any, status = 200) {
  return new Response(JSON.stringify(res), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

async function parseBody(req: Request) {
  const ct = req.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    return await req.json();
  }
  if (ct.includes("multipart/form-data")) {
    const fd = await req.formData();
    return {
      name: (fd.get("name") ?? "").toString(),
      email: (fd.get("email") ?? "").toString(),
      brand: (fd.get("brand") ?? "").toString(),
      message: (fd.get("message") ?? "").toString(),
      company_website: (fd.get("company_website") ?? "").toString(),
    };
  }
  if (ct.includes("application/x-www-form-urlencoded")) {
    const txt = await req.text();
    const sp = new URLSearchParams(txt);
    return {
      name: sp.get("name") ?? "",
      email: sp.get("email") ?? "",
      brand: sp.get("brand") ?? "",
      message: sp.get("message") ?? "",
      company_website: sp.get("company_website") ?? "",
    };
  }
  throw new Error(`Unsupported Content-Type: ${ct}`);
}

Deno.serve(async (req) => {
  try {
    if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) return json({ error: "Email service not configured", details: "RESEND_API_KEY missing" }, 500);

    let body: any;
    try {
      body = await parseBody(req);
    } catch (e) {
      console.error("Parse body failed:", e);
      return json({ error: "Invalid request body", details: String(e?.message ?? e) }, 400);
    }

    const { name, email, brand, message, company_website } = body ?? {};
    if (company_website) return json({ success: true }); // honeypot
    if (!name || !email || !brand || !message) return json({ error: "Missing required fields" }, 400);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return json({ error: "Invalid email format" }, 400);

    const resend = new Resend(apiKey);
    const sendResult = await resend.emails.send({
      from: "Viralist Contact <onboarding@resend.dev>", // switch to a verified domain later
      to: ["theviralist.llc@gmail.com"],                 // ensure this is the inbox you actually check
      reply_to: email,
      subject: `Viralist Contact – ${brand} – ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nBrand: ${brand}\n\n${message}`,
      html: `<p><b>Name:</b> ${name}</p><p><b>Email:</b> ${email}</p><p><b>Brand:</b> ${brand}</p><p>${String(message).replace(/\n/g,"<br>")}</p>`,
    });

    console.log("Resend sendResult:", sendResult);
    const { data, error } = sendResult as any;

    if (error) {
      // TEMP: bubble exact resend error for debugging
      return json({ error: "ResendError", message: error.message, name: error.name, details: error }, 502);
    }

    return json({ ok: true, id: data?.id ?? null });
  } catch (err) {
    console.error("Unhandled error:", err);
    // TEMP: return the error so the client can see it
    return json({ error: "Server error", message: (err as any)?.message ?? String(err) }, 500);
  }
});