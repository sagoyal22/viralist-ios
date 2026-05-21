import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, DollarSign, Camera, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { trackOnce, endTimingOnce } from '@/lib/analytics';

const RewardScreen = () => {
  const { submissionId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [submission, setSubmission] = useState<any>(null);
  const [task, setTask] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [rewardData, setRewardData] = useState({
    photoUrl: '',
    tips: ''
  });

  useEffect(() => {
    const fetchSubmission = async () => {
      if (!submissionId) return;

      const { data: submissionData, error: submissionError } = await supabase
        .from('task_submissions')
        .select(`
          *,
          tasks (*)
        `)
        .eq('id', submissionId)
        .eq('influencer_id', user!.id)
        .single();

      if (submissionData) {
        setSubmission(submissionData);
        setTask(submissionData.tasks);
        setRewardData({
          photoUrl: submissionData.reward_photo_url || '',
          tips: submissionData.tips_comments || ''
        });
        // Fire once per submission to dedupe re-mounts
        trackOnce(
          `reward_viewed:${submissionData.id}`,
          'reward_viewed',
          {
            submission_id: submissionData.id,
            task_id: submissionData.task_id,
          },
        );
        // End funnel timer: post_submitted → reward_viewed
        endTimingOnce(
          `time_post_submitted_to_reward_viewed:${submissionData.id}`,
          `submission_funnel:${submissionData.id}`,
          'time_post_submitted_to_reward_viewed',
          { submission_id: submissionData.id, task_id: submissionData.task_id },
          submissionData.submitted_at,
        );
        // Server-side stamp for cross-device timing (reward_viewed → reward_redeemed).
        // The DB function records the first view per voucher; redeem_voucher returns
        // the elapsed seconds, so timing works even when staff redeems on another device.
        try {
          await supabase.rpc('mark_reward_viewed', { p_task_id: submissionData.task_id });
        } catch (e) {
          console.warn('[analytics] mark_reward_viewed failed', e);
        }
      }
      setLoading(false);
    };

    fetchSubmission();
  }, [submissionId, user]);

  const handleSaveReward = async () => {
    setUploading(true);
    
    try {
      const { error } = await supabase
        .from('task_submissions')
        .update({
          reward_photo_url: rewardData.photoUrl,
          tips_comments: rewardData.tips
        })
        .eq('id', submissionId);

      if (error) throw error;

      toast({
        title: "Reward Details Saved!",
        description: "Your reward information has been updated successfully.",
      });

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  if (!submission || submission.status !== 'approved') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-gray-600">This reward is not available or hasn't been approved yet.</p>
            <Button 
              onClick={() => navigate('/businesses')} 
              size="lg"
              className="mt-4 border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 font-medium px-8 py-4 transition-colors"
            >
              Back to Businesses
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-md mx-auto pt-8">
        <div className="flex items-center space-x-4 mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/businesses')}
            className="p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-3xl font-bold text-gradient">Reward Approved!</h1>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <span>Task Completed</span>
              </CardTitle>
              <Badge className="bg-green-100 text-green-800">Approved</Badge>
            </div>
            <CardDescription>{task?.title}</CardDescription>
          </CardHeader>
          
          <CardContent>
            <div className="flex items-center justify-center space-x-2 p-6 bg-green-50 rounded-lg">
              <DollarSign className="w-8 h-8 text-green-600" />
              <span className="text-3xl font-bold text-green-600">${task?.reward}</span>
              <span className="text-green-600">earned!</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Camera className="w-5 h-5" />
              <span>Reward Collection (Optional)</span>
            </CardTitle>
            <CardDescription>
              Share a photo of your reward or add any comments about your experience
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reward-photo">Reward Photo URL</Label>
              <Input
                id="reward-photo"
                type="url"
                placeholder="https://your-photo-url.com/image.jpg"
                value={rewardData.photoUrl}
                onChange={(e) => setRewardData({...rewardData, photoUrl: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tips">Tips & Comments</Label>
              <Textarea
                id="tips"
                placeholder="Share your experience, tips for other influencers, or feedback about the business..."
                value={rewardData.tips}
                onChange={(e) => setRewardData({...rewardData, tips: e.target.value})}
                rows={4}
              />
            </div>

            <div className="flex space-x-2">
              <Button
                onClick={handleSaveReward}
                disabled={uploading}
                size="lg"
                className="flex-1 bg-gradient-primary hover:opacity-90 text-white font-medium px-8 py-4 transition-opacity"
              >
                {uploading ? 'Saving...' : 'Save Details'}
              </Button>
              <Button
                onClick={() => navigate('/businesses')}
                size="lg"
                className="flex-1 border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 font-medium px-8 py-4 transition-colors"
              >
                Find More Tasks
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RewardScreen;
