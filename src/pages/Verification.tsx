import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Verification = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/businesses', { replace: true });
  }, [navigate]);

  return null;
};

export default Verification;
