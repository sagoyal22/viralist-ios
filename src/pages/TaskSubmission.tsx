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
import { ArrowLeft, Upload, DollarSign, Clock, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const TaskSubmission = () => {
  const { taskId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [task, setTask] = useState<any>(null);
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [influencer, setInfluencer] = useState<any>(null);
  const [formData, setFormData] = useState({
    proofUrl: '',
    message: ''
  });

  useEffect(() => {
    const fetchTaskAndVerificationData = async () => {
      if (!taskId || !user) return;

      try {
        // First check influencer verification status
        const { data: influencerData, error: influencerError } = await supabase
          .from('influencers')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (influencerError) {
          console.error('Error fetching influencer:', influencerError);
          toast({
            title: "Verification Required",
            description: "You must be a verified influencer to submit tasks. Please complete your profile first.",
            variant: "destructive"
          });
          navigate('/pending-verification');
          return;
        }

        setInfluencer(influencerData);

        // Check if user is verified
        const isVerified = influencerData.is_verified || influencerData.verification_status === 'approved';
        
        if (!isVerified) {
          console.log('User not verified:', influencerData.verification_status, influencerData.is_verified);
          toast({
            title: "Verification Required",
            description: "You must be a verified influencer to submit tasks. Your account is still pending verification.",
            variant: "destructive"
          });
          navigate('/pending-verification');
          return;
        }

        // If verified, proceed to fetch task data
        const { data: taskData, error: taskError } = await supabase
          .from('tasks')
          .select(`
            *,
            businesses (*)
          `)
          .eq('id', taskId)
          .eq('status', 'live')
          .single();

        if (taskError) {
          console.error('Task fetch error:', taskError);
          toast({
            title: "Error",
            description: "Task not found or no longer available",
            variant: "destructive"
          });
          navigate('/businesses');
          return;
        }

        setTask(taskData);
        setBusiness(taskData.businesses);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast({
          title: "Error",
          description: "Failed to load task details",
          variant: "destructive"
        });
        navigate('/businesses');
      } finally {
        setLoading(false);
      }
    };

    fetchTaskAndVerificationData();
  }, [taskId, user, navigate, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.proofUrl.trim()) {
      toast({
        title: "Proof Required",
        description: "Please provide a link to your social media post",
        variant: "destructive"
      });
      return;
    }

    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to submit tasks",
        variant: "destructive"
      });
      return;
    }

    setSubmitting(true);

    try {
      console.log('=== TASK SUBMISSION DEBUG ===');
      console.log('Task ID:', taskId);
      console.log('User ID:', user.id);
      console.log('Proof URL:', formData.proofUrl);
      console.log('User object:', user);

      // CRITICAL: Insert into task_submissions table
      const submissionData = {
        task_id: taskId!,
        influencer_id: user.id,
        proof_url: formData.proofUrl.trim(),
        tips_comments: formData.message.trim() || null,
        status: 'pending' as const,
        submitted_at: new Date().toISOString()
      };

      console.log('Inserting submission data:', submissionData);

      const { data, error } = await supabase
        .from('task_submissions')
        .insert(submissionData)
        .select()
        .single();

      if (error) {
        console.error('Task submission error:', error);
        console.error('Error details:', error.details);
        console.error('Error hint:', error.hint);
        console.error('Error message:', error.message);
        throw error;
      }

      console.log('Task submission successful:', data);

      // Create post monitoring entry
      if (task && data) {
        try {
          const monitoringData = {
            submission_id: data.id,
            post_url: formData.proofUrl.trim(),
            platform: task.platform,
            status: 'healthy' as const,
            expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
          };

          console.log('Creating post monitoring:', monitoringData);

          const { error: monitoringError } = await supabase
            .from('post_monitoring')
            .insert(monitoringData);

          if (monitoringError) {
            console.log('Post monitoring creation failed:', monitoringError);
            // Don't fail the submission if monitoring fails
          } else {
            console.log('Post monitoring created successfully');
          }
        } catch (monitoringError) {
          console.log('Error creating post monitoring:', monitoringError);
          // Don't fail the submission if monitoring fails
        }
      }

      toast({
        title: "Task Submitted Successfully!",
        description: "Your submission is being reviewed. You'll be notified once approved.",
      });

      setSubmitted(true);

    } catch (error: any) {
      console.error('Task submission failed:', error);
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit task. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
        <div className="max-w-2xl mx-auto pt-16">
          <Card className="text-center">
            <CardHeader className="pb-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-yellow-100 rounded-full flex items-center justify-center">
                <Clock className="w-8 h-8 text-yellow-600" />
              </div>
              <CardTitle className="text-2xl text-gradient">Submission Under Review</CardTitle>
              <CardDescription className="text-lg">
                Your task submission has been received and is being reviewed by our team.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-blue-800 text-sm">
                  <strong>What happens next?</strong> Our admin team will review your submission within 24-48 hours. 
                  You'll receive a notification once your task is approved and your reward is ready!
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={() => navigate('/profile')}
                  className="flex-1 bg-primary hover:bg-primary/90 text-white font-medium px-8 py-4 transition-colors"
                >
                  View My Submissions
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/businesses')}
                  className="flex-1 border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 font-medium px-8 py-4 transition-colors"
                >
                  Browse More Tasks
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-2xl mx-auto pt-8">
        <div className="flex items-center space-x-4 mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/businesses')}
            className="p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-3xl font-bold text-gradient">Submit Task</h1>
        </div>

        {/* Business Info */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                {business?.logo_url ? (
                  <img 
                    src={business.logo_url} 
                    alt={business.business_name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-8 h-8 bg-gradient-primary rounded text-white flex items-center justify-center text-sm font-bold">
                    {business?.business_name?.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <CardTitle>{business?.business_name}</CardTitle>
                <CardDescription>{business?.location}</CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Task Details */}
        <Card className="mb-6">
          <CardHeader>
            <div className="space-y-4">
              {/* Task Title */}
              <CardTitle className="text-xl">{task?.title}</CardTitle>
              
              {/* Platform and Reward Badges */}
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="capitalize">
                  {task?.platform}
                </Badge>
                <Badge className="bg-green-100 text-green-800">
                  {task?.reward_description}
                </Badge>
                {task?.is_repeatable && (
                  <Badge variant="outline" className="text-xs">
                    ✓ Repeatable
                  </Badge>
                )}
              </div>
              
              {/* Task Description */}
              <div>
                <h4 className="font-medium text-sm text-gray-700 mb-2">Task Description:</h4>
                <CardDescription className="text-sm leading-relaxed">{task?.description}</CardDescription>
              </div>
              
              {/* Task Details Grid */}
              <div className="grid grid-cols-3 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <span className="font-medium text-sm text-gray-700">Platform:</span>
                  <p className="text-gray-600 capitalize">{task?.platform}</p>
                </div>
                <div>
                  <span className="font-medium text-sm text-gray-700">Reward:</span>
                  <p className="text-gray-600">{task?.reward_description}</p>
                </div>
                <div>
                  <span className="font-medium text-sm text-gray-700">Max Participants:</span>
                  <p className="text-gray-600">{task?.quantity}</p>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Submission Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Upload className="w-5 h-5" />
              <span>Submit Your Work</span>
            </CardTitle>
            <CardDescription>
              Provide proof of your completed task and any additional notes
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="proof-url">Social Media Post Link *</Label>
                <Input
                  id="proof-url"
                  type="url"
                  placeholder="https://instagram.com/p/your-post-id"
                  value={formData.proofUrl}
                  onChange={(e) => setFormData({...formData, proofUrl: e.target.value})}
                  required
                />
                <p className="text-sm text-gray-500">
                  Paste the direct link to your Instagram post, TikTok video, or other social media content
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Additional Message (Optional)</Label>
                <Textarea
                  id="message"
                  placeholder="Any additional notes about your submission..."
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  rows={3}
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-blue-800 text-sm">
                  <strong>Important:</strong> Make sure your post includes all required hashtags and mentions as specified in the task description. You MUST also tag @viraalist on Instagram and TikTok for your submission to be accepted. Our team will review your submission within 24-48 hours.
                </p>
              </div>

              <div className="flex space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/businesses')}
                  className="flex-1 border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 font-medium px-8 py-4 transition-colors"
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting || !formData.proofUrl.trim()}
                  className="flex-1 bg-primary hover:bg-primary/90 text-white font-medium px-8 py-4 transition-colors"
                >
                  {submitting ? 'Submitting...' : 'Submit Task'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TaskSubmission;
