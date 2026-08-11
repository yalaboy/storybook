import type { StoryConfig } from '../../types/story';

const storyModules = import.meta.glob<{ default: StoryConfig }>('./*.json', { eager: true });

export function getAllStories(): StoryConfig[] {
  return Object.values(storyModules).map((m) => m.default);
}

export function getStory(id: string): StoryConfig {
  const story = getAllStories().find((s) => s.id === id);
  if (!story) throw new Error(`Story not found: ${id}`);
  return story;
}
