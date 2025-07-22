import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AdminNotification {
  id: string;
  notification_type: string;
  target_id: string;
  target_type: string;
  admin_user_id: string;
  action: string;
  details: any;
  created_at: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Get pending notifications
    const { data: notifications, error: fetchError } = await supabase
      .from("admin_notifications")
      .select("*")
      .eq("email_sent", false)
      .order("created_at", { ascending: true });

    if (fetchError) {
      console.error("Error fetching notifications:", fetchError);
      throw fetchError;
    }

    console.log(`Found ${notifications?.length || 0} pending notifications`);

    for (const notification of notifications || []) {
      try {
        await sendNotificationEmail(notification);
        
        // Mark as sent
        await supabase
          .from("admin_notifications")
          .update({ email_sent: true })
          .eq("id", notification.id);

        console.log(`Sent notification ${notification.id}`);
      } catch (emailError) {
        console.error(`Failed to send notification ${notification.id}:`, emailError);
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        processed: notifications?.length || 0 
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in send-admin-notifications function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

async function sendNotificationEmail(notification: AdminNotification) {
  const subject = getEmailSubject(notification);
  const body = getEmailBody(notification);

  const emailResponse = await resend.emails.send({
    from: "ViraList Admin <admin@viralist.llc>",
    to: ["viralist.llc@gmail.com"],
    subject: subject,
    html: body,
  });

  if (emailResponse.error) {
    throw new Error(`Failed to send email: ${emailResponse.error}`);
  }

  return emailResponse;
}

function getEmailSubject(notification: AdminNotification): string {
  switch (notification.notification_type) {
    case "influencer_verification":
      return "[ViraList] Influencer Verification Update";
    case "task_submission":
      return "[ViraList] Task Submission Update";
    case "business_account":
      return "[ViraList] Business Account Update";
    default:
      return "[ViraList] Admin Action Update";
  }
}

function getEmailBody(notification: AdminNotification): string {
  const details = notification.details || {};
  const timestamp = new Date(notification.created_at).toLocaleString();
  
  let targetName = "Unknown";
  let description = "";

  switch (notification.notification_type) {
    case "influencer_verification":
      targetName = details.influencer_name || "Unknown Influencer";
      description = `Instagram: @${details.instagram_handle || 'N/A'}`;
      break;
    case "task_submission":
      targetName = details.task_title || "Unknown Task";
      description = `Influencer: ${details.influencer_name || 'Unknown'}`;
      break;
    case "business_account":
      targetName = details.business_name || "Unknown Business";
      description = details.business_location || "";
      break;
  }

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #ec4899; margin-bottom: 20px;">ViraList Admin Action</h2>
      
      <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <p style="margin: 8px 0;"><strong>Action:</strong> ${capitalizeFirst(notification.action)}</p>
        <p style="margin: 8px 0;"><strong>Type:</strong> ${formatType(notification.target_type)}</p>
        <p style="margin: 8px 0;"><strong>Name/ID:</strong> ${targetName}</p>
        ${description ? `<p style="margin: 8px 0;"><strong>Details:</strong> ${description}</p>` : ''}
        <p style="margin: 8px 0;"><strong>Timestamp:</strong> ${timestamp}</p>
      </div>
      
      <p style="color: #6b7280; font-size: 14px;">
        This notification was automatically generated by the ViraList admin system.
      </p>
    </div>
  `;
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatType(type: string): string {
  switch (type) {
    case "influencer":
      return "Influencer";
    case "task_submission":
      return "Task Submission";
    case "business":
      return "Business";
    default:
      return capitalizeFirst(type);
  }
}

serve(handler);