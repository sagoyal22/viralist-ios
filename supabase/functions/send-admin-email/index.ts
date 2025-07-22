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
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Checking for pending admin notifications...");

    // Fetch pending notifications
    const { data: notifications, error } = await supabase
      .from("admin_notifications")
      .select("*")
      .eq("email_sent", false)
      .order("created_at", { ascending: true })
      .limit(10);

    if (error) {
      console.error("Error fetching notifications:", error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!notifications || notifications.length === 0) {
      console.log("No new notifications to process");
      return new Response(JSON.stringify({ message: "No new notifications" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Processing ${notifications.length} notifications`);
    let successCount = 0;
    let errorCount = 0;

    for (const notification of notifications) {
      try {
        // Format notification type for subject
        const typeFormatted = notification.notification_type
          .replace(/_/g, " ")
          .replace(/\b\w/g, (l: string) => l.toUpperCase());

        // Create email content based on notification type and details
        let emailContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #ec4899;">ViraList Admin Alert</h2>
            <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>${typeFormatted}</h3>
              <p><strong>Action:</strong> ${notification.action}</p>
              <p><strong>Timestamp:</strong> ${new Date(notification.created_at).toLocaleString()}</p>
        `;

        // Add specific details based on notification type
        if (notification.details) {
          const details = typeof notification.details === 'string' 
            ? JSON.parse(notification.details) 
            : notification.details;

          if (notification.notification_type === 'influencer_verification') {
            emailContent += `
              <p><strong>Influencer:</strong> ${details.influencer_name || details.username || 'N/A'}</p>
              <p><strong>Email:</strong> ${details.email || 'N/A'}</p>
              <p><strong>Instagram Handle:</strong> ${details.instagram_handle || 'N/A'}</p>
              <p><strong>Follower Count:</strong> ${details.follower_count || 'N/A'}</p>
            `;
          } else if (notification.notification_type === 'task_submission') {
            emailContent += `
              <p><strong>Task:</strong> ${details.task_title || 'N/A'}</p>
              <p><strong>Influencer:</strong> ${details.influencer_name || 'N/A'}</p>
              <p><strong>Business:</strong> ${details.business_name || 'N/A'}</p>
              <p><strong>Platform:</strong> ${details.platform || 'N/A'}</p>
            `;
          }

          if (details.admin_email) {
            emailContent += `<p><strong>Admin:</strong> ${details.admin_email}</p>`;
          }
        }

        emailContent += `
            </div>
            <p style="color: #6b7280; font-size: 12px;">
              This is an automated notification from ViraList Admin Portal.
            </p>
          </div>
        `;

        // Send email
        const emailResponse = await resend.emails.send({
          from: "ViraList Alerts <onboarding@resend.dev>",
          to: ["viralist.llc@gmail.com"],
          subject: `[ViraList] ${typeFormatted} Update`,
          html: emailContent,
        });

        console.log(`Email sent for notification ${notification.id}:`, emailResponse);

        // Mark as sent
        const { error: updateError } = await supabase
          .from("admin_notifications")
          .update({ email_sent: true })
          .eq("id", notification.id);

        if (updateError) {
          console.error(`Failed to update notification ${notification.id}:`, updateError);
          errorCount++;
        } else {
          successCount++;
        }

      } catch (emailError) {
        console.error(`Failed to send email for notification ${notification.id}:`, emailError);
        errorCount++;
      }
    }

    const result = {
      message: `Processed ${notifications.length} notifications`,
      success: successCount,
      errors: errorCount,
    };

    console.log("Email processing complete:", result);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error("Error in send-admin-email function:", error);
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