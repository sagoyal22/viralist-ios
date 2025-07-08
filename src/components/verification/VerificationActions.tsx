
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
        className="w-full bg-gradient-primary hover:opacity-90 text-white font-medium px-8 py-4 transition-opacity"
      >
        Check Status
      </Button>
      <Button
        onClick={onBrowseBusinesses}
        size="lg"
        className="w-full border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 font-medium px-8 py-4 transition-colors"
      >
        Browse Businesses (Limited Access)
      </Button>
    </div>
  );
};
