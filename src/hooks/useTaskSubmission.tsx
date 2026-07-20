
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useTaskSubmission = (tasks: any[]) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);

  const handleSubmitTask = async (taskId: string, proofUrl: string) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to submit tasks",
        variant: "destructive"
      });
      return;
    }

    if (!proofUrl.trim()) {
      toast({
        title: "Error",
        description: "Please provide proof URL",
        variant: "destructive"
      });
      return;
    }

    setSubmitting(taskId);

    try {
      console.log('=== HOOK TASK SUBMISSION DEBUG ===');
      console.log('Task ID:', taskId);
      console.log('User ID:', user.id);
      console.log('Proof URL:', proofUrl.trim());

      // Auto-create influencer profile if it doesn't exist
      try {
        console.log('Ensuring influencer profile exists...');
        const { data: profileData, error: profileError } = await supabase
          .rpc('ensure_influencer_profile', { p_user_id: user.id });

        if (profileError) {
          console.log('Profile creation warning:', profileError);
        } else {
          console.log('Influencer profile ensured:', profileData);
        }
      } catch (error) {
        console.log('Error ensuring profile (continuing anyway):', error);
      }

      // Submit the task
      const submissionData = {
        task_id: taskId,
        influencer_id: user.id,
        proof_url: proofUrl.trim(),
        status: 'pending' as const,
        submitted_at: new Date().toISOString()
      };

      console.log('Hook inserting submission data:', submissionData);

      const { data, error } = await supabase
        .from('task_submissions')
        .insert(submissionData)
        .select()
        .single();

      if (error) {
        console.error('Hook submission error:', error);
        throw error;
      }

      console.log('Hook task submission successful:', data);

      // Create post monitoring entry
      const task = tasks.find(t => t.id === taskId);
      if (task && data) {
        try {
          const monitoringData = {
            submission_id: data.id,
            post_url: proofUrl.trim(),
            platform: task.platform,
            status: 'healthy' as const,
            expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
          };

          console.log('Hook creating post monitoring:', monitoringData);

          const { error: monitoringError } = await supabase
            .from('post_monitoring')
            .insert(monitoringData);

          if (monitoringError) {
            console.log('Hook monitoring error:', monitoringError);
          } else {
            console.log('Hook post monitoring created successfully');
          }
        } catch (monitoringError) {
          console.log('Hook error creating post monitoring:', monitoringError);
        }
      }

      // Notify admin (viralist.llc@gmail.com) of new pending submission
      try {
        const { data: inf } = await supabase
          .from('influencers')
          .select('full_name, email, instagram_handle, follower_count')
          .eq('user_id', user.id)
          .maybeSingle();
        supabase.functions.invoke('send-task-submission-notification', {
          body: {
            submission_data: {
              submission_id: data?.id,
              task_title: task?.title || 'Task',
              task_description: task?.description || '',
              reward: task?.reward || 0,
              proof_url: proofUrl.trim(),
              status: 'pending',
              submitted_at: new Date().toISOString(),
              influencer_name: inf?.full_name || 'Unknown',
              influencer_email: inf?.email || '',
              instagram_handle: inf?.instagram_handle || '',
              follower_count: inf?.follower_count || 0,
              business_name: task?.businesses?.business_name || task?.business_name || '',
            },
          },
        }).catch((e) => console.log('Admin notification error:', e));
      } catch (e) { console.log('Admin notification skipped:', e); }

      toast({
        title: "Task Submitted!",
        description: "Your submission is being reviewed. You'll be notified once approved.",
      });

      setSelectedTask(null);
    } catch (error: any) {
      console.error('Hook task submission failed:', error);
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit task. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSubmitting(null);
    }
  };

  const handleStartTask = (taskId: string) => {
    setSelectedTask(taskId);
  };

  const handleCancelTask = () => {
    setSelectedTask(null);
  };

  return {
    submitting,
    selectedTask,
    handleSubmitTask,
    handleStartTask,
    handleCancelTask
  };
};
