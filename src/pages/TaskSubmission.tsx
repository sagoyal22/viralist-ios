
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft, Clock, ChevronDown, ChevronUp, Users, ExternalLink, Clapperboard, FileText, Music2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { linkifyText } from '@/utils/linkifyText';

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
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [formData, setFormData] = useState({
    proofUrl: '',
    message: ''
  });

  useEffect(() => {
    const fetchTaskAndVerificationData = async () => {
      if (!taskId || !user) return;

      try {
        const { data: influencerData, error: influencerError } = await supabase
          .from('influencers')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (influencerError) {
          console.error('Error fetching influencer:', influencerError);
          navigate('/influencer-signup');
          return;
        }

        setInfluencer(influencerData);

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
          } else {
            console.log('Post monitoring created successfully');
          }
        } catch (monitoringError) {
          console.log('Error creating post monitoring:', monitoringError);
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
    <div className="min-h-screen bg-background">
      {/* Mobile gradient header */}
      <div className="sm:hidden bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 px-4 pt-12 pb-6 rounded-b-3xl shadow-lg shadow-purple-500/15">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-sm font-medium text-white/80 hover:text-white mb-3 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back
        </button>
        <h1 className="text-xl font-bricolage font-bold text-white mb-0.5">Submit Task</h1>
        <p className="text-sm text-white/70 font-bricolage">Provide your post link and any notes.</p>
      </div>

      {/* Desktop header */}
      <div className="hidden sm:block max-w-[720px] mx-auto px-6 pt-10">
        <div className="text-center mb-8">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center mb-2 text-muted-foreground hover:text-foreground transition-colors rounded-lg p-1.5"
          >
            <ArrowLeft className="w-5 h-5 mr-1.5" aria-hidden="true" />
            <span className="text-sm">Back</span>
          </button>
          <h1 className="text-2xl font-bold text-foreground mb-0.5">Submit Task</h1>
          <p className="text-sm text-muted-foreground">Provide your post link and any notes.</p>
        </div>
      </div>

      {/* Main scrollable content */}
      <div className="max-w-[720px] mx-auto px-3 sm:px-6 pt-4 sm:pt-0 pb-[140px] md:pb-10">

        {/* ── Task Details Card ── */}
        <div className="rounded-2xl border border-border bg-card shadow-sm p-4 sm:p-8 mb-3 sm:mb-6">

          {/* Always-visible summary row */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center shrink-0 bg-white shadow-sm">
              {business?.logo_url ? (
                <img 
                  src={business.logo_url} 
                  alt={`${business.business_name} logo`}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 rounded text-white flex items-center justify-center text-xs sm:text-sm font-bold">
                  {business?.business_name?.charAt(0)}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-sm sm:text-2xl font-bold text-foreground truncate">{business?.business_name}</h2>
              <p className="text-xs text-muted-foreground truncate md:hidden">{task?.title}</p>
              <p className="text-sm text-muted-foreground hidden md:block">{business?.location}</p>
            </div>
            {/* Mobile pills inline */}
            <div className="flex items-center gap-1.5 md:hidden shrink-0">
              <span className="rounded-full bg-black/5 text-[10px] px-2 py-0.5 text-black capitalize">{task?.platform}</span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-black/5 text-[10px] px-2 py-0.5 text-black">
                <Users className="w-2.5 h-2.5" />{task?.quantity}
              </span>
            </div>
          </div>

          {/* Mobile: reward pill + toggle */}
          <div className="flex items-center justify-between mt-2.5 md:hidden">
            <span className="rounded-full bg-gradient-to-r from-purple-500/10 to-orange-500/10 border border-purple-200 text-[11px] font-medium px-2.5 py-0.5 text-purple-700">
              🎁 {task?.reward_description}
            </span>
            <button
              onClick={() => setDetailsExpanded(!detailsExpanded)}
              className="inline-flex items-center text-xs text-black/50 hover:text-black/80 transition-colors"
            >
              {detailsExpanded ? 'Hide' : 'View Details'}
              {detailsExpanded ? <ChevronUp className="w-3.5 h-3.5 ml-0.5" /> : <ChevronDown className="w-3.5 h-3.5 ml-0.5" />}
            </button>
          </div>

          {/* Mobile: collapsible details */}
          <div className={`overflow-hidden transition-all duration-200 md:!max-h-none md:!opacity-100 md:!mt-6 ${detailsExpanded ? 'max-h-[600px] opacity-100 mt-3' : 'max-h-0 opacity-0 mt-0'}`}>
            {/* Desktop-only: full title */}
            <h3 className="text-xl font-bold text-black mb-4 hidden md:block">{task?.title}</h3>

            {/* Desktop-only tags */}
            <div className="hidden md:flex flex-wrap gap-2 mb-4">
              <span className="rounded-full bg-black/5 text-xs px-2.5 py-1 text-black capitalize">{task?.platform}</span>
              <span className="rounded-full bg-black/5 text-xs px-2.5 py-1 text-black">{task?.reward_description}</span>
              {task?.content_formats?.map((fmt: string) => (
                <span key={fmt} className="inline-flex items-center gap-1 rounded-full bg-black/5 text-xs px-2.5 py-1 text-black">
                  {fmt === 'Stories' ? <Clapperboard className="w-3 h-3" /> : fmt === 'Reels' ? <Music2 className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                  {fmt}
                </span>
              ))}
              {task?.is_repeatable && (
                <span className="rounded-full bg-black/5 text-xs px-2.5 py-1 text-black">✓ Repeatable</span>
              )}
            </div>

            {/* Desktop-only: 3-column meta */}
            <div className="hidden md:grid grid-cols-3 gap-4 mb-6">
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

            {/* Mobile: compact title + description */}
            <h3 className="text-sm font-bold text-black mb-1.5 md:hidden">{task?.title}</h3>

            {/* Content formats — mobile */}
            {task?.content_formats && task.content_formats.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2 md:hidden">
                {task.content_formats.map((fmt: string) => (
                  <span key={fmt} className="inline-flex items-center gap-1 rounded-full bg-black/5 text-[10px] px-2 py-0.5 text-black font-medium">
                    {fmt === 'Stories' ? <Clapperboard className="w-2.5 h-2.5" /> : fmt === 'Reels' ? <Music2 className="w-2.5 h-2.5" /> : <FileText className="w-2.5 h-2.5" />}
                    {fmt}
                  </span>
                ))}
              </div>
            )}

            {/* Task Description — shared, but tighter on mobile */}
            <div>
              <p className="text-xs md:text-sm font-semibold text-black mb-1 md:mb-2">Task Description</p>
              <p className="text-xs md:text-sm text-black/60 leading-snug md:leading-relaxed">{task?.description ? linkifyText(task.description) : null}</p>
            </div>

            {/* Inspiration Links — "View Example" buttons */}
            {task?.inspiration_links && task.inspiration_links.filter((l: string) => l.trim()).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {task.inspiration_links.filter((l: string) => l.trim()).map((link: string, i: number) => (
                  <a
                    key={i}
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-black hover:bg-gray-50 shadow-sm transition-colors"
                  >
                    <ExternalLink className="w-3 h-3 text-gray-500" />
                    View Example{task.inspiration_links.filter((l: string) => l.trim()).length > 1 ? ` ${i + 1}` : ''}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Submission Form Card ── */}
        <div className="rounded-2xl border border-border bg-card shadow-sm p-4 sm:p-8">
          <h2 className="text-sm sm:text-2xl font-bold text-foreground mb-0.5">Submit Your Work</h2>
          <p className="text-[11px] sm:text-sm text-muted-foreground mb-3 sm:mb-6">Provide proof of your completed task.</p>
          
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-5">
            <div className="space-y-1 sm:space-y-2">
              <label htmlFor="proof-url" className="text-xs sm:text-sm font-semibold text-foreground">
                Social Media Post Link *
              </label>
              <input
                id="proof-url"
                type="url"
                placeholder="https://instagram.com/p/your-post-id"
                value={formData.proofUrl}
                onChange={(e) => setFormData({...formData, proofUrl: e.target.value})}
                className="rounded-lg border border-border px-3 py-2 w-full focus:ring-2 focus:ring-purple-500/30 outline-none text-foreground text-sm bg-background"
                required
                aria-describedby="proof-url-help"
              />
              <p id="proof-url-help" className="text-[11px] sm:text-sm text-muted-foreground">
                Paste the direct link to your post, TikTok video, or other content
              </p>
              {!formData.proofUrl.trim() && (
                <p className="text-[11px] sm:text-sm text-red-600" aria-live="assertive">Required</p>
              )}
            </div>

            <div className="space-y-1 sm:space-y-2">
              <label htmlFor="message" className="text-xs sm:text-sm font-semibold text-foreground">
                Additional Message (Optional)
              </label>
              <textarea
                id="message"
                placeholder="Any additional notes about your submission..."
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                className="rounded-lg border border-border px-3 py-2 w-full focus:ring-2 focus:ring-purple-500/30 outline-none text-foreground min-h-[60px] sm:min-h-[80px] text-sm max-h-[100px] sm:max-h-none resize-y bg-background"
                rows={3}
              />
            </div>

            <div className="rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-200/50 p-3 text-[11px] sm:text-sm">
              <p className="text-foreground">
                <span className="font-semibold text-purple-700">Important:</span> Include all required hashtags and mentions. Tag @viralist.live on Instagram and TikTok. Reviews take 24–48 hours.
              </p>
            </div>

            {/* Desktop-only buttons (mobile uses sticky bar) */}
            <div className="hidden md:flex flex-row gap-4">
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

      {/* ── Mobile Sticky Bottom Bar ── */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border p-3 flex flex-col items-center gap-1.5 md:hidden z-50 safe-area-inset-bottom">
        <button
          type="button"
          onClick={() => navigate('/businesses')}
          className="text-xs text-black/50 hover:text-black/80 transition-colors"
          disabled={submitting}
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={submitting || !formData.proofUrl.trim()}
          className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white font-semibold px-6 py-3 rounded-full hover:-translate-y-0.5 transition-transform disabled:opacity-50 disabled:transform-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:outline-none text-sm"
        >
          {submitting ? 'Submitting...' : 'Submit Task'}
        </button>
      </div>
    </div>
  );
};

export default TaskSubmission;
