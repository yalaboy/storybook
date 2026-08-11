import Phaser from 'phaser';

export class ProgressBar extends Phaser.GameObjects.Container {
  private fill!: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, x: number, y: number, width: number, height: number) {
    super(scene, x, y);

    const bg = scene.add.graphics();
    bg.fillStyle(0xffffff, 0.9);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, height / 2);
    bg.lineStyle(2, 0x90caf9, 1);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, height / 2);
    this.add(bg);

    this.fill = scene.add.graphics();
    this.add(this.fill);

    this.setProgress(1, 1, 0);
    scene.add.existing(this);
  }

  setProgress(current: number, total: number, width: number): void {
    this.fill.clear();
    const ratio = Math.max(0, Math.min(1, (current - 1) / Math.max(1, total - 1)));
    const w = width * ratio;
    if (w > 2) {
      this.fill.fillStyle(0x64b5f6, 1);
      this.fill.fillRoundedRect(-width / 2, -12, w, 24, 12);
    }
  }
}
