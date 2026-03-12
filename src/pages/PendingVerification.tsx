import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const PendingVerification = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/businesses', { replace: true });
  }, [navigate]);

  return null;
};

export default PendingVerification;
