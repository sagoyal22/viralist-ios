
import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import InfluencerSignupForm from '@/components/InfluencerSignupForm';

const InfluencerSignup = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  if (!user) return null;

  return <InfluencerSignupForm />;
};

export default InfluencerSignup;
