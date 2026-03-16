import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { businessId, code, staff } = await req.json();

    if (!businessId || !code) {
      return new Response(
        JSON.stringify({ success: false, message: 'Business ID and code are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Redeeming voucher:', { businessId, code, staff });

    // Call the database function to redeem the voucher
    const { data, error } = await supabase.rpc('redeem_voucher', {
      p_business_id: businessId,
      p_code: code,
      p_redeemed_by: staff || null
    });

    if (error) {
      console.error('Database error:', error);
      return new Response(
        JSON.stringify({ success: false, message: 'Database error occurred' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check for expired voucher after DB lookup
    // The DB function returns success/failure; we additionally check expiry here
    if (data?.success) {
      // Re-check the voucher to see if it has expires_at
      const normalizedCode = code.toUpperCase().trim();
      const { data: voucherCheck } = await supabase
        .from('vouchers')
        .select('expires_at, status')
        .eq('code', normalizedCode)
        .single();

      if (voucherCheck?.expires_at && new Date(voucherCheck.expires_at) < new Date()) {
        // Voucher has expired — mark it expired and reject
        await supabase
          .from('vouchers')
          .update({ status: 'expired' })
          .eq('code', normalizedCode);

        // Log the failed attempt
        await supabase.from('voucher_redemptions').insert({
          business_id: businessId,
          code: normalizedCode,
          outcome: 'expired',
          redeemed_by: staff || null,
        });

        return new Response(
          JSON.stringify({
            success: false,
            outcome: 'expired',
            message: 'This voucher code has expired and can no longer be redeemed.'
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    console.log('Redemption result:', data);

    return new Response(
      JSON.stringify(data),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Error in redeem-voucher function:', error);
    return new Response(
      JSON.stringify({ success: false, message: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
