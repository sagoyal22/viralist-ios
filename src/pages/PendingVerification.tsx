
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import { VerificationHeader } from '@/components/verification/VerificationHeader';
import { VerificationStatusCard } from '@/components/verification/VerificationStatusCard';

const PendingVerification = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [influencer, setInfluencer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInfluencer = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from('influencers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (data) {
        setInfluencer(data);
        
        // If already verified, redirect to businesses
        if (data.verification_status === 'approved') {
          navigate('/businesses');
        }
      }
      setLoading(false);
    };

    fetchInfluencer();
  }, [user, navigate]);

  const checkVerificationStatus = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('influencers')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (data) {
      setInfluencer(data);
      
      if (data.verification_status === 'approved') {
        toast({
          title: "Verification Approved!",
          description: "Your account has been verified. Welcome to Viralist!",
        });
        navigate('/businesses');
      } else {
        toast({
          title: "Status Updated",
          description: "Your verification is still pending. We'll notify you once approved.",
        });
      }
    }
  };

  const handleBrowseBusinesses = () => {
    navigate('/businesses');
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <VerificationHeader />
        <VerificationStatusCard
          influencer={influencer}
          onCheckStatus={checkVerificationStatus}
          onBrowseBusinesses={handleBrowseBusinesses}
        />
      </div>
    </div>
  );
};

export default PendingVerification;
