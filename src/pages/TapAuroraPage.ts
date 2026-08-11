import { BasePage } from './BasePage';
import { audioManager } from '../managers/AudioManager';
import { AnimationSystem } from '../systems/AnimationSystem';
import { Character } from '../objects/Character';

export class TapAuroraPage extends BasePage {
  private anims!: AnimationSystem;
  private tapCount = 0;
  private needed = 3;

  setup(): void {
    this.anims = new AnimationSystem(this.scene);
    this.needed = this.config.taps ?? 3;

    this.spawnCharacters();
    this.spawnItems();

    const aurora = this.getCharacter('aurora-baby');
    if (aurora) {
      this.makeInteractive(aurora, 180, 200, () => this.tapAurora(aurora));
    }

    const king = this.getCharacter('king');
    if (king) {
      this.makeInteractive(king, 140, 200, () => {
        audioManager.playSfx('pop');
        king.wave();
        king.setEmotion('happy');
      });
    }

    const queen = this.getCharacter('queen');
    if (queen) {
      this.makeInteractive(queen, 140, 200, () => {
        audioManager.playSfx('pop');
        queen.setEmotion('happy');
      });
    }

    this.getCharacter('king')?.setEmotion('neutral');
    this.getCharacter('queen')?.setEmotion('neutral');

    for (const [id, flower] of this.itemObjs) {
      if (id.startsWith('flower')) {
        this.makeInteractive(flower, 80, 80, () => {
          audioManager.playSfx('sprinkle');
          this.anims.bounce(flower, 12, 300);
          this.anims.emitCircleParticles(flower.x, flower.y, 'sparkle', 5, 50, 400);
        });
      }
    }

    const auroraCenter = aurora ?? this.scene.add.text(0, 0, '');
    this.showHint(auroraCenter.x, auroraCenter.y, 'Tap Aurora!', -40);
  }

  private tapAurora(aurora: Character): void {
    if (this.completed) return;
    this.tapCount += 1;

    aurora.squash();
    audioManager.playSfx('giggle');
    this.anims.emitCircleParticles(aurora.x, aurora.y - 60, 'sparkle', 8, 80, 500);

    const queen = this.getCharacter('queen');
    const king = this.getCharacter('king');
    queen?.setEmotion('happy');
    queen?.bounce();
    king?.wave();

    if (this.tapCount >= this.needed) {
      this.showCheer('Giggle!', aurora.x, aurora.y - 120);
      this.setEmotion('aurora-baby', 'happy');
      this.scene.time.delayedCall(300, () => this.complete());
    }
  }
}
