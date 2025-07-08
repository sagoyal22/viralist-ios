
import { Button } from '@/components/ui/button';

interface SubmitButtonProps {
  loading: boolean;
}

export const SubmitButton = ({ loading }: SubmitButtonProps) => {
  return (
    <Button 
      type="submit" 
      size="lg"
      className="w-full bg-gradient-primary hover:opacity-90 text-white font-medium px-8 py-4 transition-opacity" 
      disabled={loading}
    >
      {loading ? 'Submitting Application...' : 'Submit for Review'}
    </Button>
  );
};
