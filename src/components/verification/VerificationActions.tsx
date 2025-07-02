
import { Button } from '@/components/ui/button';

interface VerificationActionsProps {
  onCheckStatus: () => void;
  onBrowseBusinesses: () => void;
}

export const VerificationActions = ({ onCheckStatus, onBrowseBusinesses }: VerificationActionsProps) => {
  return (
    <div className="space-y-2">
      <Button
        onClick={onCheckStatus}
        className="w-full"
        variant="outline"
      >
        Check Status
      </Button>
      <Button
        onClick={onBrowseBusinesses}
        variant="ghost"
        size="sm"
        className="w-full"
      >
        Browse Businesses (Limited Access)
      </Button>
    </div>
  );
};
