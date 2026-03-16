
export interface OnboardingFormData {
  fullName: string;
  phoneNumber: string;
  instagramHandle: string;
  tiktokHandle: string;
  followerCount: string;
  primaryPlatform: 'instagram' | 'tiktok';
  termsAccepted: boolean;
}
