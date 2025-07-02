
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';
import { VerificationSteps } from './VerificationSteps';
import { VerificationInfo } from './VerificationInfo';
import { VerificationActions } from './VerificationActions';

interface VerificationStatusCardProps {
  influencer: any;
  onCheckStatus: () => void;
  onBrowseBusinesses: () => void;
}

export const VerificationStatusCard = ({ 
  influencer, 
  onCheckStatus, 
  onBrowseBusinesses 
}: VerificationStatusCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Verification Status
          <Badge className="bg-yellow-100 text-yellow-800">
            <Clock className="w-4 h-4 mr-1" />
            Pending
          </Badge>
        </CardTitle>
        <CardDescription>
          Your unique Viral Username: <strong>@{influencer?.viral_username}</strong>
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <VerificationSteps />
        <VerificationInfo />
        <VerificationActions 
          onCheckStatus={onCheckStatus}
          onBrowseBusinesses={onBrowseBusinesses}
        />
      </CardContent>
    </Card>
  );
};
