import { BasePage } from './BasePage';
import { audioManager } from '../managers/AudioManager';
import { AnimationSystem } from '../systems/AnimationSystem';

export class PartyPage extends BasePage {
  private anims!: AnimationSystem;
  private interacted = new Set<string>();
  private needed = 6;

  setup(): void {
    this.anims = new AnimationSystem(this.scene);
    this.needed = this.config.taps ?? 6;

    this.spawnCharacters();
    this.spawnItems();

    const behaviors = (id: string, behavior: string | undefined): (() => void) | null => {
      switch (behavior) {
        case 'sparkle':
          return () => this.tapCake(id);
        case 'open':
          return () => this.tapPresent(id);
        case 'fly':
          return () => this.tapBalloon(id);
        default:
          return null;
      }
    };

    for (const [id, obj] of this.itemObjs) {
      const item = this.itemsConfig.find((i) => i.id === id);
      if (!item?.interactive) continue;
      const behavior = behaviors(id, item.behavior);
      if (!behavior) continue;
      this.makeInteractive(obj, 120, 120, behavior);
    }

    for (const id of ['fairy-1', 'fairy-2', 'fairy-3']) {
      const fairy = this.getCharacter(id);
      if (fairy) {
        this.makeInteractive(fairy, 110, 150, () => this.tapFairy(id));
      }
    }

    this.showHint(this.scene.scale.width / 2, this.scene.scale.height * 0.4, 'Tap to celebrate!');
  }

  private tapCake(id: string): void {
    this.anims.squash(this.getItem(id)!);
    audioManager.playSfx('ding');
    const cake = this.getItem(id)!;
    this.anims.emitCircleParticles(cake.x, cake.y - 80, 'sparkle', 10, 90, 500);
    this.register(id);
  }

  private tapPresent(id: string): void {
    if (this.interacted.has(id)) return;
    const present = this.getItem(id);
    if (!present) return;
    audioManager.playSfx('magic');
    this.anims.bounce(present, 16, 500);
    this.anims.emitCircleParticles(present.x, present.y - 20, 'sparkle', 12, 100, 600);
    this.showCheer('A toy!', present.x, present.y - 70);
    this.register(id);
  }

  private tapBalloon(id: string): void {
    if (this.interacted.has(id)) return;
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

  private tapFairy(id: string): void {
    if (this.interacted.has(id)) return;
    const fairy = this.getCharacter(id);
    const aurora = this.getCharacter('aurora-baby');
    if (!fairy || !aurora) return;
    audioManager.playSfx('sparkle');
    fairy.setEmotion('excited');
    this.scene.tweens.add({
      targets: fairy,
      x: aurora.x + 70,
      y: aurora.y - 140,
      duration: 900,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: fairy,
          x: aurora.x - 70,
          y: aurora.y - 100,
          duration: 900,
          yoyo: true,
          repeat: 1,
          ease: 'Sine.easeInOut',
        });
      },
    });
    this.anims.emitCircleParticles(aurora.x, aurora.y - 80, 'sparkle', 12, 100, 600);
    this.register(id);
  }

  private register(id: string): void {
    if (this.completed) return;
    this.interacted.add(id);
    if (this.interacted.size >= this.needed) {
      this.fairiesGather();
    }
  }

  private fairiesGather(): void {
    const aurora = this.getCharacter('aurora-baby');
    if (!aurora) {
      this.complete();
      return;
    }
    audioManager.playSfx('chime');
    const positions = [
      { x: aurora.x - 90, y: aurora.y - 120 },
      { x: aurora.x, y: aurora.y - 170 },
      { x: aurora.x + 90, y: aurora.y - 120 },
    ];
    (['fairy-1', 'fairy-2', 'fairy-3'] as const).forEach((id, i) => {
      const fairy = this.getCharacter(id);
      if (!fairy) return;
      fairy.setEmotion('happy');
      this.scene.tweens.add({
        targets: fairy,
        x: positions[i].x,
        y: positions[i].y,
        duration: 800,
        ease: 'Back.easeOut',
      });
    });
    this.showCheer('Everyone loves Aurora!', aurora.x, aurora.y - 200);
    this.scene.time.delayedCall(1400, () => this.complete());
  }
}
