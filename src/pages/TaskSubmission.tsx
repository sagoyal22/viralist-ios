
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
  const [formData, setFormData] = useState({
    proofUrl: '',
    message: ''
  });

  useEffect(() => {
    const fetchTaskData = async () => {
      if (!taskId) return;

      try {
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
        console.error('Error fetching task:', error);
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

    fetchTaskData();
  }, [taskId, navigate, toast]);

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
      console.log('Submitting task:', {
        taskId,
        userId: user.id,
        proofUrl: formData.proofUrl,
        message: formData.message
      });

      // CRITICAL: Insert into task_submissions table
      const { data, error } = await supabase
        .from('task_submissions')
        .insert({
          task_id: taskId!,
          influencer_id: user.id,
          proof_url: formData.proofUrl.trim(),
          tips_comments: formData.message.trim() || null,
          status: 'pending',
          submitted_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('Task submission error:', error);
        throw error;
      }

      console.log('Task submission successful:', data);

      // Create post monitoring entry
      if (task && data) {
        try {
          await supabase
            .from('post_monitoring')
            .insert({
              submission_id: data.id,
              post_url: formData.proofUrl.trim(),
              platform: task.platform,
              status: 'healthy',
              expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
            });
        } catch (monitoringError) {
          console.log('Post monitoring creation failed:', monitoringError);
          // Don't fail the submission if monitoring fails
        }
      }

      setSubmitted(true);

    } catch (error: any) {
      console.error('Task submission error:', error);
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
              <CardTitle className="text-2xl text-gradient">Pending Review</CardTitle>
              <CardDescription className="text-lg">
                Your submission is being reviewed. You'll be notified once it's approved.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-blue-800 text-sm">
                  <strong>What's next?</strong> Our team will review your submission within 24-48 hours. 
                  You'll receive a notification once your task is approved and your reward is ready!
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={() => navigate('/profile')}
                  className="flex-1 bg-gradient-primary hover:opacity-90"
                >
                  View My Submissions
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/businesses')}
                  className="flex-1"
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
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>{task?.title}</CardTitle>
                <CardDescription className="mt-2">{task?.description}</CardDescription>
              </div>
              <Badge className="bg-green-100 text-green-800 flex items-center space-x-1">
                <DollarSign className="w-4 h-4" />
                <span>{task?.reward}</span>
              </Badge>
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
                  <strong>Important:</strong> Make sure your post includes all required hashtags and mentions as specified in the task description. Our team will review your submission within 24-48 hours.
                </p>
              </div>

              <div className="flex space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/businesses')}
                  className="flex-1"
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting || !formData.proofUrl.trim()}
                  className="flex-1 bg-gradient-primary hover:opacity-90"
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
