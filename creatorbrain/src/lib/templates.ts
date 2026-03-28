export const CONTENT_TYPES = [
  { id: 'motivational', label: 'Motivational', icon: '🔥', desc: 'Inspire action' },
  { id: 'emotional_story', label: 'Emotional Story', icon: '💔', desc: 'Deep feeling' },
  { id: 'dark_reality', label: 'Dark Reality', icon: '🌑', desc: 'Hard truths' },
  { id: 'wealth_hustle', label: 'Wealth & Hustle', icon: '💰', desc: 'Money mindset' },
  { id: 'relationship', label: 'Relationship Drama', icon: '💑', desc: 'Love & pain' },
  { id: 'ai_tech', label: 'AI / Tech', icon: '🤖', desc: 'Future tech' },
  { id: 'spiritual', label: 'Spiritual', icon: '🙏', desc: 'Faith & purpose' },
];

export const CHARACTER_STYLES = [
  { id: 'african_man', label: 'African Man', icon: '👨🏿' },
  { id: 'african_woman', label: 'African Woman', icon: '👩🏿' },
  { id: 'white_male', label: 'White Male', icon: '👨🏻' },
  { id: 'white_female', label: 'White Female', icon: '👩🏻' },
  { id: 'cartoon', label: 'Cartoon (Pixar)', icon: '🎨' },
  { id: 'anime', label: 'Anime', icon: '⛩️' },
  { id: 'silhouette', label: 'Faceless', icon: '🕴️' },
];

export const VIDEO_STYLES = [
  { id: 'slideshow', label: 'Slideshow', icon: '🖼️', desc: 'Images + voice' },
  { id: 'cinematic', label: 'Cinematic', icon: '🎬', desc: 'Netflix-style' },
  { id: 'tiktok', label: 'TikTok Style', icon: '📱', desc: 'Subtitles + cuts' },
  { id: 'documentary', label: 'Documentary', icon: '🎥', desc: 'Real & raw' },
];

export const VOICE_STYLES = [
  { id: 'african_male', label: 'African Male', icon: '🎙️' },
  { id: 'african_female', label: 'African Female', icon: '🎤' },
  { id: 'american_male', label: 'American Male', icon: '🎙️' },
  { id: 'american_female', label: 'American Female', icon: '🎤' },
  { id: 'deep_motivational', label: 'Deep Motivational', icon: '💪' },
  { id: 'ai_robotic', label: 'AI Robotic', icon: '🤖' },
];

export const VIDEO_LENGTHS = [
  { id: 'short', label: 'Short (30–60s)', icon: '⚡', coins: 3 },
  { id: 'medium', label: 'Medium (3–7 min)', icon: '🎯', coins: 5 },
  { id: 'long', label: 'Long (10–20 min)', icon: '🎬', coins: 10 },
];

export const COIN_COSTS = {
  script: 1,
  images: 3,
  voice: 2,
  full_video: 5,
};
