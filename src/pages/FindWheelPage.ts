import Phaser from 'phaser';
import { BasePage } from './BasePage';
import { audioManager } from '../managers/AudioManager';
import { AnimationSystem } from '../systems/AnimationSystem';
import { distance } from '../utils/MathUtils';
import { Character } from '../objects/Character';

interface WheelState {
  obj: Phaser.GameObjects.Container;
  alive: boolean;
  x: number;
  y: number;
}

export class FindWheelPage extends BasePage {
  private anims!: AnimationSystem;
  private wheels: WheelState[] = [];
  private aliveCount = 0;
  private onSceneTap: ((p: Phaser.Input.Pointer) => void) | null = null;

  setup(): void {
    this.anims = new AnimationSystem(this.scene);

    this.spawnCharacters();
    this.spawnItems();

    for (const [id, obj] of this.itemObjs) {
      if (!id.startsWith('spinning-wheel')) continue;
      const state: WheelState = { obj, alive: true, x: obj.x, y: obj.y };
      this.wheels.push(state);
      this.aliveCount += 1;
      this.makeInteractive(obj, 110, 150, () => this.destroyWheel(state));
    }

    this.onSceneTap = (pointer: Phaser.Input.Pointer) => {
      this.handleWrongTap(pointer.x, pointer.y);
    };
    this.scene.input.on('pointerdown', this.onSceneTap);

    this.showHint(this.scene.scale.width / 2, this.scene.scale.height * 0.35, 'Tap the spinning wheels!');
  }

  exit(): void {
    if (this.onSceneTap) {
      this.scene.input.off('pointerdown', this.onSceneTap);
    }
    super.exit();
  }

  private handleWrongTap(x: number, y: number): void {
    if (this.completed) return;
    for (const wheel of this.wheels) {
      if (wheel.alive && distance(x, y, wheel.x, wheel.y) < 70) {
        return;
      }
    }
    const nearest = this.wheels
      .filter((w) => w.alive)
      .sort((a, b) => distance(x, y, a.x, a.y) - distance(x, y, b.x, b.y))[0];
    if (!nearest) return;
    audioManager.playSfx('pop');
    this.anims.shake(nearest.obj, 6, 400);
  }

  private destroyWheel(state: WheelState): void {
    if (!state.alive || this.completed) return;
    state.alive = false;
    this.aliveCount -= 1;

    audioManager.playSfx('whoosh');
    this.anims.emitCircleParticles(state.x, state.y, 'white', 16, 130, 800, 0xff8a65);
    this.scene.time.delayedCall(150, () => {
      this.anims.emitCircleParticles(state.x, state.y - 20, 'sparkle', 8, 60, 500);
    });

    const soldier = this.nearestSoldier(state.x);
    if (soldier) {
      const origX = soldier.x;
      this.scene.tweens.add({
        targets: soldier,
        x: state.x,
        duration: 400,
        ease: 'Quad.easeInOut',
        onComplete: () => {
          soldier.bounce();
          state.obj.setVisible(false);
          this.scene.tweens.add({
            targets: soldier,
            x: origX,
            duration: 400,
            ease: 'Quad.easeInOut',
          });
        },
      });
    } else {
      state.obj.setVisible(false);
    }

    if (this.aliveCount <= 0) {
      this.kingdomCelebrates();
    }
  }

  private nearestSoldier(x: number): Character | undefined {
    const soldiers = ['soldier-1', 'soldier-2']
      .map((id) => this.getCharacter(id))
      .filter((c): c is Character => !!c);
    if (soldiers.length === 0) return undefined;
    return soldiers.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
  }

  private kingdomCelebrates(): void {
    if (this.completed) return;
    audioManager.playSfx('fanfare');

    const king = this.getCharacter('king');
    king?.setEmotion('excited');
    king?.jump();

    for (const id of ['soldier-1', 'soldier-2']) {
      const soldier = this.getCharacter(id);
      soldier?.setEmotion('happy');
      soldier?.bounce();
    }

    this.showCheer('The kingdom is safe!');
    this.anims.emitCircleParticles(this.scene.scale.width / 2, this.scene.scale.height * 0.4, 'confetti', 20, 180, 1200);

    this.scene.time.delayedCall(1400, () => this.complete());
  }
}
