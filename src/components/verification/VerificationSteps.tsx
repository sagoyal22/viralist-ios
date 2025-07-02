
import { CheckCircle, Instagram, Clock, AlertCircle } from 'lucide-react';

export const VerificationSteps = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
        <div className="flex items-center space-x-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <span className="font-medium">Profile Created</span>
        </div>
        <CheckCircle className="w-5 h-5 text-green-600" />
      </div>

      <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
        <div className="flex items-center space-x-3">
          <Instagram className="w-5 h-5 text-pink-600" />
          <span className="font-medium">Follow @Viralist Required</span>
        </div>
        <AlertCircle className="w-5 h-5 text-yellow-600" />
      </div>

      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
        <div className="flex items-center space-x-3">
          <Clock className="w-5 h-5 text-blue-600" />
          <span className="font-medium">Manual Review</span>
        </div>
        <Clock className="w-5 h-5 text-blue-600" />
      </div>
    </div>
  );
};
