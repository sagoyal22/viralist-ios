
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { OnboardingFormData } from '@/types/onboarding';

interface PersonalInfoSectionProps {
  formData: OnboardingFormData;
  updateFormData: (updates: Partial<OnboardingFormData>) => void;
}

export const PersonalInfoSection = ({ formData, updateFormData }: PersonalInfoSectionProps) => {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="fullName">Full Name *</Label>
        <Input
          id="fullName"
          type="text"
          value={formData.fullName}
          onChange={(e) => updateFormData({ fullName: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phoneNumber">Phone Number *</Label>
        <Input
          id="phoneNumber"
          type="tel"
          value={formData.phoneNumber}
          onChange={(e) => updateFormData({ phoneNumber: e.target.value })}
          placeholder="e.g. (555) 123-4567"
          required
        />
        <p className="text-xs text-muted-foreground">We'll send you a confirmation text and reward alerts here.</p>
      </div>
    </>
  );
};
