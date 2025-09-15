
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { QrCode, Download, Maximize2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { supabase } from '@/integrations/supabase/client';

interface QRCodeCardProps {
  businessId: string;
  businessName: string;
}

const QRCodeCard = ({ businessId, businessName }: QRCodeCardProps) => {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [highResQrCode, setHighResQrCode] = useState<string>('');
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  useEffect(() => {
    const generateQRCode = async () => {
      try {
        // Create or get QR token for business
        const { data: tokenData, error } = await supabase.rpc('create_business_qr_code', {
          p_business_id: businessId
        });

        if (error) {
          console.error('Error creating QR token:', error);
          return;
        }

        const qrUrl = `https://uugudxpmmyqjyarxhtds.supabase.co/functions/v1/qr-redirect/${tokenData}`;
        setQrCodeUrl(qrUrl);
        
        // Generate regular QR code
        const qrDataUrl = await QRCode.toDataURL(qrUrl, {
          width: 192,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
        });
        setQrCodeDataUrl(qrDataUrl);
        
        // Generate high-res QR code for download
        const highResQrDataUrl = await QRCode.toDataURL(qrUrl, {
          width: 512,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
        });
        setHighResQrCode(highResQrDataUrl);
      } catch (error) {
        console.error('Error generating QR code:', error);
      }
    };

    generateQRCode();
  }, [businessId]);

  const handleDownload = () => {
    if (!highResQrCode) return;
    
    const link = document.createElement('a');
    link.href = highResQrCode;
    link.download = `${businessName.toLowerCase().replace(/\s+/g, '-')}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card className="rounded-2xl border border-black/10 bg-white shadow-md transition-all">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-black font-bold">
          <QrCode className="w-5 h-5" />
          <span>QR Code</span>
        </CardTitle>
        <CardDescription className="text-gray-600">
          Share this QR code to help influencers find your business
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <div className="w-48 h-48 mx-auto bg-white rounded-lg flex items-center justify-center mb-4 border border-gray-200">
          {qrCodeDataUrl ? (
            <img 
              src={qrCodeDataUrl} 
              alt={`QR code for ${businessName}`}
              className="w-full h-full object-contain rounded-lg"
            />
          ) : (
            <QrCode className="w-24 h-24 text-gray-400" />
          )}
        </div>
        <p className="text-sm text-gray-500 mb-4">Links to: {qrCodeUrl || `https://viralist.live/business/${businessId}/preview`}</p>
        
        <div className="space-y-3">
          <Button 
            className="w-full rounded-full font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white" 
            onClick={() => window.open(`https://viralist.live/business/${businessId}/preview`, '_blank')}
          >
            View Public Page
          </Button>
          
          <div className="grid grid-cols-2 gap-2">
            <Dialog open={isFullscreenOpen} onOpenChange={setIsFullscreenOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="outline" 
                  className="flex-1 rounded-full border-gray-300 hover:bg-gray-50"
                >
                  <Maximize2 className="w-4 h-4 mr-2" />
                  Fullscreen
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>QR Code - {businessName}</DialogTitle>
                </DialogHeader>
                <div className="flex justify-center p-6">
                  <div className="w-80 h-80 bg-white rounded-lg flex items-center justify-center border">
                    {highResQrCode ? (
                      <img 
                        src={highResQrCode} 
                        alt={`QR code for ${businessName}`}
                        className="w-full h-full object-contain rounded-lg"
                      />
                    ) : (
                      <QrCode className="w-32 h-32 text-gray-400" />
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            
            <Button 
              variant="outline" 
              onClick={handleDownload} 
              disabled={!highResQrCode}
              className="rounded-full border-gray-300 hover:bg-gray-50"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default QRCodeCard;
