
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofUrl.trim()) return;
    onSubmit(proofUrl);
  };

  return (
    <div className="space-y-4 mt-4 p-4 bg-gray-50 rounded-lg">
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800 font-medium">
          ⚠️ Important: You must tag @viraalist in your Instagram or TikTok post for your submission to be approved.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="proof-url">Post URL or Screenshot Link</Label>
          <Input
            id="proof-url"
            type="url"
            placeholder="https://instagram.com/p/..."
            value={proofUrl}
            onChange={(e) => setProofUrl(e.target.value)}
            required
          />
        </div>
        <div className="flex space-x-2">
          <Button
            type="submit"
            disabled={isSubmitting || !proofUrl.trim()}
            className="bg-primary hover:bg-primary/90 text-white font-medium px-6 py-2 transition-colors"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Task'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-2"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default TaskSubmissionForm;
