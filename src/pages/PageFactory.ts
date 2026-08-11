import type { StoryScene } from '../scenes/StoryScene';
import type { PageConfig } from '../types/story';
import type { BasePage } from './BasePage';
import { TapAuroraPage } from './TapAuroraPage';
import { PartyPage } from './PartyPage';
import { TapCutscenePage } from './TapCutscenePage';
import { CounterCursePage } from './CounterCursePage';
import { FindWheelPage } from './FindWheelPage';
import { InvestigatePage } from './InvestigatePage';
import { SleepPage } from './SleepPage';
import { DragonBattlePage } from './DragonBattlePage';
import { CelebrationPage } from './CelebrationPage';

export const PageFactory = {
  create(scene: StoryScene, config: PageConfig, onComplete: () => void): BasePage {
    const ctx = { scene, config, onComplete };
    switch (config.type) {
      case 'tap-aurora':
        return new TapAuroraPage(ctx);
      case 'party':
        return new PartyPage(ctx);
      case 'tap-cutscene':
        return new TapCutscenePage(ctx);
      case 'counter-curse':
        return new CounterCursePage(ctx);
      case 'find-wheel':
        return new FindWheelPage(ctx);
      case 'investigate':
        return new InvestigatePage(ctx);
      case 'sleep':
        return new SleepPage(ctx);
      case 'dragon-battle':
        return new DragonBattlePage(ctx);
      case 'celebration':
        return new CelebrationPage(ctx);
      default:
        throw new Error(`Unknown page type: ${String(config.type)}`);
    }
  },
};
