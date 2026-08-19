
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

// Progress step indicator
const StepIndicator = ({ current }: { current: 1 | 2 | 3 }) => {
  const steps = [
    { label: 'Task Details', n: 1 },
    { label: 'Requirements', n: 2 },
    { label: 'Submit', n: 3 },
  ];
  return (
    <div className="flex items-center gap-2 mb-8">
      {steps.map((s, i) => (
        <div key={s.n} className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <div
              className={`w-2 h-2 rounded-full transition-colors ${
                s.n <= current ? 'bg-purple-500' : 'bg-border'
              }`}
            />
            <span className={`text-[11px] font-medium ${s.n <= current ? 'text-foreground' : 'text-muted-foreground'}`}>
              {s.label}
            </span>
          </div>
          {i < steps.length - 1 && <div className="w-6 h-px bg-border" />}
        </div>
      ))}
    </div>
  );
};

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
  const [formData, setFormData] = useState({ proofUrl: '', message: '' });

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
  <div className="w-full max-w-[340px] mx-auto px-4 pt-16 pb-6 text-center flex flex-col items-center">
    
          {/* Clock */}
          <div className="w-9 h-9 mx-auto mb-3 bg-muted rounded-full flex items-center justify-center">
          <Clock className="w-[18px] h-[18px] text-muted-foreground" />
          </div>
  
          {/* Title */}
          <h1 className="text-[18px] leading-tight font-bold text-foreground mb-2">
            Submission Under Review
          </h1>
  
          {/* Description */}
          <p className="text-[12px] leading-[18px] text-muted-foreground mb-4 px-1 break-words">
            Our team will review your submission within 24–48 hours and notify you once approved.
          </p>
  
          {/* What's next */}
          <div className="w-full  max-w-[320px] rounded-lg border border-border bg-muted/40 px-3 py-3 text-[12px] leading-[18px] text-foreground mb-4 break-words">
            <span className="font-semibold">What's next?</span>{' '}
            Once approved, your reward will be ready to collect at the business.
          </div>
  
          {/* Buttons */}
          <div className="w-full max-w-[320px] flex flex-col gap-2">
            <button
              onClick={() => navigate('/profile')}
              className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white text-[13px] font-semibold px-4 py-2.5 rounded-full transition-transform hover:-translate-y-0.5"
            >
              View My Submissions
            </button>
  
            <button
              onClick={() => navigate('/businesses')}
              className="w-full rounded-full border border-border px-4 py-2.5 text-[13px] text-foreground hover:bg-muted transition-colors"
            >
              Browse More Tasks
            </button>
          </div>
  
        </div>
      </div>
    );
  }

  const inspirationLinks = (task?.inspiration_links || []).filter((l: string) => l.trim());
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
        <StepIndicator current={1} />

        {/* ── Hero: Task Brief ── */}
        <div className="rounded-[20px] bg-[#F9FAFB] border border-border p-5 mb-2">

          {/* Task idea */}
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">Task idea</p>
          <h2 className="text-[17px] font-bold text-[#111827] leading-snug mb-4">{task?.title}</h2>

          {/* Reward */}
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">Reward</p>
          <p className="text-[18px] font-semibold text-[#111827] leading-tight mb-4">{task?.reward_description}</p>

          {/* Chips */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            <span className="rounded-full border border-border bg-white text-[11px] px-2 py-0.5 text-muted-foreground font-medium capitalize">{platformLabel}</span>
            {contentFormats.map((fmt: string) => (
              <span key={fmt} className="inline-flex items-center gap-1 rounded-full border border-border bg-white text-[11px] px-2 py-0.5 text-muted-foreground font-medium">
                {fmt === 'Stories' ? <Clapperboard className="w-3 h-3" /> : fmt === 'Reels' ? <Music2 className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                {fmt}
              </span>
            ))}
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-white text-[11px] px-2 py-0.5 text-muted-foreground font-medium">
              <Users className="w-3 h-3" />{task?.quantity} spot{task?.quantity !== 1 ? 's' : ''} left
            </span>
            {task?.is_repeatable && (
              <span className="rounded-full border border-border bg-white text-[11px] px-2 py-0.5 text-muted-foreground font-medium">✓ Repeatable</span>
            )}
          </div>

          {/* Description */}
          {task?.description && (
            <p className="text-sm text-muted-foreground leading-relaxed">{linkifyText(task.description)}</p>
          )}
        </div>

        {/* ── Creator Examples ── */}
        {inspirationLinks.length > 0 && (
          <>
            <SectionDivider />
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">Creator Examples</p>
            <div className="flex flex-wrap gap-2">
              {inspirationLinks.map((link: string, i: number) => (
                <a
                  key={i}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors group"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                  Example {i + 1}
                </a>
              ))}
            </div>
          </>
        )}

        {/* ── Verification Requirements ── */}
        <SectionDivider />
        <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">Verification Requirements</p>
        <div className="rounded-xl bg-muted/40 border border-border p-4 space-y-2.5">
          {[
            <>Tag <span className="font-semibold">@viralist.live</span> in your post</>,
            <>Follow us and let us follow you back if you are private <span className="font-semibold">@viralist.live</span></>,
            <>Keep your post live for at least <span className="font-semibold">24 hours</span></>,
            <>Reviews take <span className="font-semibold">24–48 hours</span></>,
          ].map((text, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <span className="text-green-500 font-bold text-sm leading-snug shrink-0">✓</span>
              <p className="text-sm text-foreground leading-snug">{text}</p>
            </div>
          ))}
        </div>

        {/* ── Submit Post ── */}
        <SectionDivider />
        <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">Submit Post</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="proof-url" className="text-sm font-semibold text-foreground">
              Post Link <span className="text-red-500">*</span>
            </label>
            <input
              id="proof-url"
              type="url"
              placeholder={`https://${task?.platform === 'tiktok' ? 'tiktok.com/@you/video/...' : 'instagram.com/p/your-post-id'}`}
              value={formData.proofUrl}
              onChange={(e) => setFormData({ ...formData, proofUrl: e.target.value })}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition"
              required
            />
            <p className="text-xs text-muted-foreground">Paste the direct link to your Instagram or TikTok post.</p>
          </div>

          {/* Desktop buttons */}
          <div className="hidden sm:flex gap-3 pt-1">
            <button type="button" onClick={() => navigate(-1)} disabled={submitting} className="rounded-full border border-border px-5 py-2.5 text-sm text-foreground hover:bg-muted transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={submitting || !formData.proofUrl.trim()} className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white font-semibold px-7 py-2.5 rounded-full transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none text-sm">
              {submitting ? 'Submitting…' : 'Submit Task'}
            </button>
          </div>
        </form>
      </div>

      {/* Mobile sticky bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border px-5 pb-6 pt-3 flex flex-col items-center gap-2 sm:hidden z-50">
        <button type="button" onClick={() => navigate(-1)} disabled={submitting} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
          Cancel
        </button>
        <button
          onClick={() => handleSubmit()}
          disabled={submitting || !formData.proofUrl.trim()}
          className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white font-semibold py-3.5 rounded-full transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none text-sm"
        >
          {submitting ? 'Submitting…' : 'Submit Task'}
        </button>
      </div>
    </div>
  );
};

export default TaskSubmission;
