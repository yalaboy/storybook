import Phaser from 'phaser';
import { BasePage } from './BasePage';
import { audioManager } from '../managers/AudioManager';
import { AnimationSystem } from '../systems/AnimationSystem';
import { distance } from '../utils/MathUtils';
import { Character } from '../objects/Character';

export class SleepPage extends BasePage {
  private anims!: AnimationSystem;
  private asleep = new Set<string>();
  private lastParticle = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private allAsleep = false;
  private completedFinal = false;
  private onMove: ((p: Phaser.Input.Pointer) => void) | null = null;
  private onUp: (() => void) | null = null;

  setup(): void {
    this.anims = new AnimationSystem(this.scene);

    this.spawnCharacters();
    this.spawnItems();

    const aurora = this.getCharacter('aurora');
    aurora?.setEmotion('sleepy');

    this.showHint(this.scene.scale.width / 2, this.scene.scale.height * 0.35, 'Swipe magic over everyone!');

    this.onMove = (pointer: Phaser.Input.Pointer) => {
      this.handleMove(pointer);
    };
    this.onUp = () => {
      this.handleUp();
    };
    this.scene.input.on('pointermove', this.onMove);
    this.scene.input.on('pointerup', this.onUp);
  }

  exit(): void {
    if (this.onMove) this.scene.input.off('pointermove', this.onMove);
    if (this.onUp) this.scene.input.off('pointerup', this.onUp);
    super.exit();
  }

  private handleMove(pointer: Phaser.Input.Pointer): void {
    if (this.completed) return;
    if (!pointer.isDown) return;

    const now = this.scene.time.now;
    if (now - this.lastParticle > 40) {
      this.lastParticle = now;
      this.anims.emitCircleParticles(pointer.x, pointer.y, 'sparkle', 2, 40, 400);
      audioManager.playSfx('sparkle', 0.3);
    }

    const targets = ['king', 'queen', 'soldier', 'chef'];
    for (const id of targets) {
      if (this.asleep.has(id)) continue;
      const char = this.getCharacter(id);
      if (!char) continue;
      if (distance(pointer.x, pointer.y, char.x, char.y - 80) < 110) {
        this.putToSleep(id, char);
      }
    }
  }

  private handleUp(): void {
    const { x, y } = this.scene.input.activePointer;
    if (this.allAsleep && !this.completedFinal) {
      const swiped = Math.abs(x - this.lastPointerX) + Math.abs(y - this.lastPointerY);
      if (swiped > 500) {
        this.completedFinal = true;
        this.castleSleeps();
      }
    }
  }

  private putToSleep(id: string, char: Character): void {
    this.asleep.add(id);
    audioManager.playSfx('snore');
    char.setEmotion('sleepy');
    char.shake(3, 600);
    this.scene.tweens.add({
      targets: char,
      alpha: 0.85,
      angle: -4,
      duration: 800,
    });
    this.showZzz(char.x, char.y - 150);

    if (this.asleep.size >= 4) {
      this.allAsleep = true;
      audioManager.playSfx('yawn');
      this.lastPointerX = this.scene.input.activePointer.x;
      this.lastPointerY = this.scene.input.activePointer.y;
      this.showHint(this.scene.scale.width / 2, this.scene.scale.height * 0.25, 'Swipe across the whole castle!');
    }
  }

  private showZzz(x: number, y: number): void {
    const z1 = this.addObj(
      this.scene.add.text(x + 20, y, 'z', { fontSize: '28px', color: '#90caf9', fontStyle: 'bold' }),
    );
    z1.setOrigin(0.5);
    z1.setDepth(9);
    this.scene.tweens.add({
      targets: z1,
      x: z1.x + 30,
      y: z1.y - 30,
      alpha: 0,
      duration: 1400,
      onComplete: () => z1.destroy(),
    });
    const z2 = this.addObj(
      this.scene.add.text(x + 10, y + 10, 'Z', { fontSize: '22px', color: '#90caf9', fontStyle: 'bold' }),
    );
    z2.setOrigin(0.5);
    z2.setDepth(9);
    this.scene.tweens.add({
      targets: z2,
      x: z2.x + 20,
      y: z2.y - 20,
      alpha: 0,
      duration: 1100,
      onComplete: () => z2.destroy(),
    });
  }

  private castleSleeps(): void {
    audioManager.playSfx('snore');
    this.showCheer('Shhh... the whole kingdom is asleep!');

    const overlay = this.addObj(this.scene.add.rectangle(0, 0, 0, 0, 0x1a237e, 0));
    overlay.setSize(this.scene.scale.width, this.scene.scale.height);
    overlay.setOrigin(0);
    overlay.setDepth(6);
    this.scene.tweens.add({ targets: overlay, alpha: 0.4, duration: 1200 });

    for (const id of ['king', 'queen', 'soldier', 'chef']) {
      const char = this.getCharacter(id);
      if (char) {
        this.showZzz(char.x, char.y - 170);
      }
    }

    this.scene.time.delayedCall(1500, () => this.complete());
  }
}
