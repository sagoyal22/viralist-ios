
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

      // Create post monitoring with analytics tracking
      const task = tasks.find(t => t.id === taskId);
      if (task && data) {
        try {
          // Determine if account is likely private (simplified logic for demo)
          const isPrivateAccount = Math.random() > 0.7; // 30% chance of private account for demo
          
          // Set expires_at to 72 hours from now for manual entry window
          const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
          
          await supabase
            .from('post_monitoring')
            .insert({
              submission_id: data.id,
              post_url: proofUrl,
              platform: task.platform,
              status: 'healthy',
              expires_at: expiresAt,
              account_is_private: isPrivateAccount,
              manual_entry_required: isPrivateAccount,
              like_count: isPrivateAccount ? 0 : Math.floor(Math.random() * 100) + 10, // Demo data for public accounts
              comment_count: isPrivateAccount ? 0 : Math.floor(Math.random() * 20) + 2,
              final_update_completed: false
            });
            
          // Schedule a 72-hour update for public accounts (demo simulation)
          if (!isPrivateAccount) {
            setTimeout(async () => {
              try {
                // Simulate final analytics update after 72 hours
                const finalLikes = Math.floor(Math.random() * 50) + 50; // Higher engagement after time
                const finalComments = Math.floor(Math.random() * 15) + 10;
                
                await supabase
                  .from('post_monitoring')
                  .update({ 
                    like_count: finalLikes,
                    comment_count: finalComments,
                    final_update_completed: true,
                    last_checked: new Date().toISOString()
                  })
                  .eq('submission_id', data.id);
              } catch (updateError) {
                console.log('Error updating final analytics:', updateError);
              }
            }, 5000); // 5 seconds for demo (would be 72 hours in production)
          }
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
        description: "Your submission is being reviewed. Analytics tracking has started.",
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
