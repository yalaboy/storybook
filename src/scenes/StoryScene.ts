import Phaser from 'phaser';
import { audioManager } from '../managers/AudioManager';
import { saveManager } from '../managers/SaveManager';
import { getStory } from '../data/stories';
import type { StoryConfig } from '../types/story';
import type { BasePage } from '../pages/BasePage';
import { PageSequencer } from '../systems/PageSequencer';
import { FeedbackSystem } from '../systems/FeedbackSystem';
import { NextButton } from '../ui/NextButton';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { drawBackground, type BackgroundKey } from '../assets/visual/BackgroundGraphics';
import { stopSpeech } from '../utils/Speech';

export class StoryScene extends Phaser.Scene {
  private story!: StoryConfig;
  private sequencer!: PageSequencer;
  private feedback!: FeedbackSystem;
  private nextButton!: NextButton;
  private captionBar!: Phaser.GameObjects.Container;
  private captionText!: Phaser.GameObjects.Text;
  private progressBar!: ProgressBar;
  private muteButton!: Button;
  private bg!: Phaser.GameObjects.Graphics;
  private bgKey = '';
  private currentPage: BasePage | null = null;
  private currentIndex = 0;
  private totalPages = 0;

  constructor() {
    super('StoryScene');
  }

  init(data: { storyId: string }): void {
    this.story = getStory(data.storyId);
  }

  create(): void {
    audioManager.attach(this);
    audioManager.playBgm('bgm-happy', 0.4);

    this.cameras.main.setBackgroundColor(0xe1f5fe);
    this.cameras.main.fadeIn(400, 225, 245, 254);

    this.feedback = new FeedbackSystem(this);

    this.drawBackground(this.story.background);

    this.createCaptionBar();
    this.createProgress();

    this.muteButton = new Button(this, {
      x: 48,
      y: 40,
      text: audioManager.isMuted() ? '\u{1F507}' : '\u{1F50A}',
      width: 52,
      height: 52,
      color: 0x90caf9,
      fontSize: '24px',
      radius: 26,
      onPress: () => {
        const muted = audioManager.toggleMute();
        this.muteButton.setText(muted ? '\u{1F507}' : '\u{1F50A}');
      },
    });

    this.nextButton = new NextButton(this, () => {
      audioManager.playSfx('button');
      this.sequencer.next();
    });

    this.sequencer = new PageSequencer(this);
    this.sequencer.load(this.story);
    this.sequencer.start();
  }

  update(time: number, delta: number): void {
    this.sequencer.update(time, delta);
  }

  onPageStart(index: number, total: number, page: BasePage): void {
    this.currentIndex = index;
    this.totalPages = total;
    this.currentPage = page;

    const bg = page.config.background ?? this.story.background;
    this.drawBackground(bg);
    this.progressBar.setProgress(index + 1, total, this.progressBarWidth());
    this.setCaption(page.config.caption);
    this.nextButton.hide();
  }

  onPageComplete(): void {
    if (this.currentIndex >= this.totalPages - 1) {
      this.onStoryComplete();
      return;
    }
    this.showCheer();
    this.feedback
      .getAnimations()
      .emitCircleParticles(this.scale.width / 2, this.scale.height * 0.35, 'sparkle', 10, 90, 600);
    audioManager.playSfx('ding');
    this.nextButton.show();
  }

  onStoryComplete(): void {
    const { width, height } = this.scale;
    this.nextButton.hide();
    this.currentPage = null;

    saveManager.completeStory(this.story.id);
    audioManager.playBgm('bgm-happy', 0.5);
    this.feedback.playCelebration(this, width / 2, height / 2, 'confetti');

    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.3);
    overlay.fillRect(0, 0, width, height);
    overlay.setAlpha(0);
    this.tweens.add({ targets: overlay, alpha: 1, duration: 300 });

    const doneText = this.add.text(width / 2, height * 0.3, 'THE END', {
      fontSize: '72px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#7b1fa2',
      strokeThickness: 8,
    });
    doneText.setOrigin(0.5);
    doneText.setScale(0);
    this.tweens.add({
      targets: doneText,
      scaleX: 1,
      scaleY: 1,
      duration: 600,
      delay: 300,
      ease: 'Back.easeOut',
    });

