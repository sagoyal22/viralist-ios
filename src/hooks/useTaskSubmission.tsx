
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

export const useTaskSubmission = (tasks: any[]) => {
  const { user } = useAuth();
  const navigate = useNavigate();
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
      console.log('Submitting task:', {
        taskId,
        userId: user.id,
        proofUrl: proofUrl.trim()
      });

      // Insert task submission into database
      const { data, error } = await supabase
        .from('task_submissions')
        .insert({
          task_id: taskId,
          influencer_id: user.id,
          proof_url: proofUrl.trim(),
          status: 'pending',
          submitted_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('Submission error:', error);
        throw error;
      }

      console.log('Task submission successful:', data);

      // Create post monitoring entry
      const task = tasks.find(t => t.id === taskId);
      if (task && data) {
        try {
          await supabase
            .from('post_monitoring')
            .insert({
              submission_id: data.id,
              post_url: proofUrl.trim(),
              platform: task.platform,
              status: 'healthy',
              expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
            });
        } catch (monitoringError) {
          console.log('Error creating post monitoring:', monitoringError);
          // Don't fail the submission if monitoring fails
        }
      }

      toast({
        title: "Task Submitted!",
        description: "Your submission is being reviewed. You'll be notified once approved.",
      });

      setSelectedTask(null);
    } catch (error: any) {
      console.error('Task submission failed:', error);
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
