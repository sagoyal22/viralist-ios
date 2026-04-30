import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, Pause, Maximize } from 'lucide-react';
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
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-4">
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

          <div className="rounded-3xl border border-border bg-card shadow-lg p-5 sm:p-7">
            <ul className="divide-y divide-border">
              {[
                {
                  title: 'Come up with a campaign idea & create it',
                  desc: 'Define what you want influencers to post about your business.',
                },
                {
                  title: 'Pick a reward to give out to customers',
                  desc: 'Offer a discount, freebie, or exclusive perk that excites creators.',
                },
                {
                  title: 'Display your QR code out in the open',
                  desc: 'Put it on tables, counters, or windows so customers can scan and join.',
                },
                {
                  title: 'Redeem rewards as customers come in',
                  desc: 'Use the staff redemption screen to verify and redeem voucher codes.',
                },
                {
                  title: 'View growth & all customer content from analytics',
                  desc: 'Track campaign performance and browse every UGC submission in one place.',
                },
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="flex-shrink-0 mt-0.5 w-7 h-7 rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400 text-white text-xs font-bold flex items-center justify-center shadow-sm">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground leading-snug">{step.title}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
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
