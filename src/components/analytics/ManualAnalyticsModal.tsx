
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface ManualAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  postMonitoring: any;
  onSuccess: () => void;
}

export const ManualAnalyticsModal = ({ isOpen, onClose, postMonitoring, onSuccess }: ManualAnalyticsModalProps) => {
  const { toast } = useToast();
  const [likeCount, setLikeCount] = useState('');
  const [commentCount, setCommentCount] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!likeCount || !commentCount) {
      toast({
        title: "Error",
        description: "Please enter both like and comment counts",
        variant: "destructive"
      });
      return;
    }

    setSubmitting(true);

    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error('Not authenticated');

      // Insert manual analytics entry
      const { error: entryError } = await supabase
        .from('manual_analytics_entries')
        .insert({
          post_monitoring_id: postMonitoring.id,
          user_id: userData.user.id,
          like_count: parseInt(likeCount),
          comment_count: parseInt(commentCount),
          proof_screenshot_url: proofUrl || null
        });

      if (entryError) throw entryError;

      // Update post monitoring with the manual data
      const { error: updateError } = await supabase
        .from('post_monitoring')
        .update({
          like_count: parseInt(likeCount),
          comment_count: parseInt(commentCount),
          proof_screenshot_url: proofUrl || null,
          manual_entry_completed: true,
          final_update_completed: true,
          last_checked: new Date().toISOString()
        })
        .eq('id', postMonitoring.id);

      if (updateError) throw updateError;

      toast({
        title: "Analytics Submitted!",
        description: "Thank you for providing your post analytics data.",
      });

      onSuccess();
      onClose();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Submit Post Analytics</DialogTitle>
          <DialogDescription>
            Please enter the current number of likes and comments on your post.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="likes">Number of Likes</Label>
            <Input
              id="likes"
              type="number"
              placeholder="Enter like count"
              value={likeCount}
              onChange={(e) => setLikeCount(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="comments">Number of Comments</Label>
            <Input
              id="comments"
              type="number"
              placeholder="Enter comment count"
              value={commentCount}
              onChange={(e) => setCommentCount(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="proof">Screenshot URL (Optional)</Label>
            <Input
              id="proof"
              type="url"
              placeholder="https://imgur.com/screenshot.png"
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
            />
            <p className="text-xs text-gray-500">
              Upload a screenshot to a service like Imgur and paste the link here as proof
            </p>
          </div>

          <div className="flex space-x-2">
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1"
            >
              {submitting ? 'Submitting...' : 'Submit Analytics'}
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
