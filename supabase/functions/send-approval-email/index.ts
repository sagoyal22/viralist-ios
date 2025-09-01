import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2';

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const FROM_EMAIL = "Viralist <no-reply@viralist.live>";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ApprovalEmailRequest {
  type: "profile_approved" | "task_approved";
  influencerId: string;
  taskId?: string;
}

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, influencerId, taskId }: ApprovalEmailRequest = await req.json();

    console.log(`Processing approval email request: ${type} for influencer ${influencerId}`);

    // Check for recent duplicate emails (idempotency) - 10 minute window
    const windowIso = new Date(Date.now() - 10 * 60 * 1000).toISOString(); // 10 minutes

    let dupQuery = supabase
      .from('email_events')
      .select('*')
      .eq('event_type', type)
      .eq('influencer_id', influencerId)
      .eq('status', 'sent')
      .gte('created_at', windowIso);

    if (type === 'task_approved' && taskId) {
      dupQuery = dupQuery.eq('task_id', taskId);
    }

    const { data: recentEmail } = await dupQuery.maybeSingle();

    if (recentEmail) {
      console.log('Duplicate email prevented - recent email already sent within 10 minutes');
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Skipped duplicate (idempotency)' 
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Get influencer details
    const { data: influencer, error: influencerError } = await supabase
      .from('influencers')
      .select('full_name, email')
      .eq('user_id', influencerId)
      .single();

    if (influencerError || !influencer?.email) {
      console.error('Influencer lookup failed:', influencerError);
      await supabase.from('email_events').insert({
        event_type: type,
        recipient_email: influencer?.email ?? '(missing)',
        influencer_id: influencerId,
        task_id: taskId || null,
        status: 'failed',
        error: influencerError?.message ?? 'Influencer not found / missing email'
      });
      return new Response(JSON.stringify({ 
        error: 'Influencer not found / missing email' 
      }), { 
        status: 400, 
        headers: { "Content-Type": "application/json", ...corsHeaders }
      });
    }

    const firstName = (influencer.full_name || '').split(' ')[0] || 'there';
    let emailData: { to: string; subject: string; html: string };

    // Create email event log (queued status)
    const { data: emailEvent, error: eventError } = await supabase
      .from('email_events')
      .insert({
        event_type: type,
        recipient_email: influencer.email,
        influencer_id: influencerId,
        task_id: taskId || null,
        payload: { firstName, type, influencerId, taskId },
        status: 'queued'
      })
      .select()
      .single();

    if (eventError || !emailEvent) {
      console.error('Failed to create email event:', eventError);
      throw new Error(`Failed to create email event: ${eventError?.message}`);
    }

    if (type === "profile_approved") {
      emailData = {
        to: influencer.email,
        subject: "Viralist – Your influencer account is approved 🎉",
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
              <h2 style="color: #111827; margin-top: 0;">Hi ${firstName},</h2>
              <p style="font-size: 16px; margin-bottom: 20px;">
                Great news! Your influencer profile has been <strong>approved</strong> on <strong>Viralist</strong>. 
                A verification tick is now visible on your account.
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://viralist.live/profile" 
                   style="display: inline-block; padding: 14px 28px; border-radius: 9999px; color: #fff; text-decoration: none; font-weight: 600; background: linear-gradient(90deg, #ec4899, #8b5cf6, #f97316); box-shadow: 0 4px 14px 0 rgba(236, 72, 153, 0.39);">
                  Go to Dashboard
                </a>
              </div>
            </div>
            
            <div style="text-align: center; color: #6b7280; font-size: 14px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
              <p>You're receiving this update as part of your <strong>Viralist</strong> influencer account.</p>
              <p>© 2025 Viralist. All rights reserved.</p>
            </div>
          </body>
          </html>
        `,
      };
    } else {
      // task_approved
      let taskTitle = "your task";
      if (taskId) {
        const { data: task } = await supabase
          .from('tasks')
          .select('title')
          .eq('id', taskId)
          .maybeSingle();
        
        if (task?.title) {
          taskTitle = task.title;
        }
      }

      emailData = {
        to: influencer.email,
        subject: "Viralist – Your task submission has been approved 🎁",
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
              <h2 style="color: #111827; margin-top: 0;">Hi ${firstName},</h2>
              <p style="font-size: 16px; margin-bottom: 15px;">
                Your task submission for "<strong>${taskTitle}</strong>" has been <strong>approved</strong> on <strong>Viralist</strong>.
              </p>
              <p style="font-size: 16px; margin-bottom: 20px;">
                A reward voucher has been generated and is now available in your account.
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://viralist.live/rewards" 
                   style="display: inline-block; padding: 14px 28px; border-radius: 9999px; color: #fff; text-decoration: none; font-weight: 600; background: linear-gradient(90deg, #ec4899, #8b5cf6, #f97316); box-shadow: 0 4px 14px 0 rgba(236, 72, 153, 0.39);">
                  View My Rewards
                </a>
              </div>
              <p style="font-size: 14px; color: #6b7280; text-align: center;">
                Show your <strong>Viralist</strong> voucher in-store to redeem your reward.
              </p>
            </div>
            
            <div style="text-align: center; color: #6b7280; font-size: 14px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
              <p>Powered by <strong>Viralist</strong>. Need help? Visit our support page.</p>
              <p>© 2025 Viralist. All rights reserved.</p>
            </div>
          </body>
          </html>
        `,
      };
    }

    // Send the email
    const emailResponse = await resend.emails.send({
      from: FROM_EMAIL,
      to: [emailData.to],
      subject: emailData.subject,
      html: emailData.html,
    });

    if (emailResponse?.error) {
      console.error('Email provider failed:', emailResponse.error);
      await supabase
        .from('email_events')
        .update({
          status: 'failed',
          error: String(emailResponse.error)
        })
        .eq('id', emailEvent.id);

      return new Response(JSON.stringify({ 
        error: 'Email provider failed' 
      }), { 
        status: 502, 
        headers: { "Content-Type": "application/json", ...corsHeaders }
      });
    }

    // Update email event to sent status
    await supabase
      .from('email_events')
      .update({ 
        status: 'sent', 
        sent_at: new Date().toISOString() 
      })
      .eq('id', emailEvent.id);

    console.log(`Approval email sent successfully: ${type} for ${influencer.email}`);

    return new Response(JSON.stringify({
      success: true,
      message: `${type} email sent successfully`,
      emailId: emailResponse.data?.id
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });

  } catch (error: any) {
    console.error("Error in send-approval-email function:", error);
    
    // Try to update any queued email event to failed status
    try {
      const requestBody = await req.clone().json();
      const { influencerId, taskId, type } = requestBody;
      
      await supabase
        .from('email_events')
        .update({ 
          status: 'failed',
          error: error.message 
        })
        .eq('event_type', type)
        .eq('influencer_id', influencerId)
        .eq('task_id', taskId || null)
        .eq('status', 'queued');
    } catch (updateError) {
      console.error("Failed to update email event status:", updateError);
    }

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