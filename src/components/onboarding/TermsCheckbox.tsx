
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { OnboardingFormData } from '@/types/onboarding';

interface TermsCheckboxProps {
  formData: OnboardingFormData;
  updateFormData: (updates: Partial<OnboardingFormData>) => void;
}

export const TermsCheckbox = ({ formData, updateFormData }: TermsCheckboxProps) => {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox
        id="terms"
        checked={formData.termsAccepted}
        onCheckedChange={(checked) => 
          updateFormData({ termsAccepted: checked as boolean })
        }
      />
      <Label htmlFor="terms" className="text-sm">
        I accept the Terms & Conditions and agree to follow @Viralist on Instagram *
      </Label>
    </div>
  );
};
