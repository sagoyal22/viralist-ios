// Test function without Resend - just basic functionality
Deno.serve(async (req) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version",
    "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
    "Access-Control-Max-Age": "86400",
  };

  console.log("=== Function called ===");
  console.log("Method:", req.method);

  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    console.log("Returning CORS response");
    return new Response(null, { 
      status: 200,
      headers: corsHeaders 
    });
  }

  if (req.method !== "POST") {
    console.log("Invalid method");
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  try {
    console.log("Processing POST request");

    // Parse body
    let formData;
    try {
      formData = await req.json();
      console.log("Body parsed:", formData);
    } catch (e) {
      console.error("Parse error:", e);
      return new Response(JSON.stringify({ error: "Invalid JSON" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Check environment (but don't crash if missing)
    const apiKey = Deno.env.get("RESEND_API_KEY");
    console.log("API key available:", !!apiKey);

    // Validate fields
    const { name, email, brand, message } = formData;
    if (!name || !email || !brand || !message) {
      console.log("Missing fields");
      return new Response(JSON.stringify({ 
        error: "Missing required fields",
        received: { name: !!name, email: !!email, brand: !!brand, message: !!message }
      }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log("All validation passed");

    // Instead of sending email, just return success with the data
    const response = {
      success: true,
      message: "Form submitted successfully (test mode - no email sent)",
      data: {
        name,
        email,
        brand,
        messageLength: message?.length || 0
      },
      environment: {
        hasResendKey: !!apiKey,
        timestamp: new Date().toISOString()
      }
    };

    console.log("Returning success response");
    
    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error) {
    console.error("Unexpected error:", error);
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