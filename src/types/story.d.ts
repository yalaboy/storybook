export type EmotionType =
  | 'neutral'
  | 'happy'
  | 'excited'
  | 'surprised'
  | 'sleepy'
  | 'sad'
  | 'angry'
  | 'wink';

export type PageType =
  | 'tap'
  | 'tap-aurora'
  | 'party'
  | 'tap-cutscene'
  | 'counter-curse'
  | 'find-wheel'
  | 'investigate'
  | 'sleep'
  | 'dragon-battle'
  | 'celebration';

export interface CharacterConfig {
  id: string;
  x: number;
  y: number;
  scale?: number;
  face?: 'left' | 'right';
}

export interface ItemConfig {
  id: string;
  x: number;
  y: number;
  scale?: number;
  interactive?: boolean;
  behavior?: string;
}

export interface PageConfig {
  type: PageType;
  scene?: string;
  narration: string;
  caption: string;
  background?: string;
  characters?: CharacterConfig[];
  items?: ItemConfig[];
  taps?: number;
}

export interface StoryConfig {
  id: string;
  title: string;
  subtitle: string;
  coverColor: number;
  background: string;
  pages: PageConfig[];
}

export interface StorySaveData {
  completed: boolean;
  timesRead: number;
}

export interface SaveData {
  version: number;
  settings: {
    muted: boolean;
    bgmVolume: number;
    sfxVolume: number;
  };
  stories: Record<string, StorySaveData>;
}
