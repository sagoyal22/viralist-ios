import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    // Get all tasks that might need cleanup
    const { data: tasks, error: tasksError } = await supabaseClient
      .from('tasks')
      .select('id, quantity')
      .in('status', ['live', 'full']);

    if (tasksError) {
      console.error('Error fetching tasks:', tasksError);
      return new Response(JSON.stringify({ error: 'Failed to fetch tasks' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    let processedTasks = 0;
    let rejectedSubmissions = 0;

    for (const task of tasks || []) {
      // Count approved submissions
      const { count: approvedCount } = await supabaseClient
        .from('task_submissions')
        .select('*', { count: 'exact', head: true })
        .eq('task_id', task.id)
        .eq('status', 'approved');

      if (approvedCount >= task.quantity) {
        // Mark task as full
        await supabaseClient
          .from('tasks')
          .update({ status: 'full' })
          .eq('id', task.id);

        // Reject all pending submissions for this full task
        const { data: rejectedData, error: rejectError } = await supabaseClient
          .from('task_submissions')
          .update({ 
            status: 'rejected',
            reviewed_at: new Date().toISOString(),
            reviewed_by: null // System rejection
          })
          .eq('task_id', task.id)
          .eq('status', 'pending')
          .select('id');

        if (!rejectError && rejectedData) {
          rejectedSubmissions += rejectedData.length;
        }

        processedTasks++;
      }
    }

    return new Response(JSON.stringify({ 
      success: true,
      processedTasks,
      rejectedSubmissions,
      message: `Processed ${processedTasks} full tasks and rejected ${rejectedSubmissions} excess submissions`
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });

  } catch (error: any) {
    console.error('Error in auto-reject-excess-submissions function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }
};

serve(handler);