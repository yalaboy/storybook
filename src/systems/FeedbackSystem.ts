import Phaser from 'phaser';
import { AnimationSystem } from './AnimationSystem';
import { audioManager } from '../managers/AudioManager';

export interface FeedbackOptions {
  sound?: string;
  particles?: string;
  target?: Phaser.GameObjects.GameObject;
  particleX?: number;
  particleY?: number;
}

export class FeedbackSystem {
  private animations: AnimationSystem;

  constructor(scene: Phaser.Scene) {
    this.animations = new AnimationSystem(scene);
  }

  playFeedback(scene: Phaser.Scene, options: FeedbackOptions): void {
    const {
      sound,
      particles,
      target,
      particleX = scene.scale.width / 2,
      particleY = scene.scale.height / 2,
    } = options;

    if (target) {
      this.animations.squash(target);
    }

    if (sound) {
      audioManager.playSfx(sound);
    }

    if (particles) {
      this.animations.emitCircleParticles(particleX, particleY, particles, 8, 80, 600);
    }
  }

  playCelebration(
    scene: Phaser.Scene,
    x: number,
    y: number,
    particles: string,
  ): void {
    this.animations.emitCircleParticles(x, y, particles, 30, 200, 1200);
    audioManager.playSfx('fanfare');
  }

  getAnimations(): AnimationSystem {
    return this.animations;
  }
}
