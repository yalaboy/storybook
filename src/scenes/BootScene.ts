import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    this.createTextures();
    this.scene.start('TitleScene');
  }

  private createTextures(): void {
    const white = this.textures.createCanvas('white', 8, 8);
    const whiteCtx = white?.getContext();
    if (whiteCtx) {
      whiteCtx.fillStyle = '#ffffff';
      whiteCtx.beginPath();
      whiteCtx.arc(4, 4, 4, 0, Math.PI * 2);
      whiteCtx.fill();
      white?.refresh();
    }

    const sparkle = this.textures.createCanvas('sparkle', 16, 16);
    const sparkleCtx = sparkle?.getContext();
    if (sparkleCtx) {
      sparkleCtx.fillStyle = '#ffffff';
      sparkleCtx.beginPath();
      sparkleCtx.moveTo(8, 0);
      sparkleCtx.lineTo(10, 6);
      sparkleCtx.lineTo(16, 8);
      sparkleCtx.lineTo(10, 10);
      sparkleCtx.lineTo(8, 16);
      sparkleCtx.lineTo(6, 10);
      sparkleCtx.lineTo(0, 8);
      sparkleCtx.lineTo(6, 6);
      sparkleCtx.closePath();
      sparkleCtx.fill();
      sparkle?.refresh();
    }

    const confetti = this.textures.createCanvas('confetti', 12, 10);
    const confettiCtx = confetti?.getContext();
    if (confettiCtx) {
      confettiCtx.fillStyle = '#ffffff';
      confettiCtx.fillRect(1, 1, 10, 8);
      confetti?.refresh();
    }

    const star = this.textures.createCanvas('star', 20, 20);
    const starCtx = star?.getContext();
    if (starCtx) {
      starCtx.fillStyle = '#ffd54f';
      starCtx.beginPath();
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? 9 : 4;
        const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const x = 10 + Math.cos(angle) * radius;
        const y = 10 + Math.sin(angle) * radius;
        if (i === 0) starCtx.moveTo(x, y);
        else starCtx.lineTo(x, y);
      }
      starCtx.closePath();
      starCtx.fill();
      star?.refresh();
    }

    const heart = this.textures.createCanvas('heart', 20, 20);
    const heartCtx = heart?.getContext();
    if (heartCtx) {
      heartCtx.fillStyle = '#e53935';
      heartCtx.beginPath();
      heartCtx.moveTo(10, 18);
      heartCtx.bezierCurveTo(2, 12, 2, 4, 6, 4);
      heartCtx.bezierCurveTo(9, 4, 10, 8, 10, 8);
      heartCtx.bezierCurveTo(10, 8, 11, 4, 14, 4);
      heartCtx.bezierCurveTo(18, 4, 18, 12, 10, 18);
      heartCtx.closePath();
      heartCtx.fill();
      heart?.refresh();
    }
  }
}
