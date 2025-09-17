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

    // Start a transaction-like process
    // First, get the task and current submission count atomically
    const { data: task, error: taskError } = await supabaseClient
      .from('tasks')
      .select('id, title, quantity, status')
      .eq('id', task_id)
      .eq('status', 'live')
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

    // Count current submissions for this task
    const { count: currentSubmissions, error: countError } = await supabaseClient
      .from('task_submissions')
      .select('*', { count: 'exact', head: true })
      .eq('task_id', task_id);

    if (countError) {
      return new Response(JSON.stringify({ error: 'Failed to check submission count' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    // Check if task is full
    if (currentSubmissions >= task.quantity) {
      // Update task status to FULL if it reaches the limit
      await supabaseClient
        .from('tasks')
        .update({ status: 'full' })
        .eq('id', task_id);

      return new Response(JSON.stringify({ 
        code: 'TASK_FULL',
        error: 'This task has reached its maximum submissions' 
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
      // Check if it's a duplicate or capacity issue
      if (submissionError.code === '23505') {
        return new Response(JSON.stringify({ 
          code: 'DUPLICATE_SUBMISSION',
          error: 'You have already submitted this task' 
        }), {
          status: 409,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }
      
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
        platform: task.title.toLowerCase().includes('tiktok') ? 'tiktok' : 'instagram',
        status: 'healthy',
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      };

      await supabaseClient
        .from('post_monitoring')
        .insert(monitoringData);
    }

    // Check if task is now full after this submission
    const newCount = (currentSubmissions || 0) + 1;
    if (newCount >= task.quantity) {
      await supabaseClient
        .from('tasks')
        .update({ status: 'full' })
        .eq('id', task_id);
    }

    return new Response(JSON.stringify({ 
      success: true, 
      submission_id: submission.id,
      remaining: task.quantity - newCount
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