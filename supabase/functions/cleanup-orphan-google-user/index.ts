import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace('Bearer ', '');
    if (!token) {
      return new Response(JSON.stringify({ error: 'Missing token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: userData, error: userErr } = await admin.auth.getUser(token);
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const user = userData.user;

    // Only clean up accounts created through an external provider (Google).
    const provider = (user.app_metadata as any)?.provider;
    if (provider !== 'google') {
      return new Response(JSON.stringify({ deleted: false, reason: 'not_oauth' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const [biz, staff, infl] = await Promise.all([
      admin.from('businesses').select('id').eq('user_id', user.id).limit(1),
      admin.from('business_staff').select('id').eq('user_id', user.id).limit(1),
      admin.from('influencers').select('id').eq('user_id', user.id).limit(1),
    ]);

    const hasProfile =
      (biz.data?.length ?? 0) > 0 ||
      (staff.data?.length ?? 0) > 0 ||
      (infl.data?.length ?? 0) > 0;

    if (hasProfile) {
      return new Response(JSON.stringify({ deleted: false, reason: 'has_profile' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { error: delErr } = await admin.auth.admin.deleteUser(user.id);
    if (delErr) {
      console.error('Failed to delete orphan google user', delErr);
      return new Response(JSON.stringify({ deleted: false, error: delErr.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ deleted: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('cleanup-orphan-google-user error', e);
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
