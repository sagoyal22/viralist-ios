
// Mock function to simulate checking if a user follows @viraalist
// In a real implementation, this would use Instagram Graph API or webhook
export const isFollowingViraalist = (instagramHandle: string): boolean => {
  // Mock approved list of handles that "follow" @viraalist
  const approvedFollowers = [
    'john_doe_insta',
    'jane_smith_official',
    'fitness_guru_mike',
    'foodie_sarah',
    'travel_blogger_alex',
    'fashion_maven_lisa',
    'tech_reviewer_tom',
    'lifestyle_blogger_amy'
  ];
  
  // Remove @ symbol if present and convert to lowercase for comparison
  const cleanHandle = instagramHandle.replace('@', '').toLowerCase();
  
  // Simulate checking if the handle is in our "approved followers" list
  return approvedFollowers.includes(cleanHandle);
};

export const meetsVerificationCriteria = (instagramHandle: string, followerCount: number): boolean => {
  const followsViraalist = isFollowingViraalist(instagramHandle);
  const hasMinFollowers = followerCount > 100;
  
  return followsViraalist && hasMinFollowers;
};
