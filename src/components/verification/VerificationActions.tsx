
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
        size="lg"
        className="w-full bg-primary hover:bg-primary/90 text-white font-medium px-8 py-4 transition-colors"
      >
        Check Status
      </Button>
      <Button
        onClick={onBrowseBusinesses}
        size="lg"
        className="w-full border-2 border-gray-300 bg-white hover:bg-gray-50 hover:border-gray-400 text-gray-700 font-medium px-8 py-4 transition-colors"
      >
        Browse Businesses (Limited Access)
      </Button>
    </div>
  );
};
