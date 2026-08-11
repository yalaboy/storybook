import Phaser from 'phaser';
import { BasePage } from './BasePage';
import { audioManager } from '../managers/AudioManager';
import { AnimationSystem } from '../systems/AnimationSystem';
import { Character } from '../objects/Character';

const MIN_X = 110;
const MAX_X = 560;
const GROUND_Y = 680;
const HITS_TO_WIN = 5;

export class DragonBattlePage extends BasePage {
  private anims!: AnimationSystem;
  private phillip!: Character;
  private dragon!: Character;
  private hits = 0;
  private jumping = false;
  private attacking = false;
  private defeated = false;
  private lastAttack = 0;
  private attackEvent: Phaser.Time.TimerEvent | null = null;
  private onDrag: ((p: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => void) | null = null;
  private onDown: ((p: Phaser.Input.Pointer) => void) | null = null;
  private onUp: (() => void) | null = null;
  private downY = 0;

  setup(): void {
    this.anims = new AnimationSystem(this.scene);

    this.spawnCharacters();

    this.phillip = this.getCharacter('phillip')!;
    this.dragon = this.getCharacter('dragon')!;
    const maleficent = this.getCharacter('maleficent');
    maleficent?.setEmotion('angry');
    maleficent?.setAlpha(0);

    this.phillip.setEmotion('neutral');
    this.dragon.setVisible(false);

    this.scene.input.setDraggable(this.phillip);
    this.onDrag = (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
      if (obj !== this.phillip) return;
      this.phillip.x = Phaser.Math.Clamp(this.phillip.x, MIN_X, MAX_X);
      this.phillip.y = GROUND_Y;
    };
    this.scene.input.on('drag', this.onDrag);

    this.makeInteractive(this.phillip, 130, 180, () => this.attack());

    this.onDown = (pointer: Phaser.Input.Pointer) => {
      this.downY = pointer.y;
    };
    this.onUp = () => {
      const { y } = this.scene.input.activePointer;
      if (this.downY - y > 60) {
        this.jump();
      }
    };
    this.scene.input.on('pointerdown', this.onDown);
    this.scene.input.on('pointerup', this.onUp);

    this.scene.time.delayedCall(1600, () => this.transform(maleficent));

    this.attackEvent = this.scene.time.addEvent({
      delay: 2000,
      loop: true,
      callback: () => this.dragonAttack(),
    });

    this.showHint(MAX_X, GROUND_Y - 60, 'Tap to attack!');
  }

  exit(): void {
    if (this.onDrag) this.scene.input.off('drag', this.onDrag);
    if (this.onDown) this.scene.input.off('pointerdown', this.onDown);
    if (this.onUp) this.scene.input.off('pointerup', this.onUp);
    if (this.attackEvent) this.attackEvent.remove();
    super.exit();
  }

  private transform(maleficent: Character | undefined): void {
    audioManager.playSfx('thunder');
    this.dragon.setVisible(true);
    this.dragon.setAlpha(0);
    this.scene.tweens.add({ targets: this.dragon, alpha: 1, duration: 800 });
    this.dragon.setScale(0.6);
    this.scene.tweens.add({
      targets: this.dragon,
      scaleX: 1.0,
      scaleY: 1.0,
      duration: 700,
      ease: 'Back.easeOut',
    });
    maleficent?.fadeOut(400);
    this.showCheer('A dragon!', this.dragon.x, this.dragon.y - 200);
  }

  private attack(): void {
    if (this.completed || this.defeated || this.attacking) return;
    const now = this.scene.time.now;
    if (now - this.lastAttack < 500) return;
    this.lastAttack = now;
    this.attacking = true;

    audioManager.playSfx('sword');
    this.phillip.wave();

    this.anims.emitCircleParticles(this.phillip.x + 40, this.phillip.y - 110, 'sparkle', 6, 70, 400, 0xffffff);

    this.scene.time.delayedCall(350, () => {
      this.attacking = false;
      this.hitDragon();
    });
  }

  private hitDragon(): void {
    if (this.completed || !this.dragon.visible) return;
    this.hits += 1;
    this.dragon.shake(8, 400);
    audioManager.playSfx('pop');
    this.anims.emitCircleParticles(this.dragon.x, this.dragon.y - 130, 'white', 10, 120, 600, 0xff5252);

    if (this.hits >= HITS_TO_WIN) {
      this.defeat();
    }
  }

  private jump(): void {
    if (this.completed || this.defeated || this.jumping) return;
    this.jumping = true;
    audioManager.playSfx('whoosh');
    this.scene.tweens.add({
      targets: this.phillip,
      y: GROUND_Y - 90,
      duration: 250,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: this.phillip,
          y: GROUND_Y,
          duration: 250,
          ease: 'Quad.easeIn',
          onComplete: () => {
            this.jumping = false;
          },
        });
      },
    });
  }

  private dragonAttack(): void {
    if (this.completed || this.defeated || !this.dragon.visible) return;
    audioManager.playSfx('fire');
    this.dragon.setEmotion('angry');

    const fireball = this.addObj(this.scene.add.circle(this.dragon.x - 70, this.dragon.y - 150, 12, 0xff5722, 1));
    fireball.setDepth(9);

    this.scene.tweens.add({
      targets: fireball,
      x: this.phillip.x,
      duration: 900,
      ease: 'Quad.easeIn',
      onComplete: () => {
        fireball.destroy();
        this.anims.emitCircleParticles(this.phillip.x, this.phillip.y - 90, 'white', 10, 100, 500, 0xff8a65);
        if (!this.jumping) {
          audioManager.playSfx('pop');
          this.scene.tweens.add({
            targets: this.phillip,
            x: Phaser.Math.Clamp(this.phillip.x - 35, MIN_X, MAX_X),
            duration: 250,
            yoyo: true,
            ease: 'Quad.easeOut',
          });
          this.phillip.setEmotion('surprised');
          this.scene.time.delayedCall(600, () => this.phillip.setEmotion('neutral'));
        }
      },
    });
  }

  private defeat(): void {
    if (this.completed || this.defeated) return;
    this.defeated = true;
    this.attackEvent?.remove();

    audioManager.playSfx('curse');
    this.dragon.fadeOut(700);
    this.anims.emitCircleParticles(this.dragon.x, this.dragon.y, 'sparkle', 24, 180, 1200);

    const maleficent = this.getCharacter('maleficent');
    if (maleficent) {
      maleficent.setAlpha(0);
      maleficent.setVisible(true);
      maleficent.setEmotion('sad');
      this.scene.tweens.add({
        targets: maleficent,
        alpha: 1,
        duration: 500,
        onComplete: () => {
          maleficent.fadeOut(700);
        },
      });
    }

    this.phillip.setEmotion('excited');
    this.phillip.jump();
    audioManager.playSfx('cheer');

    this.scene.time.delayedCall(800, () => {
      this.anims.emitCircleParticles(this.phillip.x, this.phillip.y - 130, 'sparkle', 24, 160, 1000, 0xffd54f);
      this.showCheer('You won!', this.phillip.x, this.phillip.y - 220);
    });

    this.scene.time.delayedCall(1800, () => this.complete());
  }
}
