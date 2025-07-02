
// Updated verification logic - all users start as pending for manual review
export const meetsVerificationCriteria = (instagramHandle: string, followerCount: number): boolean => {
  // All users now require manual verification - return false by default
  // This ensures everyone goes to pending status for admin review
  return false;
};

// Function to check basic requirements (for UI display purposes only)
export const hasBasicRequirements = (instagramHandle: string, followerCount: number): boolean => {
  const hasHandle = instagramHandle && instagramHandle.trim().length > 0;
  const hasMinFollowers = followerCount >= 100;
  return hasHandle && hasMinFollowers;
};

// Legacy function kept for backward compatibility
export const isFollowingViraalist = (instagramHandle: string): boolean => {
  // No longer used for actual verification - kept for compatibility
  return false;
};

// Function for UI display - shows if user meets basic criteria (not actual verification)
export const isMutualFollowerWithViraalist = (instagramHandle: string): boolean => {
  // For UI purposes only - actual verification is manual
  // Show as unknown/pending for all users
  return false;
};
