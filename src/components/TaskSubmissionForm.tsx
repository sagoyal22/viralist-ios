
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface TaskSubmissionFormProps {
  onSubmit: (proofUrl: string) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}

const TaskSubmissionForm = ({ onSubmit, onCancel, isSubmitting }: TaskSubmissionFormProps) => {
  const [proofUrl, setProofUrl] = useState('');

  const handleSubmit = () => {
    if (!proofUrl.trim()) return;
    onSubmit(proofUrl);
  };

  return (
    <div className="space-y-4 mt-4 p-4 bg-gray-50 rounded-lg">
      <div className="space-y-2">
        <Label htmlFor="proof-url">Post URL or Screenshot Link</Label>
        <Input
          id="proof-url"
          type="url"
          placeholder="https://instagram.com/p/..."
          value={proofUrl}
          onChange={(e) => setProofUrl(e.target.value)}
        />
      </div>
      <div className="flex space-x-2">
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || !proofUrl.trim()}
          className="bg-gradient-primary hover:opacity-90"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Task'}
        </Button>
        <Button
          variant="outline"
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default TaskSubmissionForm;
