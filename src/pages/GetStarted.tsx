import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, Pause, Maximize, Check, Lightbulb, Gift, QrCode, Store, BarChart3, Mail, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import introVideo from '@/assets/get-started-intro.mp4';

const formatTime = (s: number) => {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

const NEXT_STEPS = [
  {
    label: 'Start & come up with a campaign idea',
    Icon: Lightbulb,
    info: 'Brainstorm a simple ask — a story tag, a Reel, or a photo featuring your business — then create the campaign in just a few taps.',
  },
  {
    label: 'Choose a reward customers will love',
    Icon: Gift,
    info: 'A free drink, discount, or exclusive perk gives customers a real reason to post. The better the reward, the more content you’ll get.',
  },
  {
    label: 'Display your QR code',
    Icon: QrCode,
    info: 'Place it on tables, counters, or windows. Customers scan, see your campaign, and join in seconds — no app needed.',
  },
  {
    label: 'Redeem rewards in-store',
    Icon: Store,
    info: 'When a customer posts, they get a voucher code. Your staff verifies and redeems it from the staff screen in one tap.',
  },
  {
    label: 'Track growth in analytics',
    Icon: BarChart3,
    info: 'See campaign performance, total reach, and every piece of customer content in one dashboard so you know what’s working.',
  },
];

const NextStepsChecklist = () => {
  const [checked, setChecked] = useState<boolean[]>(() => NEXT_STEPS.map(() => false));
  const [flipped, setFlipped] = useState<boolean[]>(() => NEXT_STEPS.map(() => false));
  const completed = checked.filter(Boolean).length;
  const progress = (completed / NEXT_STEPS.length) * 100;

  const toggleFlip = (i: number) => {
    setFlipped((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
    setChecked((prev) => (prev[i] ? prev : prev.map((v, idx) => (idx === i ? true : v))));
  };

  const toggleCheck = (i: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
  };

  return (
    <div className="rounded-3xl border border-border bg-card shadow-lg p-4 sm:p-6">
      {/* Progress bar */}
      <div className="flex items-center justify-between mb-4 px-1">
        <span className="text-xs font-medium text-muted-foreground">
          {completed} of {NEXT_STEPS.length} complete
        </span>
        <span className="text-xs font-bold text-foreground">{Math.round(progress)}%</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden mb-5">
        <div
          className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ul className="space-y-2.5">
        {NEXT_STEPS.map(({ label, Icon, info }, i) => {
          const isChecked = checked[i];
          const isFlipped = flipped[i];
          return (
            <li key={i} style={{ perspective: '1200px' }}>
              <div
                className="relative w-full transition-transform duration-500"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: isFlipped ? 'rotateX(180deg)' : 'rotateX(0deg)',
                }}
              >
                {/* FRONT */}
                <button
                  type="button"
                  onClick={() => toggleFlip(i)}
                  aria-label={`Show details for ${label}`}
                  className={`w-full flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-3 rounded-2xl border transition-colors active:scale-[0.98] text-left ${
                    isChecked
                      ? 'bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-orange-400/10 border-purple-300/60'
                      : 'bg-background border-border hover:border-purple-300/60 hover:bg-muted/40'
                  }`}
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <span
                    className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                      isChecked
                        ? 'bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400 text-white shadow-sm'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span
                    className={`flex-1 text-sm sm:text-base font-medium transition-colors ${
                      isChecked ? 'text-foreground line-through opacity-70' : 'text-foreground'
                    }`}
                  >
                    {label}
                  </span>
                  <span
                    role="checkbox"
                    aria-checked={isChecked}
                    onClick={(e) => toggleCheck(i, e)}
                    className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer hover:scale-110 ${
                      isChecked
                        ? 'bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400 border-transparent'
                        : 'border-muted-foreground/30 bg-transparent hover:border-purple-400'
                    }`}
                  >
                    {isChecked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                  </span>
                </button>

                {/* BACK */}
                <button
                  type="button"
                  onClick={() => toggleFlip(i)}
                  className="absolute inset-0 w-full flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-3 rounded-2xl border border-purple-300/60 bg-gradient-to-br from-pink-500/5 via-purple-500/5 to-orange-400/5 text-left"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateX(180deg)',
                  }}
                  aria-label={`Hide details for ${label}`}
                >
                  <span className="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400 text-white flex items-center justify-center shadow-sm">
                    <Icon className="w-4 h-4" />
                  </span>
                  <p className="flex-1 text-xs sm:text-sm text-muted-foreground leading-snug">
                    {info}
                  </p>
                  <span
                    role="checkbox"
                    aria-checked={isChecked}
                    onClick={(e) => toggleCheck(i, e)}
                    className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer hover:scale-110 ${
                      isChecked
                        ? 'bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400 border-transparent'
                        : 'border-muted-foreground/30 bg-transparent hover:border-purple-400'
                    }`}
                  >
                    {isChecked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                  </span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};



const GetStarted = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [businessId, setBusinessId] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const fetchBusiness = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('businesses')
        .select('id')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data?.id) setBusinessId(data.id);
    };
    fetchBusiness();
  }, [user]);

  const handleBack = () => {
    if (businessId) {
      navigate(`/business/${businessId}/dashboard`);
    } else {
      navigate('/businesses');
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const t = Number(e.target.value);
    v.currentTime = t;
    setCurrentTime(t);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      el.requestFullscreen?.();
    }
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Gradient header bar — matches Create New Campaign */}
      <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400">
      <div className="max-w-4xl mx-auto px-6 pt-[90px] pb-6 sm:pt-6 flex items-center gap-4">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full text-white hover:bg-white/20 active:scale-95 transition-transform"
            onClick={handleBack}
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-white">Get Started</h1>
            <p className="text-xs text-white/75">A quick intro to using Viralist</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        {/* Tutorial title above the video */}
        <div className="text-center mb-8 sm:mb-10">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400 text-white text-base sm:text-lg font-bold flex items-center justify-center shadow-md">
              1
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-foreground">
              Watch this quick tutorial
            </h2>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground">
            Learn how to launch your first campaign in under 2 minutes.
          </p>
        </div>

        {/* Video card */}
        <div
          ref={containerRef}
          className="relative rounded-3xl overflow-hidden border border-border bg-black group"
          style={{ boxShadow: '0 30px 80px -20px rgba(0,0,0,0.55), 0 10px 30px -10px rgba(0,0,0,0.4)' }}
        >
          <video
            ref={videoRef}
            src={introVideo}
            autoPlay
            playsInline
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onClick={togglePlay}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            className="w-full h-auto block bg-black cursor-pointer"
          />

          {/* Center play / pause overlay */}
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
            className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 pointer-events-none ${
              isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100 bg-black/30'
            }`}
          >
            <span className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-2xl pointer-events-auto active:scale-95 transition-transform">
              {isPlaying ? (
                <Pause className="w-9 h-9 sm:w-10 sm:h-10 text-black" fill="currentColor" />
              ) : (
                <Play className="w-9 h-9 sm:w-10 sm:h-10 text-black ml-1" fill="currentColor" />
              )}
            </span>
          </button>

          {/* Bottom control bar */}
          <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-5 py-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="text-white hover:opacity-80 active:scale-95 transition-transform"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5" fill="currentColor" />
                ) : (
                  <Play className="w-5 h-5" fill="currentColor" />
                )}
              </button>

              <span className="text-xs text-white/90 tabular-nums w-10 text-right">
                {formatTime(currentTime)}
              </span>

              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.01}
                value={currentTime}
                onChange={handleSeek}
                aria-label="Seek video"
                className="viralist-scrubber flex-1 h-1.5 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right,
                    #ec4899 0%, #a855f7 ${progress / 2}%, #fb923c ${progress}%,
                    rgba(255,255,255,0.25) ${progress}%, rgba(255,255,255,0.25) 100%)`,
                }}
              />

              <span className="text-xs text-white/90 tabular-nums w-10">
                {formatTime(duration)}
              </span>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen"
                className="text-white hover:opacity-80 active:scale-95 transition-transform"
              >
                <Maximize className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Step 2 — Next steps checklist */}
        <div className="mt-14 sm:mt-16">
          <div className="flex items-center justify-center gap-3 mb-6 sm:mb-8 text-center">
            <span className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400 text-white text-base sm:text-lg font-bold flex items-center justify-center shadow-md">
              2
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-foreground">
              Next steps
            </h2>
          </div>

          <NextStepsChecklist />
        </div>

        {/* Step 3 — Need help? */}
        <div className="mt-14 sm:mt-16">
          <div className="flex items-center justify-center gap-3 mb-6 sm:mb-8 text-center">
            <span className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400 text-white text-base sm:text-lg font-bold flex items-center justify-center shadow-md">
              3
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-foreground">
              Need help?
            </h2>
          </div>

          <div className="rounded-3xl border border-border bg-card shadow-lg p-5 sm:p-7">
            <p className="text-sm sm:text-base text-muted-foreground text-center mb-5">
              We're here whenever you get stuck. Reach out and we'll get back to you fast.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              <a
                href="mailto:viralist.llc@gmail.com"
                className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-border bg-background hover:border-purple-300/60 hover:bg-muted/40 transition-colors active:scale-[0.98]"
              >
                <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400 text-white flex items-center justify-center shadow-sm">
                  <Mail className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Email us</p>
                  <p className="text-sm font-semibold text-foreground truncate">viralist.llc@gmail.com</p>
                </div>
              </a>
              <a
                href="sms:+12242797270"
                className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-border bg-background hover:border-purple-300/60 hover:bg-muted/40 transition-colors active:scale-[0.98]"
              >
                <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400 text-white flex items-center justify-center shadow-sm">
                  <MessageSquare className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Text us</p>
                  <p className="text-sm font-semibold text-foreground">(224) 279-7270</p>
                </div>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <Button
            onClick={() => businessId && navigate(`/business/${businessId}/dashboard`)}
            className="rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 hover:brightness-110 text-white font-semibold px-10 shadow-md active:scale-95 transition-all"
            size="lg"
          >
            Continue to Dashboard
          </Button>
        </div>
      </div>

      {/* Scrubber thumb styling */}
      <style>{`
        .viralist-scrubber::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 9999px;
          background: #fff;
          border: 2px solid #a855f7;
          box-shadow: 0 2px 6px rgba(0,0,0,0.4);
          cursor: pointer;
        }
        .viralist-scrubber::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 9999px;
          background: #fff;
          border: 2px solid #a855f7;
          box-shadow: 0 2px 6px rgba(0,0,0,0.4);
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};

export default GetStarted;
