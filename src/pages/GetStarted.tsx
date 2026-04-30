import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import introVideo from '@/assets/get-started-intro.mp4';

const GetStarted = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [businessId, setBusinessId] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);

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
          <h2 className="text-2xl sm:text-4xl font-bold text-foreground mb-2">
            Watch this quick tutorial
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Learn how to launch your first campaign in under 2 minutes.
          </p>
        </div>

        {/* Video card */}
        <div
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
            className="w-full h-auto block bg-black cursor-pointer"
          />

          {/* Play / Pause overlay button */}
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
            className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${
              isPlaying
                ? 'opacity-0 group-hover:opacity-100 bg-black/0 group-hover:bg-black/20'
                : 'opacity-100 bg-black/30'
            }`}
          >
            <span className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-2xl active:scale-95 transition-transform">
              {isPlaying ? (
                <Pause className="w-9 h-9 sm:w-10 sm:h-10 text-black" fill="currentColor" />
              ) : (
                <Play className="w-9 h-9 sm:w-10 sm:h-10 text-black ml-1" fill="currentColor" />
              )}
            </span>
          </button>
        </div>

        <div className="mt-8 flex justify-center">
          <Button
            onClick={() => businessId && navigate(`/business/${businessId}/dashboard`)}
            className="rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 hover:brightness-110 text-white font-semibold px-10 shadow-md active:scale-95 transition-all"
            size="lg"
          >
            Continue to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
};

export default GetStarted;
