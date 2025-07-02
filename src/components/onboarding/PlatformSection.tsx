
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { OnboardingFormData } from '@/types/onboarding';

interface PlatformSectionProps {
  formData: OnboardingFormData;
  updateFormData: (updates: Partial<OnboardingFormData>) => void;
}

export const PlatformSection = ({ formData, updateFormData }: PlatformSectionProps) => {
  return (
    <div className="space-y-2">
      <Label>Primary Platform *</Label>
      <RadioGroup
        value={formData.primaryPlatform}
        onValueChange={(value) => updateFormData({ primaryPlatform: value as 'instagram' | 'tiktok' })}
      >
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="instagram" id="instagram" />
          <Label htmlFor="instagram">Instagram</Label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="tiktok" id="tiktok" />
          <Label htmlFor="tiktok">TikTok</Label>
        </div>
      </RadioGroup>
    </div>
  );
};
