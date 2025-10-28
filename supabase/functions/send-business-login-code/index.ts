import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface BusinessVerificationRequest {
  email: string;
  verificationCode: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, verificationCode }: BusinessVerificationRequest = await req.json();

    // Basic validation
    if (!email || !verificationCode) {
      return new Response(JSON.stringify({ error: 'Missing email or verification code' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    const sendResult = await resend.emails.send({
      from: "Viralist Security <security@viralist.live>",
      to: [email],
      subject: "Your Viralist Login Verification Code",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #8b5cf6, #ec4899); padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
            .content { background: white; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 12px 12px; }
            .code { background: #f3f4f6; border: 2px solid #8b5cf6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; color: #8b5cf6; letter-spacing: 5px; border-radius: 8px; margin: 20px 0; }
            .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="color: white; margin: 0; font-size: 28px;">Viralist Login Verification</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Use the code below to finish signing in</p>
            </div>
            <div class="content">
              <p style="color: #374151;">Enter this code in the app to continue:</p>
              <div class="code">${verificationCode}</div>
              <p style="color: #6b7280;">This code expires in 10 minutes. If you didn't try to sign in, you can ignore this email.</p>
            </div>
            <div class="footer">
              <p>Viralist • Secure Sign In</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    const resendError = (sendResult as any)?.error;
    if (resendError) {
      console.error("Resend error in send-business-login-code:", resendError);
      return new Response(
        JSON.stringify({ success: false, error: resendError.message || 'Email send failed' }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log("Business login verification email sent:", sendResult);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-business-login-code function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
