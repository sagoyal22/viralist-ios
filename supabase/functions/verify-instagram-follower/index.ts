
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface VerificationRequest {
  userId: string;
  instagramHandle: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { userId, instagramHandle }: VerificationRequest = await req.json()

    if (!userId || !instagramHandle) {
      throw new Error('Missing required parameters')
    }

    // TODO: Implement actual Instagram API check
    // For now, we'll simulate the check - in production you would:
    // 1. Use Instagram Basic Display API or Instagram Graph API
    // 2. Check if the user follows @viraalist
    // 3. Verify the account meets follower requirements
    
    // Simulated check - replace with actual Instagram API call
    const followsViraalist = await checkInstagramFollower(instagramHandle)
    
    if (followsViraalist) {
      // Auto-approve the user
      const { error: updateError } = await supabase
        .from('influencers')
        .update({
          verification_status: 'approved',
          is_verified: true,
          follows_viralist: true,
          pending_reason: null
        })
        .eq('user_id', userId)

      if (updateError) throw updateError

      // Update verification queue
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          notes: 'Auto-approved: Follows @viraalist on Instagram'
        })
        .eq('user_id', userId)

      if (queueError) {
        console.error('Queue update error:', queueError)
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'User automatically verified',
          autoApproved: true 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    } else {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'User does not follow @viraalist - manual review required',
          autoApproved: false 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

  } catch (error) {
    console.error('Verification error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

// Simulated Instagram follower check - replace with actual API implementation
async function checkInstagramFollower(instagramHandle: string): Promise<boolean> {
  // TODO: Implement actual Instagram API check here
  // This would involve:
  // 1. Getting Instagram access token
  // 2. Making API calls to check if user follows @viraalist
  // 3. Verifying follower count meets requirements
  
  // For now, return false to require manual approval
  // In production, you would implement the actual Instagram API logic
  console.log(`Checking if ${instagramHandle} follows @viraalist`)
  
  // Simulate some accounts being auto-approved (remove this in production)
  const testAccounts = ['testuser1', 'testuser2', 'verified_user']
  return testAccounts.includes(instagramHandle.toLowerCase())
}
