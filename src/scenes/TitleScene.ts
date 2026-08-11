import Phaser from 'phaser';
import { audioManager } from '../managers/AudioManager';
import { getAllStories } from '../data/stories';
import type { StoryConfig } from '../types/story';
import { Button } from '../ui/Button';
import { drawBackground } from '../assets/visual/BackgroundGraphics';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create(): void {
    const { width, height } = this.scale;
    audioManager.attach(this);
    audioManager.playBgm('bgm-title', 0.5);

    this.cameras.main.setBackgroundColor(0xbbdefb);
    this.cameras.main.fadeIn(500, 187, 222, 251);

    const bg = drawBackground(this, 'title', width, height);
    this.add.existing(bg);

    const title = this.add.text(width / 2, 130, 'Interactive Storybook', {
      fontSize: '64px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#0288d1',
      strokeThickness: 8,
    });
    title.setOrigin(0.5);
    this.tweens.add({
      targets: title,
      y: 124,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.add.text(width / 2, 190, 'Tap a story to begin!', {
      fontSize: '26px',
      color: '#ffffff',
      stroke: '#0288d1',
      strokeThickness: 4,
    }).setOrigin(0.5);

    this.showStories();

    const muteButton = new Button(this, {
      x: 50,
      y: 50,
      text: audioManager.isMuted() ? '\u{1F507}' : '\u{1F50A}',
      width: 56,
      height: 56,
      color: 0x90caf9,
      fontSize: '26px',
      radius: 28,
      onPress: () => {
        const muted = audioManager.toggleMute();
        muteButton.setText(muted ? '\u{1F507}' : '\u{1F50A}');
      },
    });

    for (let i = 0; i < 8; i++) {
      const p = this.add.image(
        Phaser.Math.Between(40, width - 40),
        Phaser.Math.Between(250, height - 60),
        'sparkle',
      );
      p.setAlpha(0.4);
      this.tweens.add({
        targets: p,
        alpha: { from: 0.1, to: 0.6 },
        angle: 360,
        duration: 2500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private showStories(): void {
    const stories = getAllStories();
    const { width, height } = this.scale;

    if (stories.length === 0) {
      this.add.text(width / 2, height / 2, 'No stories yet!', {
        fontSize: '32px',
        color: '#ffffff',
      }).setOrigin(0.5);
      return;
    }

    const spacing = 360;
    const startX = width / 2 - ((stories.length - 1) * spacing) / 2;

    stories.forEach((story, index) => {
      this.createBook(story, startX + index * spacing, height * 0.62);
    });
  }

  private createBook(story: StoryConfig, x: number, y: number): void {
    const container = this.add.container(x, y);

    const book = this.add.graphics();
    book.fillStyle(0xffffff, 1);
    book.fillRoundedRect(-150, -190, 300, 380, 20);
    book.fillStyle(story.coverColor, 1);
    book.fillRoundedRect(-135, -170, 270, 340, 14);
    book.lineStyle(5, 0xffd54f, 1);
    book.strokeRoundedRect(-135, -170, 270, 340, 14);
    container.add(book);

    const title = this.add.text(0, -60, story.title, {
      fontSize: '34px',
      color: '#ffffff',
      fontStyle: 'bold',
      align: 'center',
      wordWrap: { width: 240 },
    });
    title.setOrigin(0.5);
    container.add(title);

    const subtitle = this.add.text(0, 30, story.subtitle, {
      fontSize: '20px',
      color: '#fff8e1',
      align: 'center',
      wordWrap: { width: 230 },
    });
    subtitle.setOrigin(0.5);
    container.add(subtitle);

    const play = this.add.text(0, 110, '\u25B6 Play', {
      fontSize: '26px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    play.setOrigin(0.5);
    container.add(play);

    container.setSize(300, 380);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerdown', () => {
      audioManager.playSfx('button');
      this.scene.start('StoryScene', { storyId: story.id });
    });

    this.tweens.add({
      targets: container,
      y: y - 8,
      duration: 1600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
