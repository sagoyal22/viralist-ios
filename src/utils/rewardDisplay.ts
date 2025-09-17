/**
 * Utility function to format reward display text based on task reward data
 */
export const formatRewardDisplay = (task: {
  reward?: number;
  reward_description?: string;
  reward_text?: string;
  reward_label?: string;
} | null) => {
  // Handle null case
  if (!task) {
    return "Reward: —";
  }

  // Priority 1: Check for text-based reward descriptions
  const rewardText = task.reward_description || task.reward_text || task.reward_label;
  if (rewardText && rewardText.trim()) {
    return rewardText.trim();
  }

  // Priority 2: Check for numeric reward
  if (task.reward && task.reward > 0) {
    return `$${task.reward}`;
  }

  // Priority 3: Default placeholder
  return "Reward: —";
};

/**
 * Get accessibility label for reward display
 */
export const getRewardAriaLabel = (task: {
  reward?: number;
  reward_description?: string;
  reward_text?: string;
  reward_label?: string;
} | null) => {
  const displayText = formatRewardDisplay(task);
  return `Reward: ${displayText}`;
};