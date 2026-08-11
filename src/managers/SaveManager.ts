import type { SaveData, StorySaveData } from '../types/story';

const STORAGE_KEY = 'storybook-kids-save';
const CURRENT_VERSION = 1;

const DEFAULT_SAVE: SaveData = {
  version: CURRENT_VERSION,
  settings: {
    muted: false,
    bgmVolume: 0.4,
    sfxVolume: 0.7,
  },
  stories: {},
};

const DEFAULT_STORY: StorySaveData = {
  completed: false,
  timesRead: 0,
};

class SaveManager {
  private data: SaveData;

  constructor() {
    this.data = this.load();
  }

  private load(): SaveData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SAVE };

      const parsed = JSON.parse(raw) as SaveData;
      return this.migrate(parsed);
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }

  private migrate(data: SaveData): SaveData {
    if (data.version < CURRENT_VERSION) {
      data.version = CURRENT_VERSION;
    }
    return data;
  }

  save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Storage full or unavailable — fail silently
    }
  }

  getMuted(): boolean {
    return this.data.settings.muted;
  }

  setMuted(muted: boolean): void {
    this.data.settings.muted = muted;
    this.save();
  }

  getBgmVolume(): number {
    return this.data.settings.bgmVolume;
  }

  getSfxVolume(): number {
    return this.data.settings.sfxVolume;
  }

  getStory(id: string): StorySaveData {
    if (!this.data.stories[id]) {
      this.data.stories[id] = { ...DEFAULT_STORY };
    }
    return this.data.stories[id];
  }

  isCompleted(id: string): boolean {
    return this.getStory(id).completed;
  }

  completeStory(id: string): void {
    const story = this.getStory(id);
    story.completed = true;
    story.timesRead += 1;
    this.save();
  }

  reset(): void {
    this.data = { ...DEFAULT_SAVE };
    this.save();
  }
}

export const saveManager = new SaveManager();
