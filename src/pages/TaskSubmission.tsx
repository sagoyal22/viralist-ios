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

  const validatePlatformUrl = (url: string, platform: string): boolean => {
    const urlLower = url.toLowerCase();
    
    switch (platform.toLowerCase()) {
      case 'instagram':
        return urlLower.includes('instagram.com');
      case 'tiktok':
        return urlLower.includes('tiktok.com') || urlLower.includes('vm.tiktok.com');
      case 'youtube':
        return urlLower.includes('youtube.com') || urlLower.includes('youtu.be');
      case 'twitter':
        return urlLower.includes('twitter.com') || urlLower.includes('x.com');
      case 'facebook':
        return urlLower.includes('facebook.com') || urlLower.includes('fb.com');
      default:
        return true;
    }
  };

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

    // Validate platform URL
    if (task && !validatePlatformUrl(formData.proofUrl, task.platform)) {
      toast({
        title: "Invalid Platform",
        description: `Please provide a valid ${task.platform} link. The URL must be from ${task.platform}.`,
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
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-black/20"></div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-[720px] mx-auto px-6 py-10">
          <div className="rounded-2xl border border-black/10 bg-white shadow-md p-8 transition-all hover:-translate-y-0.5 hover:shadow-xl text-center" role="status" aria-live="polite">
            <div className="w-16 h-16 mx-auto mb-6 bg-black/5 rounded-full flex items-center justify-center">
              <Clock className="w-8 h-8 text-black/60" aria-hidden="true" />
            </div>
            
            <h1 className="text-2xl font-bold text-black mb-4">Submission Under Review</h1>
            <p className="text-sm text-black/60 mb-8">
              Your task submission has been received and is being reviewed by our team.
            </p>
            
            <div className="rounded-xl border border-black/10 bg-black/5 p-4 text-sm mb-8">
              <p className="text-black">
                <span className="font-semibold">What happens next?</span> Our admin team will review your submission within 24–48 hours. You'll receive a notification once your task is approved and your reward is ready!
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/profile')}
                className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white font-semibold px-6 py-3 rounded-full hover:-translate-y-0.5 transition-transform focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:outline-none"
              >
                View My Submissions
              </button>
              <button
                onClick={() => navigate('/businesses')}
                className="rounded-lg border border-black/10 px-4 py-2 hover:shadow-sm transition-shadow text-black focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:outline-none"
              >
                Browse More Tasks
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[900px] mx-auto px-6 py-10">
        {/* Header */}
        <div className="text-center mb-8">
          <button
            onClick={() => navigate('/businesses')}
            className="inline-flex items-center mb-4 text-black/60 hover:text-black transition-colors focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:outline-none rounded-lg p-2"
          >
            <ArrowLeft className="w-5 h-5 mr-2" aria-hidden="true" />
            Back
          </button>
          <h1 className="text-2xl font-bold text-black mb-2">Submit Task</h1>
          <p className="text-sm text-black/60">Provide your post link and any notes. We'll review it shortly.</p>
        </div>

        {/* Business + Task Summary Card */}
        <div className="rounded-2xl border border-black/10 bg-white shadow-md p-8 transition-all hover:-translate-y-0.5 hover:shadow-xl mb-6">
          {/* Business Info */}
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-12 h-12 bg-black/5 rounded-lg flex items-center justify-center">
              {business?.logo_url ? (
                <img 
                  src={business.logo_url} 
                  alt={`${business.business_name} logo`}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <div className="w-8 h-8 bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 rounded text-white flex items-center justify-center text-sm font-bold">
                  {business?.business_name?.charAt(0)}
                </div>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-black">{business?.business_name}</h2>
              <p className="text-sm text-black/60">{business?.location}</p>
            </div>
          </div>
          
          {/* Task Title */}
          <h3 className="text-xl font-bold text-black mb-4">{task?.title}</h3>
          
          {/* Platform and Category Tags */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="rounded-full bg-black/5 text-xs px-2.5 py-1 text-black capitalize">
              {task?.platform}
            </span>
            <span className="rounded-full bg-black/5 text-xs px-2.5 py-1 text-black">
              {task?.reward_description}
            </span>
            {task?.is_repeatable && (
              <span className="rounded-full bg-black/5 text-xs px-2.5 py-1 text-black">
                ✓ Repeatable
              </span>
            )}
          </div>
          
          {/* 3-column meta */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <p className="text-sm font-semibold text-black">Platform:</p>
              <p className="text-sm text-black/60 capitalize">{task?.platform}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-black">Reward:</p>
              <p className="text-sm text-black/60">{task?.reward_description}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-black">Max Participants:</p>
              <p className="text-sm text-black/60">{task?.quantity}</p>
            </div>
          </div>
          
          {/* Task Description */}
          <div>
            <p className="text-sm font-semibold text-black mb-2">Task Description</p>
            <p className="text-sm text-black/60 leading-relaxed">{task?.description}</p>
          </div>
        </div>

        {/* Submission Form Card */}
        <div className="rounded-2xl border border-black/10 bg-white shadow-md p-8 transition-all hover:-translate-y-0.5 hover:shadow-xl">
          <h2 className="text-2xl font-bold text-black mb-2">Submit Your Work</h2>
          <p className="text-sm text-black/60 mb-6">Provide proof of your completed task and any additional notes.</p>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="proof-url" className="text-sm font-semibold text-black">
                {task?.platform ? `${task.platform.charAt(0).toUpperCase() + task.platform.slice(1)} Post Link` : 'Social Media Post Link'} <span className="text-red-500">*</span>
              </label>
              <input
                id="proof-url"
                type="url"
                placeholder={
                  task?.platform === 'instagram' ? 'https://instagram.com/p/your-post-id' :
                  task?.platform === 'tiktok' ? 'https://tiktok.com/@username/video/...' :
                  task?.platform === 'youtube' ? 'https://youtube.com/watch?v=...' :
                  task?.platform === 'twitter' ? 'https://twitter.com/username/status/...' :
                  task?.platform === 'facebook' ? 'https://facebook.com/...' :
                  'https://...'
                }
                value={formData.proofUrl}
                onChange={(e) => setFormData({...formData, proofUrl: e.target.value})}
                className="rounded-lg border border-black/10 px-3 py-2 w-full focus:ring-2 focus:ring-black/20 outline-none text-black"
                required
                aria-describedby="proof-url-help"
              />
              <p id="proof-url-help" className="text-xs text-black/60">
                {task?.platform ? `Make sure to provide a link from ${task.platform}` : 'Provide the direct link to your social media post'}
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="message" className="text-sm font-semibold text-black">
                Additional Message (Optional)
              </label>
              <textarea
                id="message"
                placeholder="Any additional notes about your submission..."
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                className="rounded-lg border border-black/10 px-3 py-2 w-full focus:ring-2 focus:ring-black/20 outline-none text-black min-h-[80px]"
                rows={3}
              />
            </div>

            <div className="rounded-xl border border-black/10 bg-black/5 p-4 text-sm">
              <p className="text-black">
                <span className="font-semibold">Important:</span> Make sure your post includes all required hashtags and mentions specified in the task description. Tag @viraalist on Instagram and TikTok. Our team reviews submissions within 24–48 hours.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                onClick={() => navigate('/businesses')}
                className="rounded-lg border border-black/10 px-4 py-2 hover:shadow-sm transition-shadow text-black focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:outline-none"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !formData.proofUrl.trim()}
                className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white font-semibold px-6 py-3 rounded-full hover:-translate-y-0.5 transition-transform disabled:opacity-50 disabled:transform-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:outline-none"
              >
                {submitting ? 'Submitting...' : 'Submit Task'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskSubmission;
