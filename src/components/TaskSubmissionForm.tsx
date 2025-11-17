
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface TaskSubmissionFormProps {
  onSubmit: (proofUrl: string) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  platform: string;
}

const TaskSubmissionForm = ({ onSubmit, onCancel, isSubmitting, platform }: TaskSubmissionFormProps) => {
  const [proofUrl, setProofUrl] = useState('');
  const [error, setError] = useState('');

  const validatePlatformUrl = (url: string, platform: string): boolean => {
    const urlLower = url.toLowerCase();
    
    switch (platform.toLowerCase()) {
      case 'instagram':
        return urlLower.includes('instagram.com');
      case 'tiktok':
        return urlLower.includes('tiktok.com') || urlLower.includes('vm.tiktok.com');
      case 'youtube':
        return urlLower.includes('youtube.com') || urlLower.includes('youtu.be');
      case 'twitter':
        return urlLower.includes('twitter.com') || urlLower.includes('x.com');
      case 'facebook':
        return urlLower.includes('facebook.com') || urlLower.includes('fb.com');
      default:
        return true;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!proofUrl.trim()) return;
    
    if (!validatePlatformUrl(proofUrl, platform)) {
      setError(`Please provide a valid ${platform} link. The URL must be from ${platform}.`);
      return;
    }
    
    onSubmit(proofUrl);
  };

  const getPlatformPlaceholder = () => {
    switch (platform.toLowerCase()) {
      case 'instagram':
        return 'https://instagram.com/p/...';
      case 'tiktok':
        return 'https://tiktok.com/@username/video/...';
      case 'youtube':
        return 'https://youtube.com/watch?v=...';
      case 'twitter':
        return 'https://twitter.com/username/status/...';
      case 'facebook':
        return 'https://facebook.com/...';
      default:
        return 'Enter your post URL';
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
            {platform} Post URL <span className="text-red-500">*</span>
          </Label>
          <Input
            id="proof-url"
            type="url"
            placeholder={getPlatformPlaceholder()}
            value={proofUrl}
            onChange={(e) => {
              setProofUrl(e.target.value);
              setError('');
            }}
            required
          />
          {error && (
            <p className="text-sm text-red-600 mt-1">{error}</p>
          )}
          <p className="text-xs text-gray-500">
            Make sure to provide a link from {platform}
          </p>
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
