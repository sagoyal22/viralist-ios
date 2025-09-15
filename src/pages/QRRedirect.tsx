import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const QRRedirect = () => {
  const { token } = useParams();
  const [redirecting, setRedirecting] = useState(true);

  useEffect(() => {
    if (!token) {
      window.location.replace('https://viralist.live/404');
      return;
    }

    // Navigate directly to the Edge Function for tracking + redirect
    // This ensures the scan is tracked server-side and then redirects to the QR Landing URL
    const functionUrl = `https://uugudxpmmyqjyarxhtds.supabase.co/functions/v1/qr-redirect/${token}`;
    window.location.replace(functionUrl);
  }, [token]);

  if (redirecting) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black/20 mx-auto mb-4"></div>
          <p className="text-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  return null;
};

export default QRRedirect;