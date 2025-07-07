
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { OnboardingFormData } from '@/types/onboarding';

interface FollowerCountSectionProps {
  formData: OnboardingFormData;
  updateFormData: (updates: Partial<OnboardingFormData>) => void;
}

export const FollowerCountSection = ({ formData, updateFormData }: FollowerCountSectionProps) => {
  const followerCount = parseInt(formData.followerCount) || 0;
  const meetsMinimum = followerCount >= 100;

  return (
    <div className="space-y-2">
      <Label htmlFor="followerCount">Follower Count (Instagram) *</Label>
      <Input
        id="followerCount"
        type="number"
        placeholder="e.g., 1000"
        value={formData.followerCount}
        onChange={(e) => updateFormData({ followerCount: e.target.value })}
        required
        min="100"
      />
      <div className={`text-xs ${meetsMinimum ? 'text-green-600' : 'text-red-600'}`}>
        {meetsMinimum ? (
          '✅ Meets minimum requirement (100+ followers)'
        ) : (
          '❌ Minimum 100 followers required for approval'
        )}
      </div>
    </div>
  );
};
