
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { OnboardingFormData } from '@/types/onboarding';

interface TermsCheckboxProps {
  formData: OnboardingFormData;
  updateFormData: (updates: Partial<OnboardingFormData>) => void;
}

export const TermsCheckbox = ({ formData, updateFormData }: TermsCheckboxProps) => {
  return (
    <div className="space-y-4">
      <div className="flex items-start space-x-2">
        <Checkbox
          id="terms"
          checked={formData.termsAccepted}
          onCheckedChange={(checked) => 
            updateFormData({ termsAccepted: checked as boolean })
          }
          className="mt-1"
        />
        <Label htmlFor="terms" className="text-sm leading-relaxed">
          I confirm that I have:
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>At least 100 followers on Instagram</li>
            <li>Followed @viraalist on Instagram</li>
            <li>Accepted the Terms & Conditions</li>
            <li>Provided accurate information above</li>
          </ul>
          <span className="text-red-600 font-medium">*All requirements must be met for approval</span>
        </Label>
      </div>
    </div>
  );
};
