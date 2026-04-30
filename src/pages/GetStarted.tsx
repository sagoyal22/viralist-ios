import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import introVideo from '@/assets/get-started-intro.mp4';

const GetStarted = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [businessId, setBusinessId] = useState<string | null>(null);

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

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Gradient header bar — matches Create New Campaign */}
      <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400">
        <div className="max-w-2xl mx-auto px-6 py-5 flex items-center gap-4">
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

      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="rounded-2xl overflow-hidden shadow-xl border border-border bg-card">
          <video
            src={introVideo}
            autoPlay
            controls
            playsInline
            className="w-full h-auto block bg-black"
          />
        </div>

        <div className="mt-6 flex justify-center">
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
