
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QrCode } from 'lucide-react';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QRCodeCardProps {
  businessId: string;
}

const QRCodeCard = ({ businessId }: QRCodeCardProps) => {
  const qrCodeUrl = `${window.location.origin}/qr/${businessId}`;
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  useEffect(() => {
    const generateQRCode = async () => {
      try {
        const qrDataUrl = await QRCode.toDataURL(qrCodeUrl, {
          width: 192,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });
        setQrCodeDataUrl(qrDataUrl);
      } catch (error) {
        console.error('Error generating QR code:', error);
      }
    };

    generateQRCode();
  }, [qrCodeUrl]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <QrCode className="w-5 h-5" />
          <span>QR Code</span>
        </CardTitle>
        <CardDescription>
          Share this QR code to help influencers find your business
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <div className="w-48 h-48 mx-auto bg-white rounded-lg flex items-center justify-center mb-4 border">
          {qrCodeDataUrl ? (
            <img 
              src={qrCodeDataUrl} 
              alt="QR Code" 
              className="w-full h-full object-contain rounded-lg"
            />
          ) : (
            <QrCode className="w-24 h-24 text-gray-400" />
          )}
        </div>
        <p className="text-sm text-gray-600 mb-4">Links to: {qrCodeUrl}</p>
        <Button className="w-full" onClick={() => window.open(qrCodeUrl, '_blank')}>
          View Public Page
        </Button>
      </CardContent>
    </Card>
  );
};

export default QRCodeCard;
