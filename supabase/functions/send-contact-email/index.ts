// Full email functionality with fixed CORS
import { Resend } from "npm:resend@2.0.0";

Deno.serve(async (req) => {
  // Enhanced CORS headers that work with Supabase client
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version",
    "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
    "Access-Control-Max-Age": "86400", // 24 hours
  };

  console.log("Request received:", req.method);

  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    console.log("Handling CORS preflight");
    return new Response(null, { 
      status: 200,
      headers: corsHeaders 
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  try {
    console.log("Processing POST request...");
    
    // Check for RESEND_API_KEY
    const apiKey = Deno.env.get("RESEND_API_KEY");
    console.log("RESEND_API_KEY available:", !!apiKey);
    
    if (!apiKey) {
      console.error("RESEND_API_KEY not found");
      return new Response(JSON.stringify({ 
        error: "Email service not configured",
        details: "RESEND_API_KEY missing" 
      }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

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
      return new Response(JSON.stringify({ error: "Invalid request body" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Validate required fields
    const { name, email, brand, message, company_website } = formData;
    
    // Honeypot check
    if (company_website && company_website.trim() !== "") {
      console.log("Honeypot triggered - returning success");
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    
    if (!name || !email || !brand || !message) {
      console.log("Missing required fields");
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log("Invalid email format:", email);
      return new Response(JSON.stringify({ error: "Invalid email format" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log("Sending email via Resend...");

    // Initialize Resend and send email
    const resend = new Resend(apiKey);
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
            ${String(message).replace(/\n/g, '<br>')}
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
      return new Response(JSON.stringify({
        error: "Failed to send email",
        resendError: error.message || "Unknown Resend error",
        details: error
      }), {
        status: 502,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log("Email sent successfully! Resend ID:", data?.id);

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Your message has been sent successfully!",
      emailId: data?.id,
      recipient: "theviralist.llc@gmail.com"
    }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(JSON.stringify({ 
      error: "Server error",
      message: error?.message || "Unknown error"
    }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});