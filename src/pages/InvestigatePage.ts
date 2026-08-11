import Phaser from 'phaser';
import { BasePage } from './BasePage';
import { audioManager } from '../managers/AudioManager';
import { AnimationSystem } from '../systems/AnimationSystem';

export class InvestigatePage extends BasePage {
  private anims!: AnimationSystem;
  private explored = new Set<string>();
  private revealed = false;

  setup(): void {
    this.anims = new AnimationSystem(this.scene);

    this.spawnCharacters();
    this.spawnItems();

    const wheel = this.getItem('spinning-wheel');
    if (wheel) {
      wheel.setVisible(false);
    }

    const curtain = this.getItem('curtain');
    if (curtain) {
      this.makeInteractive(curtain, 180, 200, () => this.open('curtain'));
      this.scene.input.setDraggable(curtain);
      curtain.on('dragend', () => this.open('curtain'));
    }

    const door = this.getItem('door');
    if (door) {
      this.makeInteractive(door, 150, 220, () => this.open('door'));
    }

    const chest = this.getItem('chest');
    if (chest) {
      this.makeInteractive(chest, 120, 120, () => this.open('chest'));
    }

    this.showHint(this.scene.scale.width / 2, this.scene.scale.height * 0.35, 'Open the curtain, door and chest!');
  }

  private open(id: string): void {
    if (this.completed || this.explored.has(id)) return;
    this.explored.add(id);
    audioManager.playSfx('whoosh');

    const obj = this.getItem(id);
    if (!obj) {
      this.checkReveal();
      return;
    }

    if (id === 'curtain') {
      this.scene.tweens.add({
        targets: obj,
        x: obj.x + 150,
        alpha: 0.5,
        duration: 600,
        ease: 'Quad.easeOut',
      });
    } else if (id === 'door') {
      this.scene.tweens.add({
        targets: obj,
        scaleX: 0.25,
        duration: 600,
        ease: 'Back.easeIn',
      });
    } else if (id === 'chest') {
      audioManager.playSfx('ding');
      this.anims.bounce(obj, 18, 500);
      this.anims.emitCircleParticles(obj.x, obj.y - 30, 'sparkle', 10, 70, 500);
    }

    this.scene.time.delayedCall(700, () => this.checkReveal());
  }

  private checkReveal(): void {
    if (this.explored.size >= 3 && !this.revealed) {
      this.revealWheel();
    }
  }

  private revealWheel(): void {
    this.revealed = true;
    const wheel = this.getItem('spinning-wheel');
    const aurora = this.getCharacter('aurora');
    if (!wheel || !aurora) {
      this.complete();
      return;
    }

    audioManager.playSfx('magic');
    wheel.setVisible(true);
    this.anims.popIn(wheel);
    this.anims.emitCircleParticles(wheel.x, wheel.y, 'sparkle', 16, 120, 800);

    this.scene.tweens.add({
      targets: wheel,
      angle: 360,
      duration: 2000,
      repeat: -1,
      ease: 'Linear',
    });

    this.scene.tweens.add({
      targets: aurora,
      x: wheel.x - 60,
      duration: 1800,
      ease: 'Sine.easeInOut',
    });

    this.scene.time.delayedCall(1900, () => {
      aurora.setEmotion('surprised');
      this.makeInteractive(wheel, 130, 170, () => this.tapWheel(wheel));
      this.showHint(wheel.x, wheel.y, 'Tap the wheel!', 60);
    });
  }

  private tapWheel(wheel: Phaser.GameObjects.Container): void {
    if (this.completed) return;
    this.scene.tweens.killTweensOf(wheel);
    wheel.setAngle(0);
    audioManager.playSfx('magic');
    this.anims.emitCircleParticles(wheel.x, wheel.y, 'sparkle', 20, 140, 900);
    this.showCheer('Found it!', wheel.x, wheel.y - 80);
    this.scene.time.delayedCall(900, () => this.complete());
  }
}
