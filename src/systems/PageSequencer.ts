import type { StoryScene } from '../scenes/StoryScene';
import type { StoryConfig } from '../types/story';
import type { BasePage } from '../pages/BasePage';
import { PageFactory } from '../pages/PageFactory';

export class PageSequencer {
  private pages: BasePage[] = [];
  private current = -1;

  constructor(private scene: StoryScene) {}

  load(story: StoryConfig): void {
    this.pages = story.pages.map((config) =>
      PageFactory.create(this.scene, config, () => this.scene.onPageComplete()),
    );
  }

  start(): void {
    this.advance(0);
  }

  next(): void {
    this.advance(this.current + 1);
  }

  restart(): void {
    this.current = -1;
    this.advance(0);
  }

  private advance(index: number): void {
    if (this.current >= 0) {
      this.pages[this.current].exit();
    }
    if (index >= this.pages.length) {
      this.scene.onStoryComplete();
      return;
    }
    this.current = index;
    this.scene.onPageStart(index, this.pages.length, this.pages[index]);
    this.pages[index].enter();
  }

  update(time: number, delta: number): void {
    if (this.current >= 0) {
      this.pages[this.current].update(time, delta);
    }
  }

  destroy(): void {
    this.pages.forEach((p) => p.exit());
    this.pages = [];
  }
}
