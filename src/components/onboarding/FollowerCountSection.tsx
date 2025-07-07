
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { OnboardingFormData } from '@/types/onboarding';

interface FollowerCountSectionProps {
  formData: OnboardingFormData;
  updateFormData: (updates: Partial<OnboardingFormData>) => void;
}

export const FollowerCountSection = ({ formData, updateFormData }: FollowerCountSectionProps) => {
  return (
    <div className="space-y-2">
      <Label htmlFor="followerCount">Follower Count (Approximate) *</Label>
      <Input
        id="followerCount"
        type="number"
        placeholder="e.g., 1000"
        value={formData.followerCount}
        onChange={(e) => updateFormData({ followerCount: e.target.value })}
        required
      />
      <p className="text-xs text-gray-500">
        Minimum 100 followers required for approval.
      </p>
    </div>
  );
};
