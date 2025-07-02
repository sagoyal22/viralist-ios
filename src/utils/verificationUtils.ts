// Mock lists to simulate followers and follow-backs with @viraalist
const followersOfViraalist = [
  'john_doe_insta',
  'jane_smith_official',
  'fitness_guru_mike',
  'foodie_sarah',
  'travel_blogger_alex',
  'fashion_maven_lisa',
  'tech_reviewer_tom',
  'lifestyle_blogger_amy'
];

const followedBackByViraalist = [
  'jane_smith_official',
  'fitness_guru_mike',
  'travel_blogger_alex',
  'tech_reviewer_tom'
];

// Function to check if user has mutual follow relationship with @viraalist
function isMutualFollowerWithViraalist(instagramHandle: string): boolean {
  const cleanHandle = instagramHandle.replace('@', '').toLowerCase();
  return followersOfViraalist.includes(cleanHandle) && followedBackByViraalist.includes(cleanHandle);
}

// Keep the old function for backward compatibility but mark as deprecated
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
  const hasMutualFollow = isMutualFollowerWithViraalist(instagramHandle);
  const hasMinFollowers = followerCount > 100;
  
  return hasMutualFollow && hasMinFollowers;
};

// Export the new function for direct use
export { isMutualFollowerWithViraalist };
