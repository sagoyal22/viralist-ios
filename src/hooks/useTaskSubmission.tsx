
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

      // Create post monitoring for analytics tracking
      const task = tasks.find(t => t.id === taskId);
      if (task && data) {
        try {
          // Determine if we should attempt to scrape or require manual entry
          // For now, we'll simulate the detection of private vs public accounts
          const isLikelyPrivate = Math.random() > 0.7; // 30% chance for demo
          
          // Set expires_at to 72 hours from now for manual entry window
          const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
          
          const { error: monitoringError } = await supabase
            .from('post_monitoring')
            .insert({
              submission_id: data.id,
              post_url: proofUrl,
              platform: task.platform,
              status: 'healthy',
              expires_at: expiresAt,
              account_is_private: isLikelyPrivate,
              manual_entry_required: isLikelyPrivate,
              like_count: isLikelyPrivate ? 0 : null, // Don't set initial counts for public accounts
              comment_count: isLikelyPrivate ? 0 : null,
              final_update_completed: false
            });
            
          if (monitoringError) {
            console.error('Error creating post monitoring:', monitoringError);
          }

          // For public accounts, we would normally trigger a scraping service here
          // For demo purposes, we'll simulate analytics data after a delay for public accounts
          if (!isLikelyPrivate) {
            setTimeout(async () => {
              try {
                // Simulate scraped analytics data
                const scrapedLikes = Math.floor(Math.random() * 200) + 50;
                const scrapedComments = Math.floor(Math.random() * 30) + 5;
                
                await supabase
                  .from('post_monitoring')
                  .update({ 
                    like_count: scrapedLikes,
                    comment_count: scrapedComments,
                    final_update_completed: true,
                    last_checked: new Date().toISOString()
                  })
                  .eq('submission_id', data.id);

                console.log(`Analytics updated for submission ${data.id}: ${scrapedLikes} likes, ${scrapedComments} comments`);
              } catch (updateError) {
                console.error('Error updating scraped analytics:', updateError);
              }
            }, 5000); // 5 seconds for demo (would be actual scraping interval in production)
          }
          
        } catch (monitoringError) {
          console.error('Error setting up post monitoring:', monitoringError);
        }
      }

      // Auto-approve for demo purposes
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
          console.error('Error auto-approving:', approvalError);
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
