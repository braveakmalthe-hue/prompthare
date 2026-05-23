export function timeAgo(date) {
  if (!date) return '';
  const now = new Date();
  const diff = now - (date?.toDate ? date.toDate() : new Date(date));
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return date?.toDate ? date.toDate().toLocaleDateString() : new Date(date).toLocaleDateString();
}

export const CATEGORIES = [
  'ChatGPT',
  'DALL-E',
  'Midjourney',
  'Writing',
  'Coding',
  'Marketing',
  'Education',
  'Business',
  'Other',
];

export const CATEGORY_DESCRIPTIONS = {
  'ChatGPT': 'Prompts for OpenAI\'s ChatGPT',
  'DALL-E': 'Image generation prompts',
  'Midjourney': 'Midjourney art prompts',
  'Writing': 'Creative & content writing',
  'Coding': 'Programming & development',
  'Marketing': 'Marketing & SEO prompts',
  'Education': 'Learning & teaching',
  'Business': 'Business & entrepreneurship',
  'Other': 'Miscellaneous prompts',
};
