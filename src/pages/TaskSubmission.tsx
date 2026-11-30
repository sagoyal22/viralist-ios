
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft, Clock, Users, ExternalLink, Clapperboard, FileText, Music2, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { linkifyText } from '@/utils/linkifyText';
import { track, startTiming, endTiming } from '@/lib/analytics';

const SectionDivider = () => (
  <div className="h-px bg-border my-8" aria-hidden="true" />
);

// Guided task progress
const StepIndicator = ({ current }: { current: number }) => {
  const steps = ['Your Task', 'Examples', 'Create', 'Check', 'Submit'];

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-purple-600">
          {steps[current - 1]}
        </span>

        <span className="text-xs text-muted-foreground">
          {current} of {steps.length}
        </span>
      </div>

      <div className="flex gap-1.5">
        {steps.map((_, index) => (
          <div
            key={index}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              index < current
                ? 'bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400'
                : 'bg-gray-200'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const TaskSubmission = () => {
  const { taskId } = useParams();
  const [currentStep, setCurrentStep] = useState(1);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [task, setTask] = useState<any>(null);
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ proofUrl: '', message: '' });


  const [socialPreviews, setSocialPreviews] = useState<
  Record<string, {
    thumbnail: string | null;
    title: string | null;
    authorName?: string | null;
  }>
>({});

  useEffect(() => {
    const fetchData = async () => {
      if (!taskId || !user) return;
      try {
        const { error: influencerError } = await supabase
          .from('influencers')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (influencerError) { navigate('/influencer-signup'); return; }

        const { data: taskData, error: taskError } = await supabase
          .from('tasks')
          .select('*, businesses (*)')
          .eq('id', taskId)
          .eq('status', 'live')
          .single();

        if (taskError) {
          toast({ title: "Error", description: "Task not found or no longer available", variant: "destructive" });
          navigate('/businesses');
          return;
        }

        setTask(taskData);
        setBusiness(taskData.businesses);
        track('task_viewed', {
          task_id: taskData.id,
          business_id: taskData.businesses?.id,
          business_name: taskData.businesses?.business_name,
        });
        // Start funnel timer per task: task_viewed → post_submitted
        startTiming(`task_funnel:${taskData.id}`, true);
      } catch {
        toast({ title: "Error", description: "Failed to load task details", variant: "destructive" });
        navigate('/businesses');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [taskId, user, navigate, toast]);


  useEffect(() => {
    if (!task?.inspiration_links?.length) return;
  
    const fetchPreviews = async () => {
      const links = task.inspiration_links.filter(
        (link: string) => link?.trim()
      );
  
      const results = await Promise.all(
        links.map(async (link: string) => {
          try {
            const { data, error } = await supabase.functions.invoke(
              'social-preview',
              {
                body: { url: link },
              }
            );
  
            if (error) {
              console.error('Preview error:', link, error);
              return [link, null] as const;
            }
  
            return [link, data] as const;
          } catch (error) {
            console.error('Preview fetch failed:', link, error);
            return [link, null] as const;
          }
        })
      );
  
      const previews: Record<string, any> = {};
  
      results.forEach(([link, data]) => {
        if (data) {
          previews[link] = data;
        }
      });
  
      setSocialPreviews(previews);
    };
  
    fetchPreviews();
  }, [task?.inspiration_links]);

  

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!formData.proofUrl.trim()) {
      toast({ title: "Proof Required", description: "Please provide a link to your social media post", variant: "destructive" });
      return;
    }
    if (!user) {
      toast({ title: "Authentication Required", description: "Please log in to submit tasks", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const submissionData = {
        task_id: taskId!,
        influencer_id: user.id,
        proof_url: formData.proofUrl.trim(),
        tips_comments: formData.message.trim() || null,
        status: 'pending' as const,
        submitted_at: new Date().toISOString()
      };
      const { data, error } = await supabase.from('task_submissions').insert(submissionData).select().single();
      if (error) throw error;
      track('post_submitted', {
        task_id: taskId,
        submission_id: data?.id,
        business_id: business?.id,
        business_name: business?.business_name,
        platform: task?.platform,
        proof_url: formData.proofUrl.trim(),
      });
      // End task funnel timer (task_viewed → post_submitted)
      endTiming(`task_funnel:${taskId}`, 'time_task_viewed_to_post_submitted', {
        task_id: taskId,
        business_id: business?.id,
        submission_id: data?.id,
      }, task?.created_at);
      // Start submission funnel timer (post_submitted → reward_viewed)
      if (data?.id) startTiming(`submission_funnel:${data.id}`, true);
      if (task && data) {
        try {
          await supabase.from('post_monitoring').insert({
            submission_id: data.id,
            post_url: formData.proofUrl.trim(),
            platform: task.platform,
            status: 'healthy' as const,
            expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
          });
        } catch {}
      }
      // Notify admin (viralist.llc@gmail.com) of new pending submission
      try {
        const { data: inf } = await supabase
          .from('influencers')
          .select('full_name, email, instagram_handle, follower_count')
          .eq('user_id', user.id)
          .maybeSingle();
        supabase.functions.invoke('send-task-submission-notification', {
          body: {
            submission_data: {
              submission_id: data?.id,
              task_title: task?.title || 'Task',
              task_description: task?.description || '',
              reward: task?.reward || 0,
              proof_url: formData.proofUrl.trim(),
              status: 'pending',
              submitted_at: new Date().toISOString(),
              influencer_name: inf?.full_name || 'Unknown',
              influencer_email: inf?.email || '',
              instagram_handle: inf?.instagram_handle || '',
              follower_count: inf?.follower_count || 0,
              business_name: business?.business_name || '',
            },
          },
        }).catch((e) => console.log('Admin notification error:', e));
      } catch (e) { console.log('Admin notification skipped:', e); }


      setSubmitted(true);
    } catch (error: any) {
      track('post_submission_failed', {
        task_id: taskId,
        business_id: business?.id,
        platform: task?.platform,
        error_message: error?.message || 'unknown',
        error_code: error?.code || null,
      });
      toast({ title: "Submission Failed", description: error.message || "Failed to submit task. Please try again.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-border border-t-foreground/40" />
      </div>
    );
  }
 
  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <div className="w-full max-w-[430px] mx-auto px-6 pt-20 pb-8 text-center flex flex-col items-center">
  
          {/* Clock */}
          <div className="w-14 h-14 mx-auto mb-5 bg-muted rounded-full flex items-center justify-center">
            <Clock className="w-7 h-7 text-muted-foreground" />
          </div>
  
          {/* Title */}
          <h1 className="text-[27px] leading-[34px] font-bold text-foreground mb-4">
            Submission Under Review
          </h1>
  
          {/* Description */}
          <p className="text-[17px] leading-[26px] text-muted-foreground mb-7 px-1">
            Our team will review your submission within 24–48 hours and notify
            you once approved.
          </p>
  
          {/* What's next */}
          <div className="w-full rounded-2xl border border-border bg-muted/40 px-5 py-5 text-[17px] leading-[26px] text-foreground mb-7">
            <span className="font-bold">What's next?</span>{' '}
            Once approved, your reward will be ready to collect at the business.
          </div>
  
          {/* Buttons */}
          <div className="w-full flex flex-col gap-3">
            <button
              onClick={() => navigate('/profile')}
              className="w-full h-14 bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white text-[17px] font-semibold rounded-full transition-transform hover:-translate-y-0.5"
            >
              View My Submissions
            </button>
  
            <button
              onClick={() => navigate('/businesses')}
              className="w-full h-14 rounded-full border border-border text-[17px] font-medium text-foreground hover:bg-muted transition-colors"
            >
              Browse More Tasks
            </button>
          </div>
  
        </div>
      </div>
    );
  }

  const inspirationLinks = (task?.inspiration_links || []).filter((l: string) => l.trim());
  const inspirationImages = task?.inspiration_images || [];
  const contentFormats = task?.content_formats || [];
  const platformLabel = task?.platform ? task.platform.charAt(0).toUpperCase() + task.platform.slice(1) : '';

  return (
    <div className="min-h-screen bg-background">
      {/* Gradient header */}
      <div className="bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 px-5 pt-12 pb-8 rounded-b-3xl shadow-lg shadow-purple-500/15">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <h1 className="text-2xl font-bold text-white mb-1">Submit Task</h1>
        <p className="text-sm text-white/70">Complete the steps below to earn your reward.</p>
      </div>

      {/* Content */}
      <div className="max-w-[720px] mx-auto px-5 pt-8 pb-[130px] sm:pb-12">

        {/* Business identity */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-white shadow-sm border border-border overflow-hidden shrink-0 flex items-center justify-center">
            {business?.logo_url ? (
              <img src={business.logo_url} alt={business.business_name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                {business?.business_name?.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <p className="font-semibold text-foreground text-[14px] leading-tight">{business?.business_name}</p>
            {business?.location && (
              <p className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                <MapPin className="w-3 h-3" />{business.location}
              </p>
            )}
          </div>
        </div>

        {/* Progress indicator */}
        <StepIndicator current={currentStep} />

        {/* ── STEP 1: YOUR TASK ── */}
{currentStep === 1 && (
  <div className="space-y-5">

    {/* Task title */}
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-purple-500 mb-2">
        Your Task
      </p>

      <h2 className="text-[24px] font-bold text-[#111827] leading-tight">
        {task?.title}
      </h2>
    </div>

    {/* Platform + Content Type */}
    <div className="grid grid-cols-2 gap-3">

      {/* Platform */}
      <div className="rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-4 text-white shadow-sm">
        <p className="text-[10px] uppercase tracking-wider text-white/70 mb-2">
          Platform
        </p>

        <p className="text-[17px] font-semibold capitalize">
          {platformLabel || 'Instagram'}
        </p>
      </div>

      {/* Content Type */}
      <div className="rounded-2xl bg-[#111827] p-4 text-white shadow-sm">
        <p className="text-[10px] uppercase tracking-wider text-white/60 mb-2">
          Content Type
        </p>

        <div className="flex items-center gap-2">
          {contentFormats[0] === 'Stories' ? (
            <Clapperboard className="w-5 h-5" />
          ) : contentFormats[0] === 'Reels' ? (
            <Music2 className="w-5 h-5" />
          ) : (
            <FileText className="w-5 h-5" />
          )}

          <p className="text-[17px] font-semibold">
            {contentFormats[0] || 'Post'}
          </p>
        </div>
      </div>

    </div>

    {/* Reward */}
    <div className="rounded-2xl bg-purple-50 border border-purple-100 p-5">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-purple-500 mb-2">
        Your Reward
      </p>

      <p className="text-[20px] font-bold text-[#111827] leading-tight">
        {task?.reward_description}
      </p>
    </div>

    {/* Spots */}
    <div className="flex items-center justify-between rounded-xl bg-orange-50 border border-orange-100 px-4 py-3">
      <div className="flex items-center gap-2">
        <Users className="w-4 h-4 text-orange-600" />

        <span className="text-sm font-medium text-orange-700">
          {task?.quantity} spot{task?.quantity !== 1 ? 's' : ''} left
        </span>
      </div>

      {task?.is_repeatable && (
        <span className="text-xs font-semibold text-orange-600">
          Repeatable
        </span>
      )}
    </div>

    {/* Continue */}
    <button
      type="button"
      onClick={() => setCurrentStep(2)}
      className="w-full h-14 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold text-[15px] shadow-sm"
    >
      See examples →
    </button>

  </div>
)}

{/* ── STEP 2: CREATE ── */}
{currentStep === 3 && (
  <div className="space-y-6">

    {/* Heading */}
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-purple-500 mb-2">
        How to create it
      </p>

      <h2 className="text-[26px] font-bold text-[#111827] leading-tight">
        Here's what to make
      </h2>

      <p className="text-sm text-gray-500 mt-2">
        Follow this idea, but make it feel like you.
      </p>
    </div>

    {/* Main instruction card */}
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 p-6 text-white shadow-lg">

      <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10" />
      <div className="absolute -left-10 -bottom-10 w-40 h-40 rounded-full bg-white/10" />

      <div className="relative z-10">
        <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center mb-5">
          {contentFormats[0] === 'Stories' ? (
            <Clapperboard className="w-6 h-6" />
          ) : contentFormats[0] === 'Reels' ? (
            <Music2 className="w-6 h-6" />
          ) : (
            <FileText className="w-6 h-6" />
          )}
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/70 mb-2">
          Your {contentFormats[0] || 'Post'}
        </p>

        <div className="text-[19px] font-medium leading-relaxed">
          {linkifyText(task?.description || '')}
        </div>
      </div>
    </div>

    {/* Quick reminder */}
    <div className="rounded-2xl bg-gray-50 border border-gray-100 p-4">
      <p className="text-[11px] uppercase tracking-wider font-semibold text-gray-400 mb-2">
        Remember
      </p>

      <p className="text-sm text-gray-700 leading-relaxed">
        You don't have to copy the idea word-for-word. Keep the concept,
        but use your own personality and style.
      </p>
    </div>

    {/* Navigation */}
    <div className="flex gap-3 pt-2">
      <button
        type="button"
        onClick={() => setCurrentStep(2)}
        className="h-14 px-6 rounded-full border border-gray-200 bg-white text-gray-700 font-semibold"
      >
        Back
      </button>

      <button
        type="button"
        onClick={() => setCurrentStep(4)}
        className="flex-1 h-14 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold shadow-sm"
      >
        Before you post →
      </button>
    </div>

  </div>
)}

       {/* ── STEP 3: CREATOR EXAMPLES ── */}
 {currentStep === 2 && (
  <div className="space-y-6">

    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-purple-500 mb-2">
        Get inspired
      </p>

      <h2 className="text-[26px] font-bold text-[#111827] leading-tight">
        See how other creators did it
      </h2>

      <p className="text-sm text-gray-500 mt-2">
        Use these as inspiration — don't copy them exactly.
      </p>
    </div>

    {inspirationLinks.length > 0 ? (
      <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
        {inspirationLinks.map((link: string, i: number) => (
          <a
            key={i}
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="min-w-[72%] sm:min-w-[280px] snap-start"
          >
            <div className="relative aspect-[9/14] rounded-3xl overflow-hidden bg-gradient-to-br from-[#111827] to-[#2d2d35] shadow-md border border-black/5">
              
            <div className="relative aspect-[9/14] rounded-3xl overflow-hidden bg-[#111827] shadow-md border border-black/5">

  {socialPreviews[link]?.thumbnail ? (
    <>
      <img
        src={socialPreviews[link].thumbnail}
        alt={socialPreviews[link].title || `Creator example ${i + 1}`}
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* subtle dark gradient so text stays readable */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />

      {/* play/open button */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-14 h-14 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-white/20">
          <ExternalLink className="w-6 h-6 text-white" />
        </div>
      </div>

      {/* creator info */}
      <div className="absolute bottom-4 left-4 right-4">
        <p className="text-[11px] text-white/70 uppercase tracking-wider">
          Creator Example
        </p>

        <p className="text-sm font-semibold text-white mt-1 line-clamp-2">
          {socialPreviews[link].title || `Example ${i + 1}`}
        </p>

        {socialPreviews[link].authorName && (
          <p className="text-xs text-white/70 mt-1">
            {socialPreviews[link].authorName}
          </p>
        )}
      </div>
    </>
  ) : (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
      <div className="w-16 h-16 rounded-full bg-white/15 backdrop-blur flex items-center justify-center mb-4">
        <ExternalLink className="w-7 h-7" />
      </div>

      <p className="font-semibold text-lg">
        Example {i + 1}
      </p>

      <p className="text-sm text-white/60 mt-1">
        Tap to watch
      </p>
    </div>
  )}

</div>

              <div className="absolute bottom-4 left-4 right-4">
                <div className="rounded-2xl bg-white/10 backdrop-blur-md px-4 py-3 text-white border border-white/10">
                  <p className="text-xs text-white/60 uppercase tracking-wider">
                    Creator Example
                  </p>
                  <p className="text-sm font-semibold mt-1">
                    Watch on {platformLabel || 'social media'}
                  </p>
                </div>
              </div>
            </div>
          </a>
        ))}
      </div>
    ) : (
      <div className="rounded-3xl bg-gray-50 border border-gray-100 px-5 py-8 text-center">
        <p className="text-sm font-semibold text-gray-800">
          No creator examples yet
        </p>
        <p className="text-xs text-gray-500 mt-1">
          You can still follow the creative brief and make it your own.
        </p>
      </div>
    )}

    <div className="flex gap-3 pt-2">
      <button
        type="button"
        onClick={() => setCurrentStep(1)}
        className="h-14 px-6 rounded-full border border-gray-200 bg-white text-gray-700 font-semibold"
      >
        Back
      </button>

      <button
        type="button"
        onClick={() => setCurrentStep(3)}
        className="flex-1 h-14 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold shadow-sm"
      >
        Here's what to make →
      </button>
    </div>

  </div>
)}

{/* ── STEP 4: BEFORE YOU POST ── */}
{currentStep === 4 && (
  <div className="space-y-6">

    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-purple-500 mb-2">
        Before you post
      </p>

      <h2 className="text-[26px] font-bold text-[#111827] leading-tight">
        Quick checklist
      </h2>

      <p className="text-sm text-gray-500 mt-2">
        Make sure these are done so your post can be verified.
      </p>
    </div>

    <div className="space-y-3">

      {/* Requirement 1 */}
      <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold shrink-0">
          1
        </div>

        <div>
          <p className="font-semibold text-[#111827]">
            Tag @viralist.live
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            Include us in your post.
          </p>
        </div>
      </div>

      {/* Requirement 2 */}
      <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="w-9 h-9 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold shrink-0">
          2
        </div>

        <div>
          <p className="font-semibold text-[#111827]">
            Follow @viralist.live
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            If you're private, let us follow you back.
          </p>
        </div>
      </div>

      {/* Requirement 3 */}
      <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold shrink-0">
          3
        </div>

        <div>
          <p className="font-semibold text-[#111827]">
            Keep it live for 24 hours
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            Don't delete the post after submitting.
          </p>
        </div>
      </div>

    </div>

    <div className="flex gap-3 pt-2">
      <button
        type="button"
        onClick={() => setCurrentStep(3)}
        className="h-14 px-6 rounded-full border border-gray-200 bg-white text-gray-700 font-semibold"
      >
        Back
      </button>

      <button
        type="button"
        onClick={() => setCurrentStep(5)}
        className="flex-1 h-14 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold shadow-sm"
      >
        I'm ready to post →
      </button>
    </div>

  </div>
)}

{/* ── STEP 5: SUBMIT ── */}
{currentStep === 5 && (
  <div className="space-y-6">

    {/* Heading */}
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-purple-500 mb-2">
        Final step
      </p>

      <h2 className="text-[26px] font-bold text-[#111827] leading-tight">
        Submit your post
      </h2>

      <p className="text-sm text-gray-500 mt-2">
        Already posted? Paste the link below and we'll verify it.
      </p>
    </div>

    {/* Post link */}
    <div className="rounded-3xl bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 border border-purple-100 p-5">

      <label
        htmlFor="proof-url"
        className="block text-sm font-semibold text-[#111827] mb-3"
      >
        Your post link
      </label>

      <input
        id="proof-url"
        type="url"
        placeholder={
          task?.platform === 'tiktok'
            ? 'Paste your TikTok link'
            : 'Paste your Instagram link'
        }
        value={formData.proofUrl}
        onChange={(e) =>
          setFormData({ ...formData, proofUrl: e.target.value })
        }
        className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-4 text-base text-[#111827] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
        required
      />

      <p className="text-xs text-gray-500 mt-3">
        Paste the direct link to the post you created for this task.
      </p>

    </div>

    {/* Reminder */}
    <div className="flex items-start gap-3 rounded-2xl bg-gray-50 p-4">
      <div className="w-7 h-7 rounded-full bg-green-100 text-green-600 flex items-center justify-center font-bold shrink-0">
        ✓
      </div>

      <p className="text-sm text-gray-600 leading-relaxed">
        Make sure your post is live and follows the checklist from the previous step.
      </p>
    </div>

    {/* Navigation */}
    <div className="flex gap-3 pt-2">

      <button
        type="button"
        onClick={() => setCurrentStep(4)}
        className="h-14 px-6 rounded-full border border-gray-200 bg-white text-gray-700 font-semibold"
      >
        Back
      </button>

      <button
        type="button"
        onClick={() => handleSubmit()}
        disabled={submitting || !formData.proofUrl.trim()}
        className="flex-1 h-14 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold shadow-sm disabled:opacity-40"
      >
        {submitting ? 'Submitting…' : 'Submit Task'}
      </button>

    </div>

  </div>
)}
       
      </div>      
    </div>
  );
};

export default TaskSubmission;
