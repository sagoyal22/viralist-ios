
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface TaskSubmissionFormProps {
  onSubmit: (proofUrl: string) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  taskPlatform: string;
}

const TaskSubmissionForm = ({ onSubmit, onCancel, isSubmitting, taskPlatform }: TaskSubmissionFormProps) => {
  const [proofUrl, setProofUrl] = useState('');
  const [urlError, setUrlError] = useState('');

  const validatePlatformUrl = (url: string) => {
    const trimmed = url.trim();
    const platform = taskPlatform.toLowerCase();
    const instagramPattern = /^https?:\/\/(www\.)?instagram\.com\//i;
    const tiktokPattern = /^https?:\/\/(www\.)?tiktok\.com\//i;

    if (platform === 'instagram' && !instagramPattern.test(trimmed)) {
      return 'Link must start with Instagram.com (https://instagram.com/... or https://www.instagram.com/...).';
    }
    
    if (platform === 'tiktok' && !tiktokPattern.test(trimmed)) {
      return 'Link must start with TikTok.com (https://tiktok.com/... or https://www.tiktok.com/...).';
    }
    
    return '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofUrl.trim()) return;
    
    const validationError = validatePlatformUrl(proofUrl);
    if (validationError) {
      setUrlError(validationError);
      return;
    }
    
    setUrlError('');
    onSubmit(proofUrl);
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setProofUrl(value);
    
    if (value.trim()) {
      const validationError = validatePlatformUrl(value);
      setUrlError(validationError);
    } else {
      setUrlError('');
    }
  };

  return (
    <div className="space-y-4 mt-4 p-4 bg-gray-50 rounded-lg">
      <div className="mb-4 p-4 bg-red-50 border-2 border-red-300 rounded-lg">
        <p className="text-sm text-red-800 font-bold text-center">
          🚨 REQUIRED: You MUST tag @viraalist in your post for your submission to be accepted! 
          <br />
          Submissions without @viraalist tag will be automatically rejected.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="proof-url">
            Post URL - Must be from {taskPlatform === 'instagram' ? 'Instagram.com' : 'TikTok.com'}
          </Label>
          <Input
            id="proof-url"
            type="url"
            placeholder={taskPlatform === 'instagram' ? 'https://instagram.com/p/...' : 'https://tiktok.com/@username/video/...'}
            value={proofUrl}
            onChange={handleUrlChange}
            required
            className={urlError ? 'border-red-500' : ''}
          />
          {urlError && (
            <p className="text-sm text-red-600 mt-1">{urlError}</p>
          )}
        </div>
        <div className="flex space-x-2">
          <Button
            type="submit"
            disabled={isSubmitting || !proofUrl.trim() || !!urlError}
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
