
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface ManualAnalyticsEntryProps {
  isOpen: boolean;
  onClose: () => void;
  postMonitoringId: string;
  postUrl: string;
  onSubmit: () => void;
}

const ManualAnalyticsEntry = ({ isOpen, onClose, postMonitoringId, postUrl, onSubmit }: ManualAnalyticsEntryProps) => {
  const [likeCount, setLikeCount] = useState('');
  const [commentCount, setCommentCount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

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
      // Insert manual analytics entry
      const { error: entryError } = await supabase
        .from('manual_analytics_entries')
        .insert({
          post_monitoring_id: postMonitoringId,
          user_id: (await supabase.auth.getUser()).data.user?.id!,
          like_count: parseInt(likeCount),
          comment_count: parseInt(commentCount)
        });

      if (entryError) throw entryError;

      // Update post monitoring with manual data
      const { error: updateError } = await supabase
        .from('post_monitoring')
        .update({
          like_count: parseInt(likeCount),
          comment_count: parseInt(commentCount),
          manual_entry_completed: true,
          final_update_completed: true,
          last_checked: new Date().toISOString()
        })
        .eq('id', postMonitoringId);

      if (updateError) throw updateError;

      toast({
        title: "Success",
        description: "Analytics data has been submitted successfully!"
      });

      onSubmit();
      onClose();
      setLikeCount('');
      setCommentCount('');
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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enter Analytics Data</DialogTitle>
          <DialogDescription>
            Your account appears to be private, so we need you to manually enter the analytics data for your post.
            <br />
            <br />
            Post URL: <a href={postUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{postUrl}</a>
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="likes">Number of Likes</Label>
            <Input
              id="likes"
              type="number"
              value={likeCount}
              onChange={(e) => setLikeCount(e.target.value)}
              placeholder="Enter number of likes"
              min="0"
            />
          </div>
          <div>
            <Label htmlFor="comments">Number of Comments</Label>
            <Input
              id="comments"
              type="number"
              value={commentCount}
              onChange={(e) => setCommentCount(e.target.value)}
              placeholder="Enter number of comments"
              min="0"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Analytics'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ManualAnalyticsEntry;
