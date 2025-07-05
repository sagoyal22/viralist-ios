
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

  const validateUrl = (url: string, platform: string) => {
    const instagramRegex = /^https?:\/\/(www\.)?(instagram\.com|instagr\.am)\/(p|reel)\/[A-Za-z0-9_-]+/;
    const tiktokRegex = /^https?:\/\/(www\.)?(tiktok\.com|vm\.tiktok\.com)\/@[A-Za-z0-9._-]+\/(video\/\d+|[A-Za-z0-9_-]+)/;
    
    if (platform === 'instagram') {
      return instagramRegex.test(url);
    } else if (platform === 'tiktok') {
      return tiktokRegex.test(url);
    }
    return false;
  };

  const handleSubmitTask = async (taskId: string, proofUrl: string) => {
    if (!proofUrl.trim()) {
      toast({
        title: "Error",
        description: "Please provide proof URL",
        variant: "destructive"
      });
      return;
    }

    const task = tasks.find(t => t.id === taskId);
    if (!task) {
      toast({
        title: "Error",
        description: "Task not found",
        variant: "destructive"
      });
      return;
    }

    // Validate URL format - ONLY Instagram and TikTok allowed
    if (!validateUrl(proofUrl.trim(), task.platform)) {
      const platformName = task.platform === 'instagram' ? 'Instagram' : 'TikTok';
      toast({
        title: "Invalid Link",
        description: `Please provide a valid ${platformName} post link. Only Instagram and TikTok links are allowed.`,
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

      // Create post monitoring for manual analytics tracking
      if (data) {
        try {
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
              manual_entry_required: true,
              like_count: 0,
              comment_count: 0,
              final_update_completed: false
            });
            
          if (monitoringError) {
            console.error('Error creating post monitoring:', monitoringError);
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
            description: "Your submission has been approved! You'll need to submit analytics data in 72 hours.",
            action: (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/post-monitor/${data.id}`)}
              >
                View Post
              </Button>
            )
          });
        } catch (approvalError) {
          console.error('Error auto-approving:', approvalError);
        }
      }, 3000);

      toast({
        title: "Task Submitted!",
        description: "Your submission is being reviewed. You'll need to provide analytics data in 72 hours.",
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
