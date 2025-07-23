import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TaskSubmissionData {
  submission_id: string;
  task_title: string;
  task_description: string;
  reward: number;
  proof_url: string;
  status: string;
  submitted_at: string;
  influencer_name: string;
  influencer_email: string;
  instagram_handle: string;
  follower_count: number;
  business_name: string;
}

const handler = async (req: Request): Promise<Response> => {
  console.log("Task submission notification function called");
  
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { submission_data }: { submission_data: TaskSubmissionData } = await req.json();
    
    console.log("Processing task submission notification:", submission_data);

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New Task Submission</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%); color: #8b4513; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">📝 New Task Submission</h1>
          </div>
          
          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e9ecef;">
            <h2 style="color: #495057; margin-top: 0;">Task Information</h2>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #fcb69f;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #495057;">Task Title:</td>
                  <td style="padding: 8px 0;">${submission_data.task_title}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #495057;">Business:</td>
                  <td style="padding: 8px 0;">${submission_data.business_name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #495057;">Reward:</td>
                  <td style="padding: 8px 0;">$${submission_data.reward}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #495057;">Status:</td>
                  <td style="padding: 8px 0;">
                    <span style="background: ${submission_data.status === 'pending' ? '#fff3cd' : '#d4edda'}; 
                                 color: ${submission_data.status === 'pending' ? '#856404' : '#155724'}; 
                                 padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">
                      ${submission_data.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #495057;">Submitted:</td>
                  <td style="padding: 8px 0;">${new Date(submission_data.submitted_at).toLocaleString()}</td>
                </tr>
              </table>
            </div>

            <h3 style="color: #495057;">Influencer Details</h3>
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #495057;">Name:</td>
                  <td style="padding: 8px 0;">${submission_data.influencer_name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #495057;">Email:</td>
                  <td style="padding: 8px 0;">${submission_data.influencer_email}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #495057;">Instagram:</td>
                  <td style="padding: 8px 0;">@${submission_data.instagram_handle}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #495057;">Followers:</td>
                  <td style="padding: 8px 0;">${submission_data.follower_count?.toLocaleString() || 'Not specified'}</td>
                </tr>
              </table>
            </div>

            ${submission_data.proof_url ? `
              <h3 style="color: #495057;">Submission Proof</h3>
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745;">
                <p style="margin: 0;"><strong>Proof URL:</strong></p>
                <a href="${submission_data.proof_url}" style="color: #007bff; text-decoration: none; word-break: break-all;" target="_blank">
                  ${submission_data.proof_url}
                </a>
              </div>
            ` : ''}

            <div style="background: #e3f2fd; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0; color: #1565c0;">
                <strong>💡 Next Steps:</strong> Review the submission in the admin dashboard to approve or reject it.
              </p>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #6c757d; font-size: 14px;">
            <p>This is an automated notification from your Viralist platform.</p>
          </div>
        </body>
      </html>
    `;

    const emailResponse = await resend.emails.send({
      from: "Viralist Platform <notifications@viralist.live>",
      to: ["viralist.llc@gmail.com"],
      subject: `📝 New Task Submission: ${submission_data.task_title} by ${submission_data.influencer_name}`,
      html: emailHtml,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-task-submission-notification function:", error);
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