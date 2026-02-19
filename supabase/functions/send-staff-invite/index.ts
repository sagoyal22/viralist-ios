import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2';

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const FROM_EMAIL = "Viralist <no-reply@viralist.live>";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { staffName, staffEmail, businessId, inviteToken } = await req.json();

    if (!staffName || !staffEmail || !businessId || !inviteToken) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Get business name for the email
    const { data: business } = await supabase
      .from('businesses')
      .select('business_name')
      .eq('id', businessId)
      .single();

    const businessName = business?.business_name || 'a business';
    const setupUrl = `https://id-preview--4c80b14f-2ef6-4c2a-9c22-fae4ca76799f.lovable.app/staff/setup?token=${inviteToken}`;

    const emailResponse = await resend.emails.send({
      from: FROM_EMAIL,
      to: [staffEmail],
      subject: `Viralist – You've been invited to join ${businessName} as staff`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #ec4899; margin: 0;">Viralist</h1>
          </div>
          
          <div style="background: #f9fafb; padding: 30px; border-radius: 12px; margin-bottom: 30px;">
            <h2 style="color: #111827; margin-top: 0;">Hi ${staffName},</h2>
            <p style="font-size: 16px; margin-bottom: 15px;">
              You've been invited to join <strong>${businessName}</strong> as a staff member on <strong>Viralist</strong>.
            </p>
            <p style="font-size: 16px; margin-bottom: 20px;">
              As a staff member, you'll be able to redeem reward vouchers for customers at the point of sale.
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${setupUrl}" 
                 style="display: inline-block; padding: 14px 28px; border-radius: 9999px; color: #fff; text-decoration: none; font-weight: 600; background: linear-gradient(90deg, #ec4899, #8b5cf6, #f97316); box-shadow: 0 4px 14px 0 rgba(236, 72, 153, 0.39);">
                Create Your Account
              </a>
            </div>
            <p style="font-size: 14px; color: #6b7280; text-align: center;">
              This invitation link is unique to you. Do not share it.
            </p>
          </div>
          
          <div style="text-align: center; color: #6b7280; font-size: 14px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
            <p>© 2025 Viralist. All rights reserved.</p>
          </div>
        </body>
        </html>
      `,
    });

    if (emailResponse?.error) {
      console.error('Email send failed:', emailResponse.error);
      return new Response(JSON.stringify({ error: 'Failed to send email' }), {
        status: 502,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log(`Staff invite email sent to ${staffEmail} for business ${businessName}`);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error: any) {
    console.error("Error in send-staff-invite:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
