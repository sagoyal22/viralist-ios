import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2';
import { Resend } from "npm:resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

interface SignupConfirmationData {
  user: {
    id: string;
    email: string;
    user_metadata?: {
      name?: string;
      full_name?: string;
    };
  };
  email_data: {
    token: string;
    token_hash: string;
    redirect_to?: string;
    email_action_type: string;
    site_url: string;
  };
}

// Alternative webhook format that Supabase might send
interface WebhookPayload {
  type: string;
  table: string;
  record?: any;
  schema: string;
  old_record?: any;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Check for recent emails to prevent duplicates (5 min window)
async function checkRecentEmail(email: string): Promise<boolean> {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  
  const { data } = await supabase
    .from('email_events')
    .select('id')
    .eq('recipient_email', email)
    .eq('event_type', 'signup_confirmation')
    .gte('created_at', fiveMinutesAgo)
    .limit(1);
    
  return (data && data.length > 0) || false;
}

// Log email event
async function logEmailEvent(
  recipientEmail: string, 
  status: 'sent' | 'failed', 
  error?: string,
  resendId?: string
) {
  await supabase.from('email_events').insert({
    event_type: 'signup_confirmation',
    recipient_email: recipientEmail,
    status,
    error,
    payload: resendId ? { resend_id: resendId } : {},
    sent_at: status === 'sent' ? new Date().toISOString() : null
  });
}

function createEmailTemplate(firstName: string, confirmationUrl: string): string {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Confirm your Viralist account</title>
      <style>
        body {
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          background-color: #F9FAFB;
          line-height: 1.6;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 40px 20px;
        }
        .card {
          background: white;
          border-radius: 16px;
          padding: 40px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }
        .brand {
          text-align: center;
          font-size: 32px;
          font-weight: bold;
          color: #EC4899;
          margin-bottom: 32px;
        }
        .title {
          font-size: 24px;
          font-weight: bold;
          color: #111827;
          text-align: center;
          margin-bottom: 24px;
        }
        .greeting {
          font-size: 16px;
          color: #111827;
          font-weight: 600;
          margin-bottom: 16px;
        }
        .content {
          font-size: 16px;
          color: #374151;
          margin-bottom: 32px;
        }
        .cta-container {
          text-align: center;
          margin: 32px 0;
        }
        .cta-button {
          display: inline-block;
          background: linear-gradient(135deg, #EC4899 0%, #8B5CF6 50%, #F97316 100%);
          color: white;
          text-decoration: none;
          font-weight: bold;
          font-size: 16px;
          padding: 16px 32px;
          border-radius: 50px;
          min-height: 44px;
          line-height: 1.2;
          transition: transform 0.2s ease;
        }
        .cta-button:hover {
          transform: translateY(-1px);
        }
        .fallback-link {
          font-size: 14px;
          color: #6B7280;
          text-align: center;
          margin-top: 16px;
          word-break: break-all;
        }
        .fallback-link a {
          color: #EC4899;
          text-decoration: none;
        }
        .disclaimer {
          font-size: 14px;
          color: #6B7280;
          margin-top: 32px;
          margin-bottom: 32px;
        }
        .footer {
          font-size: 14px;
          color: #6B7280;
          text-align: center;
          border-top: 1px solid #E5E7EB;
          padding-top: 24px;
        }
        .footer a {
          color: #EC4899;
          text-decoration: none;
        }
        .footer a:hover {
          text-decoration: underline;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="card">
          <div class="brand">Viralist</div>
          
          <h1 class="title">Confirm your influencer account</h1>
          
          <div class="greeting">Hi ${firstName},</div>
          
          <div class="content">
            Thanks for joining Viralist! Please confirm your email so we can activate your account and finish your signup.
          </div>
          
          <div class="cta-container">
            <a href="${confirmationUrl}" class="cta-button">Confirm My Email</a>
          </div>
          
          <div class="fallback-link">
            Or copy and paste this link: <a href="${confirmationUrl}">${confirmationUrl}</a>
          </div>
          
          <div class="disclaimer">
            If you didn't request this, you can safely ignore this email.
          </div>
          
          <div class="footer">
            Powered by Viralist. Need help? <a href="https://viralist.live/help">Visit our support page</a>.
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response("Method not allowed", { 
      status: 405,
      headers: corsHeaders 
    });
  }

  try {
    const data: SignupConfirmationData = await req.json();
    console.log("Signup confirmation webhook received:", data);

    const { user, email_data } = data;
    const userEmail = user.email;
    
    // Get first name from user metadata
    const firstName = user.user_metadata?.full_name?.split(' ')[0] || 
                     user.user_metadata?.name?.split(' ')[0] || 
                     'there';

    // Check for recent emails to prevent duplicates
    const recentEmailSent = await checkRecentEmail(userEmail);
    if (recentEmailSent) {
      console.log(`Duplicate signup email prevented for ${userEmail}`);
      return new Response(JSON.stringify({ 
        success: true, 
        message: "Email already sent recently" 
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Build confirmation URL that routes to /auth
    const baseUrl = "https://viralist.live";
    const confirmationUrl = `${baseUrl}/auth/confirm?token=${email_data.token_hash}&type=${email_data.email_action_type}&redirect_to=${encodeURIComponent(baseUrl + '/auth')}`;

    // Create email template
    const emailHtml = createEmailTemplate(firstName, confirmationUrl);

    try {
      // Send email via Resend
      const emailResponse = await resend.emails.send({
        from: "Viralist <no-reply@viralist.live>",
        to: [userEmail],
        subject: "Viralist – Confirm your influencer account ✨",
        html: emailHtml,
        headers: {
          'X-Priority': '3',
          'X-Mailer': 'Viralist',
        },
      });

      console.log("Signup confirmation email sent successfully:", emailResponse);

      // Log successful email
      await logEmailEvent(userEmail, 'sent', undefined, emailResponse.data?.id);

      return new Response(JSON.stringify({ 
        success: true, 
        emailId: emailResponse.data?.id 
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });

    } catch (emailError: any) {
      console.error("Failed to send signup confirmation email:", emailError);
      
      // Log failed email
      await logEmailEvent(userEmail, 'failed', emailError.message);

      return new Response(JSON.stringify({ 
        success: false, 
        error: "Failed to send email" 
      }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

  } catch (error: any) {
    console.error("Error in signup confirmation function:", error);
    
    return new Response(JSON.stringify({ 
      error: error.message 
    }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);