import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface AdminVerificationRequest {
  email: string;
  verificationCode: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, verificationCode }: AdminVerificationRequest = await req.json();

    // Validate that this is the admin email
    if (email !== 'viralist.llc@gmail.com') {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const emailResponse = await resend.emails.send({
      from: "Viralist Security <security@viralist.live>",
      to: [email],
      subject: "🔐 Admin Login Verification Code",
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
            .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 8px; margin: 20px 0; }
            .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="color: white; margin: 0; font-size: 28px;">🔐 Admin Verification</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Secure admin access to Viralist</p>
            </div>
            <div class="content">
              <h2 style="color: #374151; margin-top: 0;">Admin Login Verification</h2>
              <p style="color: #6b7280; line-height: 1.6;">
                A login attempt was made to the Viralist admin panel. Use the verification code below to complete your secure login:
              </p>
              
              <div class="code">${verificationCode}</div>
              
              <div class="warning">
                <strong>⚠️ Security Notice:</strong>
                <ul style="margin: 10px 0; padding-left: 20px;">
                  <li>This code expires in 10 minutes</li>
                  <li>Never share this code with anyone</li>
                  <li>If you didn't initiate this login, ignore this email</li>
                </ul>
              </div>
              
              <p style="color: #6b7280; line-height: 1.6;">
                This two-factor authentication helps protect your admin account and ensures only authorized access to sensitive business data.
              </p>
            </div>
            <div class="footer">
              <p>Viralist LLC • Secure Admin Access</p>
              <p>This email was sent from an automated security system.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    console.log("Admin verification email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Verification email sent successfully" 
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-admin-verification-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);