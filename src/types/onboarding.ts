
export interface OnboardingFormData {
  fullName: string;
  email: string;
  instagramHandle: string;  
  tiktokHandle: string;
  followerCount: string;
  primaryPlatform: 'instagram' | 'tiktok';
  termsAccepted: boolean;
  profileImageUrl?: string;
}
