import Phaser from 'phaser';

export class NextButton extends Phaser.GameObjects.Container {
  private shown = false;

  constructor(scene: Phaser.Scene, onClick: () => void) {
    super(scene, scene.scale.width - 250, scene.scale.height - 150);

    const glow = scene.add.graphics();
    glow.fillStyle(0x4fc3f7, 0.5);
    glow.fillCircle(0, 0, 58);
    this.add(glow);

    const bg = scene.add.graphics();
    bg.fillStyle(0x4fc3f7, 1);
    bg.fillCircle(0, 0, 38);
    bg.fillStyle(0xffffff, 0.95);
    bg.fillTriangle(-10, -12, -10, 12, 14, 0);
    this.add(bg);

    const label = scene.add.text(0, 58, 'NEXT', {
      fontSize: '36px',
      color: '#0288d1',
      fontStyle: 'bold',
    });
    label.setOrigin(0.5);
    this.add(label);

    this.setSize(130, 130);
    this.setDepth(8);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => {
      if (this.shown) onClick();
    });

    scene.tweens.add({
      targets: glow,
      alpha: { from: 0.4, to: 1 },
      scaleX: { from: 1, to: 1.7 },
      scaleY: { from: 1, to: 1.7 },
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    scene.tweens.add({
      targets: this,
      y: this.y - 6,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.setAlpha(0);
    this.setVisible(false);
    scene.add.existing(this);
  }

  show(): void {
    if (this.shown) return;
    this.shown = true;
    this.setVisible(true);
    this.setScale(0);
    this.setAlpha(0);
    this.scene.tweens.add({
      targets: this,
      scaleX: 1,
      scaleY: 1,
      alpha: 1,
      duration: 400,
      ease: 'Back.easeOut',
    });
  }

  hide(): void {
    this.shown = false;
    this.setVisible(false);
    this.setAlpha(0);
  }

  isShown(): boolean {
    return this.shown;
  }
}
