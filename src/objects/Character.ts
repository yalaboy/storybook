import Phaser from 'phaser';
import type { EmotionType } from '../types/story';

export interface CharacterOptions {
  skin?: number;
  hair?: number;
  hairStyle?: 'short' | 'long' | 'bun' | 'none' | 'cap';
  outfit?: number;
  outfit2?: number;
  hat?: 'crown' | 'horn' | 'chef' | 'helmet' | 'none' | 'hood' | 'headband';
  wings?: boolean;
  cape?: boolean;
  staff?: boolean;
  beard?: boolean;
  legs?: 'bare' | 'pants' | 'dress' | 'tunic';
  ears?: 'round' | 'pointy' | 'none';
  gender?: 'f' | 'm';
  age?: 'adult' | 'child' | 'baby';
  sword?: boolean;
}

export class Character extends Phaser.GameObjects.Container {
  private faceLayer: Phaser.GameObjects.Graphics;
  private armLayer: Phaser.GameObjects.Graphics;
  private headY: number;
  private emotion: EmotionType = 'neutral';
  private bodyGraphics: Phaser.GameObjects.Graphics;
  private options: CharacterOptions;

  constructor(
    scene: Phaser.Scene,
    body: Phaser.GameObjects.Graphics,
    faceLayer: Phaser.GameObjects.Graphics,
    armLayer: Phaser.GameObjects.Graphics,
    headY: number,
    options: CharacterOptions,
  ) {
    super(scene, 0, 0);
    this.bodyGraphics = body;
    this.faceLayer = faceLayer;
    this.armLayer = armLayer;
    this.headY = headY;
    this.options = options;
    this.add(body);
    this.add(faceLayer);
    this.add(armLayer);
    scene.add.existing(this);
  }

  setEmotion(emotion: EmotionType): void {
    this.emotion = emotion;
    this.drawFace();
  }

  getEmotion(): EmotionType {
    return this.emotion;
  }

  private drawFace(): void {
    const g = this.faceLayer;
    g.clear();
    const headR = this.options.age === 'baby' ? 26 : 30;
    const headY = this.headY;
    const fx = 0;
    const fy = headY - headR * 0.1;
    const eyeY = fy - 2;
    const spacing = headR * 0.42;

    g.lineStyle(4, 0x4e342e, 1);

    const eyes = (draw: (x: number, y: number) => void) => {
      draw(fx - spacing, eyeY);
      draw(fx + spacing, eyeY);
    };

    switch (this.emotion) {
      case 'happy':
      case 'excited':
        eyes((x, y) => {
          g.beginPath();
          g.arc(x, y, 5, Math.PI, 0, false);
          g.strokePath();
        });
        g.fillStyle(0x7b1fa2, 1);
        g.beginPath();
        g.arc(fx, eyeY + 6, 6, 0, Math.PI, false);
        g.closePath();
        g.fillPath();
        break;
      case 'surprised':
        eyes((x, y) => {
          g.fillStyle(0xffffff, 1);
          g.fillCircle(x, y, 5);
          g.lineStyle(3, 0x4e342e, 1);
          g.strokeCircle(x, y, 5);
          g.fillStyle(0x4e342e, 1);
          g.fillCircle(x, y, 2);
        });
        g.lineStyle(4, 0x4e342e, 1);
        g.strokeCircle(fx, eyeY + 8, 4);
        break;
      case 'sleepy':
        eyes((x, y) => {
          g.beginPath();
          g.moveTo(x - 5, y);
          g.lineTo(x + 5, y);
          g.strokePath();
        });
        g.beginPath();
        g.arc(fx, eyeY + 8, 3, 0, Math.PI, false);
        g.strokePath();
        break;
      case 'sad':
        eyes((x, y) => {
          g.fillCircle(x, y, 3);
        });
        g.beginPath();
        g.arc(fx, eyeY + 8, 4, Math.PI, 0, false);
        g.strokePath();
        break;
      case 'angry':
        eyes((x, y) => {
          g.beginPath();
          g.moveTo(x - 5, y - 3);
          g.lineTo(x + 5, y + 1);
          g.strokePath();
          g.fillCircle(x, y + 3, 3);
        });
        g.beginPath();
        g.arc(fx, eyeY + 8, 4, 0, Math.PI, false);
        g.strokePath();
        break;
      case 'wink':
        g.fillCircle(fx - spacing, eyeY, 3);
        g.beginPath();
        g.arc(fx + spacing, eyeY, 5, Math.PI, 0, false);
        g.strokePath();
        g.beginPath();
        g.arc(fx, eyeY + 6, 6, 0, Math.PI, false);
        g.strokePath();
        break;
      default:
        eyes((x, y) => {
          g.fillStyle(0x4e342e, 1);
          g.fillCircle(x, y, 3);
        });
        g.beginPath();
        g.arc(fx, eyeY + 6, 5, 0.15 * Math.PI, 0.85 * Math.PI, false);
        g.strokePath();
        break;
    }
  }

  wave(): void {
    const origRotation = this.armLayer.rotation;
    this.scene.tweens.add({
      targets: this.armLayer,
      rotation: { from: origRotation, to: origRotation - 0.9 },
      duration: 250,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeInOut',
    });
  }

  bounce(intensity = 10, duration = 400): void {
    const origY = this.y;
    this.scene.tweens.add({
      targets: this,
      y: origY - intensity,
      duration: duration / 2,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  jump(): void {
    const origY = this.y;
    this.scene.tweens.add({
      targets: this,
      y: origY - 45,
      angle: { from: 0, to: 360 },
      duration: 600,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: this,
          y: origY,
          duration: 300,
          ease: 'Bounce.easeOut',
        });
      },
    });
  }

  shake(intensity = 4, duration = 300): void {
    const baseX = this.x;
    this.scene.tweens.add({
      targets: this,
      x: baseX + intensity,
      duration: 50,
      yoyo: true,
      repeat: Math.floor(duration / 100),
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.x = baseX;
      },
    });
  }

  faceDirection(dir: 'left' | 'right'): void {
    this.setScale(this.scaleX < 0 ? -Math.abs(this.scaleX) : Math.abs(this.scaleX));
    if (dir === 'left') {
      this.setScale(-Math.abs(this.scaleX));
    }
  }

  squash(): void {
    const sx = this.scaleX;
    const sy = this.scaleY;
    this.scene.tweens.add({
      targets: this,
      scaleX: sx * 1.15,
      scaleY: sy * 0.85,
      duration: 120,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  fadeOut(duration = 400, onComplete?: () => void): void {
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration,
      onComplete,
    });
  }

  fadeIn(duration = 400): void {
    this.setAlpha(0);
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration,
    });
  }

  destroyCharacter(): void {
    this.destroy();
  }
}
