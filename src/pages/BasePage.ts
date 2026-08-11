import Phaser from 'phaser';
import type { StoryScene } from '../scenes/StoryScene';
import type { PageConfig, EmotionType } from '../types/story';
import { Character } from '../objects/Character';
import { createCharacter } from '../assets/visual/CharacterGraphics';
import { drawItem, type ItemId } from '../assets/visual/ItemGraphics';
import { speak, stopSpeech } from '../utils/Speech';

export interface PageContext {
  scene: StoryScene;
  config: PageConfig;
  onComplete: () => void;
}

export abstract class BasePage {
  protected scene: StoryScene;
  public config: PageConfig;
  protected onComplete: () => void;
  protected objects: Phaser.GameObjects.GameObject[] = [];
  protected chars = new Map<string, Character>();
  protected itemObjs = new Map<string, Phaser.GameObjects.Container>();
  protected completed = false;

  constructor(ctx: PageContext) {
    this.scene = ctx.scene;
    this.config = ctx.config;
    this.onComplete = ctx.onComplete;
  }

  enter(): void {
    this.playNarration();
    this.setup();
  }

  protected abstract setup(): void;

  update(_time: number, _delta: number): void {
    // Override if needed
  }

  exit(): void {
    stopSpeech();
    this.objects.forEach((obj) => obj.destroy());
    this.objects = [];
    this.chars.clear();
    this.itemObjs.clear();
  }

  protected complete(): void {
    if (this.completed) return;
    this.completed = true;
    this.onComplete();
  }

  protected addObj<T extends Phaser.GameObjects.GameObject>(obj: T): T {
    this.objects.push(obj);
    return obj;
  }

  public playNarration(rate = 0.95): void {
    speak(this.config.narration, rate);
  }

  protected get charsConfig() {
    return this.config.characters ?? [];
  }

  protected get itemsConfig() {
    return this.config.items ?? [];
  }

  protected spawnCharacters(): void {
    for (const c of this.charsConfig) {
      const ch = createCharacter(this.scene, c.id);
      ch.setPosition(c.x, c.y);
      ch.setScale(c.scale ?? 1);
      if (c.face === 'left') {
        ch.setScale(-Math.abs(ch.scaleX));
      }
      this.chars.set(c.id, ch);
      this.addObj(ch);
    }
  }

  protected spawnItems(): void {
    for (const it of this.itemsConfig) {
      const obj = drawItem(this.scene, it.id as ItemId, it.x, it.y, it.scale ?? 1);
      this.itemObjs.set(it.id, obj);
      this.addObj(obj);
    }
  }

  protected getCharacter(id: string): Character | undefined {
    return this.chars.get(id);
  }

  protected getItem(id: string): Phaser.GameObjects.Container | undefined {
    return this.itemObjs.get(id);
  }

  protected makeInteractive(
    target: Phaser.GameObjects.Container,
    hitWidth: number,
    hitHeight: number,
    onTap: () => void,
  ): void {
    target.setSize(hitWidth, hitHeight);
    target.setInteractive({ useHandCursor: true });
    target.on('pointerdown', onTap);
  }

  protected setEmotion(id: string, emotion: EmotionType): void {
    this.getCharacter(id)?.setEmotion(emotion);
  }

  protected showCheer(text: string, x?: number, y?: number): void {
    const { width, height } = this.scene.scale;
    const cheer = this.scene.add.text(
      x ?? width / 2,
      y ?? height * 0.3,
      text,
      {
        fontSize: '40px',
        color: '#ff8a80',
        stroke: '#ffffff',
        strokeThickness: 3,
      },
    );
    cheer.setOrigin(0.5);
    cheer.setDepth(9);
    this.addObj(cheer);
    this.scene.tweens.add({
      targets: cheer,
      scaleX: 1.2,
      scaleY: 1.2,
      alpha: { from: 1, to: 0 },
      duration: 700,
      ease: 'Back.easeOut',
      onComplete: () => cheer.destroy(),
    });
  }

  protected showHint(x: number, y: number, text: string, offsetY = 60): void {
    const hint = this.scene.add.text(x, y + offsetY, text, {
      fontSize: '24px',
      color: '#0288d1',
      fontStyle: 'bold',
      stroke: '#ffffff',
      strokeThickness: 3,
    });
    hint.setOrigin(0.5);
    hint.setDepth(9);
    this.addObj(hint);
    this.scene.tweens.add({
      targets: hint,
      alpha: { from: 0, to: 1 },
      y: y + offsetY - 10,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
