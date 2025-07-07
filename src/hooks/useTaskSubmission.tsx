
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
      const { data, error } = await supabase
        .from('task_submissions')
        .insert({
          task_id: taskId,
          influencer_id: user!.id,
          proof_url: proofUrl,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      // Create post monitoring directly
      const task = tasks.find(t => t.id === taskId);
      if (task && data) {
        try {
          await supabase
            .from('post_monitoring')
            .insert({
              submission_id: data.id,
              post_url: proofUrl,
              platform: task.platform,
              status: 'healthy',
              expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
            });
        } catch (monitoringError) {
          console.log('Error creating post monitoring:', monitoringError);
        }
      }

      // Auto-approve for demo purposes (simulate instant approval)
      setTimeout(async () => {
        try {
          await supabase
            .from('task_submissions')
            .update({ 
              status: 'approved',
              reviewed_at: new Date().toISOString()
            })
            .eq('id', data.id);

          toast({
            title: "Task Approved! 🎉",
            description: "Your submission has been approved! Click to view your reward.",
            action: (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/reward/${data.id}`)}
              >
                View Reward
              </Button>
            )
          });
        } catch (approvalError) {
          console.log('Error auto-approving:', approvalError);
        }
      }, 3000);

      toast({
        title: "Task Submitted!",
        description: "Your submission is being reviewed. You'll be notified once approved.",
      });

      setSelectedTask(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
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
