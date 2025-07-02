
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QrCode } from 'lucide-react';

interface QRCodeCardProps {
  businessId: string;
}

const QRCodeCard = ({ businessId }: QRCodeCardProps) => {
  const qrCodeUrl = `${window.location.origin}/qr/${businessId}`;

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
        <div className="w-48 h-48 mx-auto bg-gray-100 rounded-lg flex items-center justify-center mb-4">
          <QrCode className="w-24 h-24 text-gray-400" />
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
