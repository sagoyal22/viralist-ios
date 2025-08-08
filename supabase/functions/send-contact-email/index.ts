import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

console.log("Function starting up... v2");

const handler = async (req: Request): Promise<Response> => {
  console.log("Handler called with method:", req.method);

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    console.log("Returning CORS response");
    return new Response(null, { headers: corsHeaders });
  }

  console.log("Processing POST request...");

  try {
    // Check for RESEND_API_KEY
    const apiKey = Deno.env.get("RESEND_API_KEY");
    console.log("RESEND_API_KEY configured:", !!apiKey);
    
    if (!apiKey) {
      console.error("RESEND_API_KEY not found in environment");
      return new Response(
        JSON.stringify({ 
          error: "Email service not configured",
          details: "RESEND_API_KEY missing" 
        }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Initialize Resend
    const resend = new Resend(apiKey);

    // Parse request body
    let formData;
    try {
      formData = await req.json();
      console.log("Parsed form data:", { 
        name: formData?.name, 
        email: formData?.email, 
        brand: formData?.brand 
      });
    } catch (e) {
      console.error("Failed to parse JSON:", e);
      return new Response(
        JSON.stringify({ error: "Invalid request body" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Validate required fields
    const { name, email, brand, message } = formData;
    if (!name || !email || !brand || !message) {
      console.log("Missing required fields");
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log("Invalid email format:", email);
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log("Attempting to send email via Resend...");

    // Send email with Resend
    const emailResult = await resend.emails.send({
      from: "Viralist Contact <onboarding@resend.dev>",
      to: ["theviralist.llc@gmail.com"],
      reply_to: email,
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

Submitted: ${new Date().toISOString()}
      `,
    });

    console.log("Resend result:", emailResult);

    const { data, error } = emailResult;

    if (error) {
      console.error("Resend error:", error);
      return new Response(
        JSON.stringify({
          error: "Failed to send email",
          resendError: error.message || "Unknown Resend error",
          details: error
        }),
        { status: 502, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log("Email sent successfully! Resend ID:", data?.id);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Your message has been sent successfully!",
        emailId: data?.id,
        recipient: "theviralist.llc@gmail.com"
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );

  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(
      JSON.stringify({ 
        error: "Server error",
        message: error?.message || "Unknown error",
        stack: error?.stack
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

console.log("Starting server...");
serve(handler);