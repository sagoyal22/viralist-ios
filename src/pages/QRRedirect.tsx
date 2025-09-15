import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const QRRedirect = () => {
  const { token } = useParams();
  const [redirecting, setRedirecting] = useState(true);

  useEffect(() => {
    const handleRedirect = async () => {
      if (!token) {
        window.location.href = 'https://viralist.live/404';
        return;
      }

      try {
        // Call our edge function to handle the QR redirect with tracking
        const response = await fetch(`https://uugudxpmmyqjyarxhtds.supabase.co/functions/v1/qr-redirect/${token}`, {
          method: 'GET',
          headers: {
            'User-Agent': navigator.userAgent,
          },
        });

        if (response.redirected) {
          // Follow the redirect
          window.location.href = response.url;
        } else if (response.status === 302) {
          // Handle manual redirect for older browsers
          const redirectUrl = response.headers.get('Location');
          if (redirectUrl) {
            window.location.href = redirectUrl;
          } else {
            // Fallback - redirect to general page
            window.location.href = 'https://viralist.live';
          }
        } else {
          // Error case - redirect to 404
          window.location.href = 'https://viralist.live/404';
        }
      } catch (error) {
        console.error('QR redirect error:', error);
        // Fallback redirect
        window.location.href = 'https://viralist.live';
      }
    };

    handleRedirect();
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