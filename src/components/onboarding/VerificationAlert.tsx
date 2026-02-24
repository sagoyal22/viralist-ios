
import { Alert, AlertDescription } from '@/components/ui/alert';

export const VerificationAlert = () => {
  return (
    <Alert>
      <AlertDescription>
        <strong>Verification Process:</strong>
        <br />
        1. Follow @viralist.live on Instagram
        <br />
        2. Have at least 100 followers
        <br />
        <em>All applications are manually reviewed by our team.</em>
      </AlertDescription>
    </Alert>
  );
};
