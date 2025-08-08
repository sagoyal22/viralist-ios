import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

// Sanity check environment variables
const apiKey = Deno.env.get("RESEND_API_KEY");
console.log("RESEND_API_KEY available:", !!apiKey);

const resend = new Resend(apiKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface ContactFormData {
  name: string;
  email: string;
  brand: string;
  message: string;
  company_website?: string; // honeypot field
}

// Simple in-memory rate limiting (in production, use Redis)
const rateLimitMap = new Map<string, { count: number; timestamp: number }>();
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour in milliseconds
const MAX_REQUESTS_PER_HOUR = 5;

const handler = async (req: Request): Promise<Response> => {
  console.log(`=== Contact form request started: ${req.method} ===`);

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    console.log("Handling OPTIONS request");
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    console.log("Invalid method:", req.method);
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }

  try {
    console.log("=== Starting main processing ===");
    
    // Check environment variable
    if (!apiKey) {
      console.error("RESEND_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "Email service not configured" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Get client IP for rate limiting
    const clientIP = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
    const userAgent = req.headers.get("user-agent") || "";
    console.log("Client IP:", clientIP);
    
    // Rate limiting check
    const now = Date.now();
    const rateLimitKey = clientIP;
    const rateLimitData = rateLimitMap.get(rateLimitKey);
    
    if (rateLimitData) {
      if (now - rateLimitData.timestamp < RATE_LIMIT_WINDOW) {
        if (rateLimitData.count >= MAX_REQUESTS_PER_HOUR) {
          console.log(`Rate limit exceeded for IP: ${clientIP}`);
          return new Response(
            JSON.stringify({ error: "Too many requests. Please try again later." }),
            { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } }
          );
        }
        rateLimitData.count++;
      } else {
        // Reset count for new window
        rateLimitData.count = 1;
        rateLimitData.timestamp = now;
      }
    } else {
      // First request from this IP
      rateLimitMap.set(rateLimitKey, { count: 1, timestamp: now });
    }

    console.log("=== Parsing request body ===");
    const contentType = req.headers.get("content-type") || "";
    console.log("Content-Type:", contentType);

    let formData: ContactFormData;

    try {
      if (contentType.includes("application/json")) {
        console.log("Parsing as JSON");
        formData = await req.json();
      } else if (contentType.includes("multipart/form-data")) {
        console.log("Parsing as FormData");
        const fd = await req.formData();
        formData = {
          name: (fd.get("name") ?? "").toString(),
          email: (fd.get("email") ?? "").toString(),
          brand: (fd.get("brand") ?? "").toString(),
          message: (fd.get("message") ?? "").toString(),
          company_website: (fd.get("company_website") ?? "").toString(),
        };
      } else if (contentType.includes("application/x-www-form-urlencoded")) {
        console.log("Parsing as URL-encoded");
        const txt = await req.text();
        const sp = new URLSearchParams(txt);
        formData = {
          name: sp.get("name") ?? "",
          email: sp.get("email") ?? "",
          brand: sp.get("brand") ?? "",
          message: sp.get("message") ?? "",
          company_website: sp.get("company_website") ?? "",
        };
      } else {
        console.log("Unsupported content type");
        return new Response(
          JSON.stringify({ error: `Unsupported Content-Type: ${contentType}` }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
    } catch (e) {
      console.error("Body parse failed:", e);
      return new Response(
        JSON.stringify({ error: "Invalid request body", details: e.message }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log("Parsed form data:", { name: formData.name, email: formData.email, brand: formData.brand });

    // Honeypot check - if company_website is filled, it's likely spam
    if (formData.company_website && formData.company_website.trim() !== "") {
      console.log(`Honeypot triggered for IP: ${clientIP}`);
      // Silently succeed to not let spammers know
      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Validate required fields
    const { name, email, brand, message } = formData;
    
    if (!name || !email || !brand || !message) {
      console.log("Missing required fields");
      return new Response(
        JSON.stringify({ error: "Please fill in all required fields." }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log("Invalid email format");
      return new Response(
        JSON.stringify({ error: "Please enter a valid email address." }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log("=== Sending email via Resend ===");
    
    // Send email via Resend
    const sendResult = await resend.emails.send({
      from: "Viralist Contact <onboarding@resend.dev>",
      to: ["theviralist.llc@gmail.com"],         // ✅ correct recipient
      reply_to: email,                           // ✅ correct key for Resend
      subject: `Viralist Contact – ${brand} – ${name}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Brand Name:</strong> ${brand}</p>
          <p><strong>Message:</strong></p>
          <div style="background-color: #f5f5f5; padding: 15px; border-left: 4px solid #007bff; margin: 10px 0;">
            ${message.replace(/\n/g, '<br>')}
          </div>
          <hr style="margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">
            <strong>Client IP:</strong> ${clientIP}<br>
            <strong>User Agent:</strong> ${userAgent}<br>
            <strong>Submitted:</strong> ${new Date().toISOString()}
          </p>
        </div>
      `,
      text: `
        New Contact Form Submission
        
        Name: ${name}
        Email: ${email}
        Brand Name: ${brand}
        
        Message:
        ${message}
        
        ---
        Client IP: ${clientIP}
        User Agent: ${userAgent}
        Submitted: ${new Date().toISOString()}
      `,
    });

    console.log("Resend response:", sendResult);

    const { data, error } = sendResult as any;

    if (error) {
      // TEMP: bubble the exact reason to the client so we can see it
      console.error("Resend error details:", error);
      return new Response(
        JSON.stringify({
          error: "ResendError",
          name: error.name || "unknown",
          message: error.message || "unknown error",
          details: error,
        }),
        { status: 502, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log("Email sent successfully with ID:", data?.id);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Your message has been sent successfully!",
        id: data?.id 
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );

  } catch (error: any) {
    console.error("Unexpected error in contact form function:", error);
    return new Response(
      JSON.stringify({ 
        error: "Server error", 
        message: error.message || "Unknown error",
        stack: error.stack || "No stack trace"
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);