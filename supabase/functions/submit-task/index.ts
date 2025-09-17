import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SubmitTaskRequest {
  task_id: string;
  proof_url: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    // Get user from auth header
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    const { task_id, proof_url }: SubmitTaskRequest = await req.json();

    if (!task_id || !proof_url?.trim()) {
      return new Response(JSON.stringify({ error: 'Task ID and proof URL are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    // Get the task and check if it's available
    const { data: task, error: taskError } = await supabaseClient
      .from('tasks')
      .select('id, title, quantity, status, platform')
      .eq('id', task_id)
      .in('status', ['live'])
      .single();

    if (taskError || !task) {
      return new Response(JSON.stringify({ 
        code: 'TASK_NOT_FOUND',
        error: 'Task not found or not available' 
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    // Platform URL validation (strict: must start with the correct domain)
    const trimmedUrl = proof_url.trim();
    const platform = String(task.platform).toLowerCase();

    const instagramPattern = /^https?:\/\/(www\.)?instagram\.com\//i;
    const tiktokPattern = /^https?:\/\/(www\.)?tiktok\.com\//i;

    if (platform === 'instagram' && !instagramPattern.test(trimmedUrl)) {
      return new Response(JSON.stringify({
        code: 'INVALID_PLATFORM_URL',
        error: 'Instagram tasks require links starting with https://instagram.com/ or https://www.instagram.com/'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (platform === 'tiktok' && !tiktokPattern.test(trimmedUrl)) {
      return new Response(JSON.stringify({
        code: 'INVALID_PLATFORM_URL',
        error: 'TikTok tasks require links starting with https://tiktok.com/ or https://www.tiktok.com/'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    // Count current APPROVED submissions for this task (only approved count toward the cap)
    const { count: approvedSubmissions, error: countError } = await supabaseClient
      .from('task_submissions')
      .select('*', { count: 'exact', head: true })
      .eq('task_id', task_id)
      .eq('status', 'approved');

    if (countError) {
      return new Response(JSON.stringify({ error: 'Failed to check submission count' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    // Check if task is full based on approved submissions
    if (approvedSubmissions >= task.quantity) {
      // Update task status to FULL if it reaches the limit
      await supabaseClient
        .from('tasks')
        .update({ status: 'full' })
        .eq('id', task_id);

      return new Response(JSON.stringify({ 
        code: 'TASK_FULL',
        error: 'This task has reached its maximum approved submissions' 
      }), {
        status: 409,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    // Check for duplicate submission by this user
    const { data: existingSubmission } = await supabaseClient
      .from('task_submissions')
      .select('id')
      .eq('task_id', task_id)
      .eq('influencer_id', user.id)
      .single();

    if (existingSubmission) {
      return new Response(JSON.stringify({ 
        code: 'DUPLICATE_SUBMISSION',
        error: 'You have already submitted this task' 
      }), {
        status: 409,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    // Ensure influencer profile exists
    const { data: profile } = await supabaseClient.rpc('ensure_influencer_profile', { 
      user_id: user.id 
    });

    // Insert the submission
    const submissionData = {
      task_id,
      influencer_id: user.id,
      proof_url: proof_url.trim(),
      status: 'pending',
      submitted_at: new Date().toISOString()
    };

    const { data: submission, error: submissionError } = await supabaseClient
      .from('task_submissions')
      .insert(submissionData)
      .select()
      .single();

    if (submissionError) {
      console.error('Submission error:', submissionError);
      return new Response(JSON.stringify({ error: 'Failed to submit task' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    // Create post monitoring entry
    if (submission) {
      const monitoringData = {
        submission_id: submission.id,
        post_url: proof_url.trim(),
        platform: task.platform.toLowerCase(),
        status: 'healthy',
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      };

      await supabaseClient
        .from('post_monitoring')
        .insert(monitoringData);
    }

    return new Response(JSON.stringify({ 
      success: true, 
      submission_id: submission.id,
      remaining: task.quantity - (approvedSubmissions || 0)
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });

  } catch (error: any) {
    console.error('Error in submit-task function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }
};

serve(handler);