import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { notification_id } = await req.json();
    
    if (!notification_id) {
      throw new Error("notification_id is required");
    }

    console.log(`Processing notification: ${notification_id}`);

    // Get the notification details
    const { data: notification, error } = await supabase
      .from("admin_notifications")
      .select("*")
      .eq("id", notification_id)
      .single();

    if (error || !notification) {
      throw new Error(`Failed to fetch notification: ${error?.message}`);
    }

    // Skip if already sent
    if (notification.email_sent) {
      console.log(`Email already sent for notification ${notification_id}`);
      return new Response(JSON.stringify({ message: "Email already sent" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Format notification type for subject
    const typeFormatted = notification.notification_type
      .replace(/_/g, " ")
      .replace(/\b\w/g, (l: string) => l.toUpperCase());

    // Create email content based on notification type
    let emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #ec4899;">🚨 ViraList Admin Alert</h2>
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ec4899;">
          <h3 style="margin-top: 0;">${typeFormatted}</h3>
          <p><strong>📋 Action:</strong> ${notification.action}</p>
          <p><strong>🕐 Time:</strong> ${new Date(notification.created_at).toLocaleString()}</p>
    `;

    // Add specific details based on notification type
    if (notification.details) {
      const details = typeof notification.details === 'string' 
        ? JSON.parse(notification.details) 
        : notification.details;

      if (notification.notification_type === 'influencer_verification') {
        emailContent += `
          <p><strong>👤 Influencer:</strong> ${details.influencer_name || 'N/A'}</p>
          <p><strong>📱 Instagram:</strong> @${details.instagram_handle || 'N/A'}</p>
          <p><strong>📊 Status Change:</strong> ${details.old_status} → ${details.new_status}</p>
        `;
      } else if (notification.notification_type === 'task_submission') {
        emailContent += `
          <p><strong>📝 Task:</strong> ${details.task_title || 'N/A'}</p>
          <p><strong>👤 Influencer:</strong> ${details.influencer_name || 'N/A'}</p>
          <p><strong>📊 Status Change:</strong> ${details.old_status} → ${details.new_status}</p>
        `;
      }
    }

    emailContent += `
        </div>
        <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
          This is an automated notification from ViraList Admin Portal.
        </p>
      </div>
    `;

    // Get action emoji
    const actionEmoji = notification.action === 'approved' ? '✅' : 
                       notification.action === 'rejected' ? '❌' : 
                       notification.action === 'pending' ? '⏳' : '📌';

    // Send email
    const emailResponse = await resend.emails.send({
      from: "ViraList Alerts <onboarding@resend.dev>",
      to: ["viralist.llc@gmail.com"],
      subject: `${actionEmoji} ${typeFormatted} Update – ${notification.action}`,
      html: emailContent,
    });

    console.log(`Email sent for notification ${notification_id}:`, emailResponse);

    // Mark as sent
    const { error: updateError } = await supabase
      .from("admin_notifications")
      .update({ email_sent: true })
      .eq("id", notification_id);

    if (updateError) {
      console.error(`Failed to update notification ${notification_id}:`, updateError);
      throw updateError;
    }

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Email sent successfully",
      email_id: emailResponse.data?.id 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error("Error in send-instant-admin-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);