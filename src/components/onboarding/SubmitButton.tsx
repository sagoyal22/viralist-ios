
import { Button } from '@/components/ui/button';

interface SubmitButtonProps {
  loading: boolean;
}

export const SubmitButton = ({ loading }: SubmitButtonProps) => {
  return (
    <Button 
      type="submit" 
      className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-200" 
      disabled={loading}
    >
      {loading ? 'Submitting Application...' : 'Submit for Review'}
    </Button>
  );
};
