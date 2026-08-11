import Phaser from 'phaser';
import { BasePage } from './BasePage';
import { audioManager } from '../managers/AudioManager';
import { AnimationSystem } from '../systems/AnimationSystem';
import { Character } from '../objects/Character';

const FAIRY_COLORS: Record<string, number> = {
  'fairy-1': 0x64b5f6,
  'fairy-2': 0xf48fb1,
  'fairy-3': 0xffd54f,
};

export class CounterCursePage extends BasePage {
  private anims!: AnimationSystem;
  private casted = new Set<string>();
  private curseText!: Phaser.GameObjects.Text;
  private curseSoftened = false;

  setup(): void {
    this.anims = new AnimationSystem(this.scene);

    this.spawnCharacters();
    this.spawnItems();

    const cloud = this.getItem('curse-cloud');
    if (cloud) {
      this.curseText = this.addObj(
        this.scene.add.text(cloud.x, cloud.y + 70, 'Death', {
          fontSize: '30px',
          color: '#ef9a9a',
          fontStyle: 'bold',
          stroke: '#1a237e',
          strokeThickness: 4,
        }),
      );
      this.curseText.setOrigin(0.5);
      this.curseText.setDepth(9);
    }

    for (const id of Object.keys(FAIRY_COLORS)) {
      const fairy = this.getCharacter(id);
      if (fairy) {
        this.makeInteractive(fairy, 120, 160, () => this.cast(id, fairy));
      }
    }

    this.setEmotion('aurora-baby', 'sleepy');
    this.showHint(this.scene.scale.width / 2, this.scene.scale.height * 0.4, 'Tap each fairy!');
  }

  private cast(id: string, fairy: Character): void {
    if (this.casted.has(id) || this.completed) return;
    this.casted.add(id);

    const color = FAIRY_COLORS[id] ?? 0xffffff;
    audioManager.playSfx('magic');
    fairy.setEmotion('excited');
    this.anims.emitCircleParticles(fairy.x, fairy.y - 130, 'white', 10, 90, 600, color);

    const cloud = this.getItem('curse-cloud');
    if (!cloud) return;

    const streak = this.addObj(this.scene.add.circle(fairy.x, fairy.y - 140, 12, color, 1));
    streak.setDepth(9);
    this.scene.tweens.add({
      targets: streak,
      x: cloud.x,
      y: cloud.y,
      duration: 700,
      ease: 'Quad.easeIn',
      onComplete: () => {
        streak.destroy();
        this.anims.emitCircleParticles(cloud.x, cloud.y, 'white', 10, 70, 500, color);
      },
    });

    if (this.casted.size >= 3) {
      this.combineMagic();
    }
  }

  private combineMagic(): void {
    if (this.completed || this.curseSoftened) return;
    this.curseSoftened = true;

    audioManager.playSfx('chime');
    this.showCheer('Not death — true love\u2019s kiss!');

    const cloud = this.getItem('curse-cloud');
    if (cloud) {
      this.scene.tweens.add({
        targets: cloud,
        alpha: 0.55,
        scaleX: 1.5,
        scaleY: 1.5,
        duration: 1200,
        ease: 'Sine.easeInOut',
        yoyo: true,
        repeat: -1,
      });
    }

    if (this.curseText) {
      this.curseText.setText('Deep sleep until true love\u2019s kiss');
      this.curseText.setFontSize(24);
      this.curseText.setColor('#fff59d');
      this.curseText.setStroke('#5d4037', 4);
      this.scene.tweens.add({
        targets: this.curseText,
        scaleX: { from: 0, to: 1 },
        scaleY: { from: 0, to: 1 },
        duration: 500,
        ease: 'Back.easeOut',
      });
    }

    for (const id of Object.keys(FAIRY_COLORS)) {
      const fairy = this.getCharacter(id);
      if (fairy) {
        fairy.setEmotion('happy');
        fairy.bounce();
      }
    }

    this.scene.time.delayedCall(1600, () => this.complete());
  }
}