    this.time.addEvent({
      delay: 250,
      repeat: 8,
      callback: () => {
        this.feedback
          .getAnimations()
          .emitCircleParticles(
            Phaser.Math.Between(80, width - 80),
            Phaser.Math.Between(40, height * 0.6),
            'confetti',
            8,
            160,
            1600,
          );
      },
    });

    const readAgain = new Button(this, {
      x: width / 2,
      y: height * 0.68,
      text: 'Read Again',
      width: 240,
      height: 70,
      color: 0xec407a,
      fontSize: '30px',
      radius: 20,
      onPress: () => {
        audioManager.playSfx('button');
        stopSpeech();
        this.sequencer.destroy();
        this.scene.restart();
      },
    });
    readAgain.setAlpha(0);
    readAgain.setScale(0);
    this.tweens.add({
      targets: readAgain,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 400,
      delay: 1500,
      ease: 'Back.easeOut',
    });

    const home = new Button(this, {
      x: width / 2,
      y: height * 0.68 + 110,
      text: 'Home',
      width: 180,
      height: 56,
      color: 0x90caf9,
      fontSize: '24px',
      radius: 16,
      onPress: () => {
        audioManager.playSfx('button');
        stopSpeech();
        this.sequencer.destroy();
        this.scene.start('TitleScene');
      },
    });
    home.setAlpha(0);
    home.setScale(0);
    this.tweens.add({
      targets: home,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 400,
      delay: 1500,
      ease: 'Back.easeOut',
    });
  }

  private showCheer(): void {
    const texts = ['Great!', 'Yay!', 'Nice!', 'Good!', 'Wonderful!', 'Hooray!'];
    const { width, height } = this.scale;
    const text = this.add.text(width / 2, height * 0.3, Phaser.Math.RND.pick(texts), {
      fontSize: '42px',
      color: '#ff8a80',
      stroke: '#ffffff',
      strokeThickness: 4,
    });
    text.setOrigin(0.5);
    text.setDepth(9);
    text.setScale(0);
    this.tweens.add({
      targets: text,
      scaleX: 1.2,
      scaleY: 1.2,
      alpha: { from: 1, to: 0 },
      duration: 700,
      ease: 'Back.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  private createCaptionBar(): void {
    const { width, height } = this.scale;
    const barW = Math.min(760, width * 0.8);

    const bg = this.add.graphics();
    bg.fillStyle(0xffffff, 0.92);
    bg.fillRoundedRect(-barW / 2, -38, barW, 76, 20);
    bg.lineStyle(3, 0x90caf9, 1);
    bg.strokeRoundedRect(-barW / 2, -38, barW, 76, 20);

    this.captionText = this.add.text(0, 0, '', {
      fontSize: '24px',
      color: '#37474f',
      align: 'center',
      wordWrap: { width: barW - 60 },
    });
    this.captionText.setOrigin(0.5);

    this.captionBar = this.add.container(width / 2, height - 40);
    this.captionBar.add(bg);
    this.captionBar.add(this.captionText);
    this.captionBar.setSize(barW, 76);
    this.captionBar.setInteractive({ useHandCursor: true });
    this.captionBar.on('pointerdown', () => {
      audioManager.playSfx('button');
      if (this.currentPage) this.currentPage.playNarration();
    });
    this.captionBar.setDepth(7);
  }

  private setCaption(text: string): void {
    this.captionText.setText(text);
  }

  private createProgress(): void {
    const { width, height } = this.scale;
    this.progressBar = new ProgressBar(this, width / 2, height - 70, this.progressBarWidth(), 14);
    this.progressBar.setDepth(7);
  }

  private progressBarWidth(): number {
    return Math.min(560, this.scale.width * 0.55);
  }

  private drawBackground(key: string): void {
    if (key === this.bgKey) return;
    this.bg?.destroy();
    this.bg = drawBackground(this, key as BackgroundKey, this.scale.width, this.scale.height);
    this.bg.setDepth(-10);
    this.bgKey = key;
  }

  shutdown(): void {
    this.sequencer?.destroy();
    this.bg?.destroy();
    this.feedback = null!;
  }
}
