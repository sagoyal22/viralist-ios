import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, password, inviteToken } = await req.json();

    if (!email || !password || !inviteToken) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Verify the invite token is valid
    const { data: staffRecord, error: staffErr } = await supabase
      .from('business_staff')
      .select('id, email, business_id')
      .eq('invite_token', inviteToken)
      .eq('status', 'invited')
      .single();

    if (staffErr || !staffRecord) {
      return new Response(JSON.stringify({ error: "Invalid or expired invite token" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Verify email matches
    if (staffRecord.email.toLowerCase() !== email.toLowerCase()) {
      return new Response(JSON.stringify({ error: "Email does not match invite" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    let userId: string;

    // Try to create user with admin API (auto-confirmed, no verification email)
    const { data: createData, error: createErr } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { user_type: 'staff' },
    });

    if (createErr) {
      // If user already exists, try to find them and update password
      if (createErr.message.includes('already been registered') || createErr.message.includes('already exists')) {
        const { data: { users }, error: listErr } = await supabase.auth.admin.listUsers();
        if (listErr) {
          console.error('List users error:', listErr);
          return new Response(JSON.stringify({ error: "Failed to look up existing user" }), {
            status: 500,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }
        const existingUser = users?.find(u => u.email?.toLowerCase() === email.toLowerCase());
        
        if (!existingUser) {
          return new Response(JSON.stringify({ error: "User exists but could not be found" }), {
            status: 400,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }
        
        // Update their password using admin API
        const { error: updateErr } = await supabase.auth.admin.updateUserById(existingUser.id, { password });
        if (updateErr) {
          console.error('Update user error:', updateErr);
          return new Response(JSON.stringify({ error: "Failed to update password" }), {
            status: 500,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }
        userId = existingUser.id;
      } else {
        console.error('Create user error:', createErr);
        return new Response(JSON.stringify({ error: createErr.message }), {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    } else {
      userId = createData.user.id;
    }

    // Activate the staff record
    const { data: activationResult, error: activationErr } = await supabase
      .rpc('activate_staff_account', {
        p_invite_token: inviteToken,
        p_user_id: userId,
      });

    if (activationErr) {
      console.error('Activation error:', activationErr);
      return new Response(JSON.stringify({ error: "Failed to activate staff account" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const result = activationResult as any;
    if (!result?.success) {
      return new Response(JSON.stringify({ error: result?.error || "Activation failed" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log(`Staff account created and activated for ${email}, user: ${userId}`);

    return new Response(JSON.stringify({ success: true, userId }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error: any) {
    console.error("Error in create-staff-account:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
