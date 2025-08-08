import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

console.log("Function starting up...");

const handler = async (req: Request): Promise<Response> => {
  console.log("Handler called with method:", req.method);

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    console.log("Returning CORS response");
    return new Response(null, { headers: corsHeaders });
  }

  console.log("Processing request...");

  try {
    // Try to parse the body
    let body;
    try {
      body = await req.json();
      console.log("Body parsed successfully:", body);
    } catch (e) {
      console.error("Failed to parse body:", e);
      return new Response(
        JSON.stringify({ error: "Invalid JSON body" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Just return success for now
    console.log("Returning success response");
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Function working - no email sent yet",
        receivedData: {
          name: body?.name || "none",
          email: body?.email || "none"
        }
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
        message: error?.message || "Unknown error"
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