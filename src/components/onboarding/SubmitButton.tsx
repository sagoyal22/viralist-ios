
import { Button } from '@/components/ui/button';

interface SubmitButtonProps {
  loading: boolean;
}

export const SubmitButton = ({ loading }: SubmitButtonProps) => {
  return (
    <Button type="submit" className="w-full bg-gradient-primary hover:opacity-90" disabled={loading}>
      {loading ? 'Submitting Application...' : 'Submit for Review'}
    </Button>
  );
};
