// Robust email function with better error handling
Deno.serve(async (req) => {
  // CORS headers
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version",
    "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
    "Access-Control-Max-Age": "86400",
  };

  console.log("=== Function started ===");
  console.log("Request method:", req.method);

  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    console.log("Returning CORS preflight response");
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
    console.log("=== Processing POST request ===");
    
    // First, check environment
    const apiKey = Deno.env.get("RESEND_API_KEY");
    console.log("Environment check:");
    console.log("- RESEND_API_KEY available:", !!apiKey);
    console.log("- RESEND_API_KEY length:", apiKey?.length || 0);
    
    if (!apiKey) {
      console.error("RESEND_API_KEY not configured");
      return new Response(JSON.stringify({ 
        error: "Email service not configured",
        details: "RESEND_API_KEY is missing from environment variables",
        needsSetup: true
      }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Parse request body
    let formData;
    try {
      console.log("Parsing request body...");
      formData = await req.json();
      console.log("Body parsed successfully:", {
        hasName: !!formData?.name,
        hasEmail: !!formData?.email,
        hasBrand: !!formData?.brand,
        hasMessage: !!formData?.message
      });
    } catch (e) {
      console.error("Failed to parse request body:", e);
      return new Response(JSON.stringify({ 
        error: "Invalid request body",
        details: e.message 
      }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Validate required fields
    const { name, email, brand, message, company_website } = formData;
    
    // Honeypot check
    if (company_website && company_website.trim() !== "") {
      console.log("Honeypot triggered - spam detected");
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    
    if (!name || !email || !brand || !message) {
      console.log("Validation failed - missing fields");
      return new Response(JSON.stringify({ 
        error: "Missing required fields",
        missing: {
          name: !name,
          email: !email, 
          brand: !brand,
          message: !message
        }
      }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log("Invalid email format:", email);
      return new Response(JSON.stringify({ error: "Invalid email format" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log("=== Attempting to import Resend ===");
    
    // Dynamic import of Resend to catch import errors
    let Resend;
    try {
      const resendModule = await import("npm:resend@2.0.0");
      Resend = resendModule.Resend;
      console.log("Resend imported successfully");
    } catch (importError) {
      console.error("Failed to import Resend:", importError);
      return new Response(JSON.stringify({ 
        error: "Email service unavailable",
        details: "Failed to load email service",
        importError: importError.message
      }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log("=== Initializing Resend client ===");
    
    let resend;
    try {
      resend = new Resend(apiKey);
      console.log("Resend client initialized");
    } catch (clientError) {
      console.error("Failed to initialize Resend client:", clientError);
      return new Response(JSON.stringify({ 
        error: "Email service initialization failed",
        details: clientError.message
      }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log("=== Sending email ===");
    
    // Send email
    let emailResult;
    try {
      emailResult = await resend.emails.send({
        from: "Viralist Contact <onboarding@resend.dev>",
        to: ["viralist.llc@gmail.com"], // Fixed: removed "the"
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
      
      console.log("Email send attempt completed");
      console.log("Result:", emailResult);
      
    } catch (sendError) {
      console.error("Email send failed:", sendError);
      return new Response(JSON.stringify({
        error: "Failed to send email",
        details: sendError.message,
        sendError: sendError
      }), {
        status: 502,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const { data, error } = emailResult;

    if (error) {
      console.error("Resend returned error:", error);
      return new Response(JSON.stringify({
        error: "Email delivery failed",
        resendError: error.message || "Unknown Resend error",
        details: error
      }), {
        status: 502,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log("=== SUCCESS ===");
    console.log("Email sent successfully! ID:", data?.id);

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Your message has been sent successfully!",
      emailId: data?.id,
      recipient: "viralist.llc@gmail.com"
    }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error) {
    console.error("=== UNEXPECTED ERROR ===");
    console.error("Error:", error);
    console.error("Stack:", error?.stack);
    
    return new Response(JSON.stringify({ 
      error: "Server error",
      message: error?.message || "Unknown error",
      stack: error?.stack
    }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});