import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { captureReferralCode, trackReferralClick } from '@/lib/referral';

/** Pretty referral entry point: /join/name-CODE */
const Join = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const run = async () => {
      if (slug) {
        captureReferralCode(slug);
        await trackReferralClick();
      }
      navigate('/', { replace: true });
    };
    run();
  }, [slug, navigate]);

  return null;
};

export default Join;
