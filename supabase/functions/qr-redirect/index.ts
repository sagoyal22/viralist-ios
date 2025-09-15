import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface QRCode {
  id: string;
  business_id: string;
  target_url: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const token = url.pathname.split('/').pop();
    
    if (!token) {
      return new Response('Token required', { 
        status: 400, 
        headers: corsHeaders 
      });
    }

    console.log(`Processing QR redirect for token: ${token}`);

    // Initialize Supabase client with service role for server operations
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Look up QR code by token
    const { data: qrCode, error: qrError } = await supabase
      .from('qr_codes')
      .select('id, business_id, target_url')
      .eq('token', token.toUpperCase())
      .single();

    if (qrError || !qrCode) {
      console.log(`QR code not found for token: ${token}`);
      return Response.redirect('https://viralist.live/404', 302);
    }

    console.log(`QR code found: ${JSON.stringify(qrCode)}`);

    // Check if this is a bot/preview (ignore these)
    const userAgent = req.headers.get('user-agent') || '';
    const botPattern = /bot|spider|facebookexternalhit|whatsapp|telegram|linkedinbot|crawler|preview/i;
    
    if (botPattern.test(userAgent)) {
      console.log(`Bot detected, redirecting without tracking: ${userAgent}`);
      return Response.redirect(qrCode.target_url, 302);
    }

    // Get client IP (using CF-Connecting-IP if available, fallback to x-forwarded-for)
    const clientIP = req.headers.get('cf-connecting-ip') || 
                     req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
                     req.headers.get('x-real-ip') || 
                     'unknown';

    // Get or create cookie fingerprint
    const cookies = req.headers.get('cookie') || '';
    let cookieFp = '';
    const fpMatch = cookies.match(/qr_fp=([^;]+)/);
    if (fpMatch) {
      cookieFp = fpMatch[1];
    } else {
      cookieFp = crypto.randomUUID().substring(0, 8);
    }

    // Create deduplication window (10-minute intervals)
    const timeWindow = Math.floor(Date.now() / (10 * 60 * 1000));
    
    // Hash IP for privacy (simple hash)
    const ipHash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(clientIP + 'salt-key-2024')
    );
    const ipHashHex = Array.from(new Uint8Array(ipHash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
      .substring(0, 16);

    // Create unique window key for deduplication
    const uniqWindow = `${ipHashHex}-${cookieFp}-${timeWindow}`;

    // Try to insert scan event (will be ignored if duplicate due to unique constraint)
    const { error: scanError } = await supabase
      .from('qr_scan_events')
      .insert({
        qr_code_id: qrCode.id,
        ua: userAgent.substring(0, 500), // Limit length
        ip_hash: ipHashHex,
        cookie_fp: cookieFp,
        uniq_window: uniqWindow
      });

    if (scanError) {
      console.log(`Scan tracking error (likely duplicate): ${scanError.message}`);
    } else {
      console.log(`QR scan tracked for business ${qrCode.business_id}`);
    }

    // Update daily analytics counter as well (server-side)
    const { error: dailyError } = await supabase.rpc('increment_qr_scan', { target_business_id: qrCode.business_id });
    if (dailyError) {
      console.log(`Daily counter RPC error: ${dailyError.message}`);
    }

    // Set/update cookie (30 minutes expiry)
    const expires = new Date(Date.now() + 30 * 60 * 1000).toUTCString();
    
    // Create redirect response with cookie
    const response = new Response(null, {
      status: 302,
      headers: {
        ...corsHeaders,
        'Location': qrCode.target_url,
        'Set-Cookie': `qr_fp=${cookieFp}; Expires=${expires}; Path=/; SameSite=Lax`
      }
    });
    
    return response;

  } catch (error) {
    console.error('QR redirect error:', error);
    return new Response('Internal server error', { 
      status: 500, 
      headers: corsHeaders 
    });
  }
});