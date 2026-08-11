import Phaser from 'phaser';
import { BasePage } from './BasePage';
import { audioManager } from '../managers/AudioManager';
import { AnimationSystem } from '../systems/AnimationSystem';

export class CelebrationPage extends BasePage {
  private anims!: AnimationSystem;
  private interacted = new Set<string>();
  private needed = 6;
  private onMove: ((p: Phaser.Input.Pointer) => void) | null = null;
  private swipeDistance = 0;
  private lastSwipeX = 0;
  private lastSwipeY = 0;

  setup(): void {
    this.anims = new AnimationSystem(this.scene);
    this.needed = this.config.taps ?? 6;

    this.spawnCharacters();
    this.spawnItems();

    const aurora = this.getCharacter('aurora');
    if (aurora) {
      this.makeInteractive(aurora, 150, 190, () => {
        audioManager.playSfx('giggle');
        aurora.setEmotion('happy');
        aurora.wave();
        this.register('aurora');
      });
    }

    const phillip = this.getCharacter('phillip');
    if (phillip) {
      this.makeInteractive(phillip, 150, 190, () => {
        audioManager.playSfx('cheer');
        phillip.setEmotion('happy');
        phillip.wave();
        this.register('phillip');
      });
    }

    for (const id of ['fairy-1', 'fairy-2', 'fairy-3']) {
      const fairy = this.getCharacter(id);
      if (fairy) {
        this.makeInteractive(fairy, 110, 150, () => this.tapFairy(id));
      }
    }

    for (const [id, obj] of this.itemObjs) {
      const item = this.itemsConfig.find((i) => i.id === id);
      if (!item?.interactive) continue;
      if (item.behavior === 'fly') {
        this.makeInteractive(obj, 80, 120, () => this.tapBalloon(id));
      } else if (item.behavior === 'firework') {
        this.makeInteractive(obj, 80, 80, () => this.tapFirework(id));
      }
    }

    this.onMove = (pointer: Phaser.Input.Pointer) => {
      this.handleSwipe(pointer);
    };
    this.scene.input.on('pointermove', this.onMove);

    this.showHint(this.scene.scale.width / 2, this.scene.scale.height * 0.35, 'Tap and swipe to celebrate!');
  }

  private tapFairy(id: string): void {
    const fairy = this.getCharacter(id);
    const aurora = this.getCharacter('aurora');
    if (!fairy || !aurora) return;
    audioManager.playSfx('sparkle');
    fairy.setEmotion('excited');
    const offset = { x: aurora.x + Phaser.Math.Between(-140, 140), y: aurora.y - Phaser.Math.Between(120, 200) };
    this.scene.tweens.add({
      targets: fairy,
      x: offset.x,
      y: offset.y,
      duration: 900,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: 1,
    });
    this.anims.emitCircleParticles(aurora.x, aurora.y - 120, 'sparkle', 12, 100, 700);
    this.register(id);
  }

  private tapBalloon(id: string): void {
    const balloon = this.getItem(id);
    if (!balloon) return;
    audioManager.playSfx('whoosh');
    this.scene.tweens.add({
      targets: balloon,
      y: balloon.y - 260,
      alpha: 0,
      duration: 1400,
      ease: 'Quad.easeIn',
    });
    this.register(id);
  }

  private tapFirework(id: string): void {
    const star = this.getItem(id);
    if (!star) return;
    audioManager.playSfx('magic');
    this.anims.emitCircleParticles(star.x, star.y - 40, 'star', 16, 200, 900);
    this.anims.emitCircleParticles(star.x, star.y - 40, 'sparkle', 20, 160, 800);
    this.register(id);
  }

  private handleSwipe(pointer: Phaser.Input.Pointer): void {
    if (this.completed || !pointer.isDown) return;
    this.swipeDistance += Math.abs(pointer.x - this.lastSwipeX) + Math.abs(pointer.y - this.lastSwipeY);
    this.lastSwipeX = pointer.x;
    this.lastSwipeY = pointer.y;
    if (this.swipeDistance > 40) {
      this.swipeDistance = 0;
      this.anims.emitCircleParticles(pointer.x, pointer.y, 'confetti', 6, 120, 800);
      this.register('swipe');
    }
  }

  private register(id: string): void {
    if (this.completed) return;
    this.interacted.add(id);
    if (this.interacted.size >= this.needed) {
      this.everyoneGathers();
    }
  }

  private everyoneGathers(): void {
    if (this.completed) return;
    this.completed = true;
    audioManager.playSfx('fanfare');

    const { width, height } = this.scene.scale;
    const centerX = width / 2;
    const groundY = height * 0.88;

    const layout: Array<[string, number]> = [
      ['king', centerX - 260],
      ['queen', centerX + 260],
      ['aurora', centerX - 90],
      ['phillip', centerX + 90],
    ];
    for (const [id, x] of layout) {
      const char = this.getCharacter(id);
      if (char) {
        char.setEmotion('excited');
        this.scene.tweens.add({ targets: char, x, y: groundY, duration: 1000, ease: 'Back.easeOut' });
      }
    }

    for (const [i, id] of ['fairy-1', 'fairy-2', 'fairy-3'].entries()) {
      const fairy = this.getCharacter(id);
      if (fairy) {
        this.scene.tweens.add({
          targets: fairy,
          x: centerX - 160 + i * 160,
          y: groundY - 260,
          duration: 1000,
          ease: 'Sine.easeInOut',
        });
      }
    }

    this.timeEvent = this.scene.time.addEvent({
      delay: 300,
      repeat: 6,
      callback: () => {
        this.anims.emitCircleParticles(
          Phaser.Math.Between(80, width - 80),
          Phaser.Math.Between(40, height * 0.6),
          'confetti',
          12,
          180,
          1400,
        );
      },
    });

    this.showCheer('Happily ever after!');
    this.scene.time.delayedCall(2200, () => this.complete());
  }

  private timeEvent: Phaser.Time.TimerEvent | null = null;

  exit(): void {
    this.timeEvent?.remove();
    super.exit();
  }
}
