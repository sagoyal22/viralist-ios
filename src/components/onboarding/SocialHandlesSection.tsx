
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { OnboardingFormData } from '@/types/onboarding';

interface SocialHandlesSectionProps {
  formData: OnboardingFormData;
  updateFormData: (updates: Partial<OnboardingFormData>) => void;
}

export const SocialHandlesSection = ({ formData, updateFormData }: SocialHandlesSectionProps) => {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="instagramHandle">Instagram Handle *</Label>
        <Input
          id="instagramHandle"
          type="text"
          placeholder="@your_handle"
          value={formData.instagramHandle}
          onChange={(e) => updateFormData({ instagramHandle: e.target.value })}
        />
        <p className="text-xs text-gray-500">
          You must follow @viraalist to be approved.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tiktokHandle">TikTok Handle</Label>
        <Input
          id="tiktokHandle"
          type="text"
          placeholder="@your_handle"
          value={formData.tiktokHandle}
          onChange={(e) => updateFormData({ tiktokHandle: e.target.value })}
        />
        <p className="text-xs text-gray-500">
          At least one social media handle is required.
        </p>
      </div>
    </>
  );
};
