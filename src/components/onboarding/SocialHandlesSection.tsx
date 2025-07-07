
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
          required
        />
        <p className="text-xs text-gray-500">
          Required: You must provide your Instagram handle and follow @viraalist to be approved.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tiktokHandle">TikTok Handle (Optional)</Label>
        <Input
          id="tiktokHandle"
          type="text"
          placeholder="@your_handle"
          value={formData.tiktokHandle}
          onChange={(e) => updateFormData({ tiktokHandle: e.target.value })}
        />
        <p className="text-xs text-gray-500">
          Optional: You can provide your TikTok handle for additional verification.
        </p>
      </div>
    </>
  );
};
