import Phaser from 'phaser';
import { BasePage } from './BasePage';
import { audioManager } from '../managers/AudioManager';
import { AnimationSystem } from '../systems/AnimationSystem';
import { Character } from '../objects/Character';

export class TapCutscenePage extends BasePage {
  private anims!: AnimationSystem;
  private sceneKey = '';

  setup(): void {
    this.anims = new AnimationSystem(this.scene);
    this.sceneKey = this.config.scene ?? '';

    this.spawnCharacters();
    this.spawnItems();

    if (this.sceneKey === 'maleficent-curse') {
      this.setupMaleficent();
    } else if (this.sceneKey === 'true-loves-kiss') {
      this.setupKiss();
    }
  }

  private setupMaleficent(): void {
    const maleficent = this.getCharacter('maleficent');
    const aurora = this.getCharacter('aurora-baby');
    if (!maleficent) return;

    maleficent.setAlpha(0);
    maleficent.setEmotion('angry');

    this.scene.time.delayedCall(2500, () => {
      if (!maleficent.active) return;
      audioManager.playSfx('thunder');
      maleficent.setAlpha(1);
      maleficent.setScale(maleficent.scaleX * 0.1, maleficent.scaleY * 0.1);
      this.scene.tweens.add({
        targets: maleficent,
        scaleX: 1.15,
        scaleY: 1.15,
        duration: 500,
        ease: 'Back.easeOut',
      });
      this.anims.emitCircleParticles(maleficent.x, maleficent.y - 130, 'sparkle', 16, 120, 800);
      this.setEmotion('king', 'surprised');
      this.setEmotion('queen', 'surprised');
      aurora?.setEmotion('surprised');

      this.makeInteractive(maleficent, 180, 220, () => this.curseSequence(maleficent, aurora));
      this.showHint(maleficent.x, maleficent.y, 'Tap Maleficent!', -30);
    });
  }

  private curseSequence(maleficent: Character, aurora?: Character): void {
    if (this.completed) return;
    audioManager.playSfx('curse');
    maleficent.wave();

    this.anims.emitCircleParticles(maleficent.x - 20, maleficent.y - 150, 'sparkle', 14, 100, 700);

    const ball = this.addObj(this.scene.add.circle(maleficent.x - 30, maleficent.y - 160, 14, 0x6a1b9a, 1));
    ball.setDepth(9);

    this.scene.tweens.add({
      targets: ball,
      scaleX: 2.2,
      scaleY: 2.2,
      duration: 900,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: 1,
    });

    this.scene.tweens.add({
      targets: ball,
      x: aurora ? aurora.x : this.scene.scale.width / 2,
      y: aurora ? aurora.y - 130 : this.scene.scale.height * 0.4,
      duration: 1400,
      ease: 'Quad.easeIn',
      onComplete: () => {
        audioManager.playSfx('magic');
        this.anims.emitCircleParticles(ball.x, ball.y, 'sparkle', 20, 140, 900);
        ball.destroy();
        this.scene.tweens.add({
          targets: this.getCharacter('aurora-baby'),
          alpha: 0.75,
          duration: 500,
          yoyo: true,
          repeat: 3,
        });

        const curseText = this.addObj(
          this.scene.add.text(maleficent.x, maleficent.y - 200, '"A curse!"', {
            fontSize: '42px',
            color: '#c5e1a5',
            fontStyle: 'bold',
            stroke: '#1a237e',
            strokeThickness: 6,
          }),
        );
        curseText.setOrigin(0.5);
        curseText.setDepth(10);
        curseText.setScale(0);
        this.scene.tweens.add({
          targets: curseText,
          scaleX: 1.2,
          scaleY: 1.2,
          alpha: { from: 1, to: 0 },
          duration: 1200,
          ease: 'Back.easeOut',
          onComplete: () => curseText.destroy(),
        });

        this.scene.time.delayedCall(1500, () => this.complete());
      },
    });
  }

  private setupKiss(): void {
    const aurora = this.getCharacter('aurora');
    const phillip = this.getCharacter('phillip');
    const heart = this.getItem('heart');
    if (!aurora || !phillip || !heart) return;

    aurora.setEmotion('sleepy');
    phillip.setEmotion('neutral');
    phillip.setAlpha(0);

    this.scene.tweens.add({
      targets: phillip,
      alpha: 1,
      x: phillip.x - 40,
      duration: 800,
    });

    this.anims.pulse(heart, 1.25, 700);
    this.makeInteractive(heart, 100, 100, () => this.kissSequence(aurora, phillip, heart));
    this.showHint(heart.x, heart.y, 'Tap the heart!', -20);
  }

  private kissSequence(aurora: Character, phillip: Character, heart: Phaser.GameObjects.Container): void {
    if (this.completed) return;
    audioManager.playSfx('heart');

    const midX = (aurora.x + phillip.x) / 2;
    this.scene.tweens.add({
      targets: phillip,
      x: aurora.x - 60,
      duration: 900,
      ease: 'Quad.easeInOut',
    });
    this.scene.tweens.add({
      targets: heart,
      x: midX,
      y: aurora.y - 180,
      scaleX: 1.6,
      scaleY: 1.6,
      duration: 700,
      ease: 'Back.easeOut',
    });

    this.scene.time.delayedCall(800, () => {
      audioManager.playSfx('kiss');
      heart.setVisible(false);
      this.anims.emitCircleParticles(midX, aurora.y - 160, 'heart', 14, 130, 800);
      this.anims.emitCircleParticles(aurora.x, aurora.y - 120, 'sparkle', 24, 160, 1000);
      audioManager.playSfx('magic');

      this.scene.tweens.add({
        targets: aurora,
        alpha: 1,
        duration: 200,
      });

      this.scene.time.delayedCall(500, () => {
        aurora.setEmotion('happy');
        aurora.bounce(24, 500);
        this.showCheer('The curse is broken!', aurora.x, aurora.y - 220);
        this.scene.time.delayedCall(1200, () => this.complete());
      });
    });
  }
}
