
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

      // Use the new edge function for submission with cap enforcement
      const { data, error } = await supabase.functions.invoke('submit-task', {
        body: {
          task_id: taskId,
          proof_url: proofUrl.trim()
        }
      });

      if (error || !data.success) {
        const errorCode = data?.code;
        
        if (errorCode === 'INVALID_PLATFORM_URL') {
          toast({
            title: "Invalid Platform URL",
            description: data?.error || "Please provide a valid URL for the specified platform.",
            variant: "destructive"
          });
          return;
        }
        
        if (errorCode === 'TASK_FULL') {
          toast({
            title: "Task is Full",
            description: "This task has reached its maximum approved submissions and is no longer available.",
            variant: "destructive"
          });
          // Remove the task from view by triggering a refresh
          window.location.reload();
          return;
        }
        
        if (errorCode === 'DUPLICATE_SUBMISSION') {
          toast({
            title: "Already Submitted",
            description: "You have already submitted this task.",
            variant: "destructive"
          });
          return;
        }
        
        throw new Error(data?.error || error?.message || 'Submission failed');
      }

      console.log('Hook task submission successful:', data);

      toast({
        title: "Task Submitted!",
        description: `Your submission is being reviewed. ${data.remaining > 0 ? `${data.remaining} spots remaining.` : 'Task is now full!'}`,
      });

      setSelectedTask(null);
      
      // Refresh tasks if this was the last spot
      if (data.remaining === 0) {
        setTimeout(() => window.location.reload(), 1000);
      }
      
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
