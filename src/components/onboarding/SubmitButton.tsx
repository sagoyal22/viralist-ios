
import { Button } from '@/components/ui/button';

interface SubmitButtonProps {
  loading: boolean;
}

export const SubmitButton = ({ loading }: SubmitButtonProps) => {
  return (
    <Button 
      type="submit" 
      size="lg"
      className="w-full bg-gradient-primary hover:opacity-90 text-white font-medium px-8 py-4 transition-opacity mt-6" 
      disabled={loading}
    >
      {loading ? 'Submitting Application...' : 'Submit Profile'}
    </Button>
  );
};
