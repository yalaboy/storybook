import Phaser from 'phaser';

export interface ButtonOptions {
  x: number;
  y: number;
  text: string;
  width: number;
  height: number;
  color?: number;
  fontSize?: string;
  radius?: number;
  onPress: () => void;
}

export class Button extends Phaser.GameObjects.Container {
  private label!: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, opts: ButtonOptions) {
    super(scene, opts.x, opts.y);
    const {
      text,
      width,
      height,
      color = 0xbcaaa4,
      fontSize = '24px',
      radius = 16,
      onPress,
    } = opts;

    const bg = scene.add.graphics();
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
    bg.lineStyle(3, 0xffffff, 0.8);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);
    this.add(bg);

    this.label = scene.add.text(0, 0, text, {
      fontSize,
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.label.setOrigin(0.5);
    this.add(this.label);

    this.setSize(width, height);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => {
      scene.tweens.add({
        targets: this,
        scaleX: 0.9,
        scaleY: 0.9,
        duration: 80,
        yoyo: true,
      });
      onPress();
    });

    scene.add.existing(this);
  }

  setText(text: string): void {
    this.label.setText(text);
  }
}
