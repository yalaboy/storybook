import Phaser from 'phaser';

export type ItemId =
  | 'cake'
  | 'candle'
  | 'present'
  | 'balloon'
  | 'flower'
  | 'spinning-wheel'
  | 'curtain'
  | 'door'
  | 'chest'
  | 'bed'
  | 'heart'
  | 'curse-cloud'
  | 'crown'
  | 'star'
  | 'table'
  | 'throne'
  | 'fireplace';

const COLORS: Record<ItemId, number> = {
  cake: 0xf48fb1,
  candle: 0xffca28,
  present: 0x81c784,
  balloon: 0x64b5f6,
  flower: 0xf48fb1,
  'spinning-wheel': 0x8d6e63,
  curtain: 0x7e57c2,
  door: 0x8d6e63,
  chest: 0x6d4c41,
  bed: 0xa5d6a7,
  heart: 0xe53935,
  'curse-cloud': 0x37474f,
  crown: 0xffca28,
  star: 0xffd54f,
  table: 0x8d6e63,
  throne: 0x7e57c2,
  fireplace: 0x795548,
};

export function drawItem(
  scene: Phaser.Scene,
  id: ItemId,
  x: number,
  y: number,
  scale = 1,
): Phaser.GameObjects.Container {
  const container = scene.add.container(x, y);
  const g = scene.add.graphics();
  const color = COLORS[id] ?? 0xffffff;

  switch (id) {
    case 'cake': {
      g.fillStyle(0xefebe9, 1);
      g.fillRoundedRect(-70, -28, 140, 40, 10);
      g.fillStyle(0xf48fb1, 1);
      g.fillRoundedRect(-58, -50, 116, 34, 10);
      g.fillStyle(0xffb6c1, 1);
      g.fillRoundedRect(-46, -72, 92, 30, 10);
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(-46, -72, 92, 10, 5);
      for (const cx of [-30, 0, 30]) {
        g.fillStyle(0xffca28, 1);
        g.fillRoundedRect(cx - 4, -100, 8, 28, 4);
        g.fillStyle(0xff8a65, 1);
        g.fillCircle(cx, -102, 6);
        g.fillStyle(0xffee58, 1);
        g.fillCircle(cx, -104, 3);
      }
      g.fillStyle(0xe53935, 1);
      for (let i = -4; i <= 4; i++) {
        g.fillCircle(i * 12, -42, 3);
      }
      break;
    }
    case 'candle': {
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(-14, -16, 28, 34, 4);
      g.fillStyle(0xffd54f, 1);
      g.fillRoundedRect(-6, -22, 12, 10, 3);
      g.fillStyle(0xff8a65, 1);
      g.fillCircle(0, -24, 6);
      g.fillStyle(0xffee58, 1);
      g.fillCircle(0, -26, 3);
      break;
    }
    case 'present': {
      g.fillStyle(color, 1);
      g.fillRoundedRect(-36, -30, 72, 60, 8);
      g.fillStyle(0xffd54f, 1);
      g.fillRoundedRect(-38, -8, 76, 16, 5);
      g.fillStyle(0xe53935, 1);
      g.fillRoundedRect(-30, -44, 16, 22, 6);
      g.fillRoundedRect(14, -44, 16, 22, 6);
      break;
    }
    case 'balloon': {
      g.fillStyle(color, 1);
      g.fillCircle(0, -22, 24);
      g.fillStyle(0xffffff, 0.5);
      g.fillCircle(-7, -30, 7);
      g.lineStyle(2, 0x90a4ae, 1);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(4, 22);
      g.strokePath();
      break;
    }
    case 'flower': {
      g.fillStyle(0x66bb6a, 1);
      g.lineStyle(5, 0x66bb6a, 1);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -20);
      g.strokePath();
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        g.fillStyle(i % 2 === 0 ? 0xf48fb1 : 0xffffff, 1);
        g.fillCircle(Math.cos(angle) * 10, -34 + Math.sin(angle) * 10, 8);
      }
      g.fillStyle(0xffca28, 1);
      g.fillCircle(0, -34, 8);
      break;
    }
    case 'spinning-wheel': {
      // base
      g.fillStyle(0x6d4c41, 1);
      g.fillRoundedRect(-30, -34, 60, 10, 3);
      g.fillRoundedRect(-8, -24, 16, 24, 3);
      // wheel
      g.lineStyle(6, 0x8d6e63, 1);
      g.strokeCircle(0, -60, 34);
      g.lineStyle(3, 0xa1887f, 1);
      g.strokeCircle(0, -60, 24);
      g.lineStyle(3, 0x8d6e63, 1);
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        g.beginPath();
        g.moveTo(0, -60);
        g.lineTo(Math.cos(angle) * 34, -60 + Math.sin(angle) * 34);
        g.strokePath();
      }
      g.fillStyle(0x4e342e, 1);
      g.fillCircle(0, -60, 6);
      g.fillStyle(0x5d4037, 1);
      g.fillRoundedRect(-4, -26, 8, 12, 2);
      g.fillStyle(0xe0e0e0, 1);
      g.fillCircle(0, -26, 3);
      break;
    }
    case 'curtain': {
      g.fillStyle(0x7e57c2, 1);
      g.fillRoundedRect(-46, -70, 92, 140, 8);
      g.fillStyle(0x9575cd, 1);
      g.fillRoundedRect(-38, -62, 30, 124, 6);
      g.fillRoundedRect(8, -62, 30, 124, 6);
      g.fillStyle(0xffd54f, 1);
      g.fillRoundedRect(-50, -76, 100, 14, 6);
      break;
    }
    case 'door': {
      g.fillStyle(0x8d6e63, 1);
      g.fillRoundedRect(-50, -90, 100, 180, 10);
      g.fillStyle(0x6d4c41, 1);
      g.fillRoundedRect(-40, -80, 30, 160, 6);
      g.fillRoundedRect(10, -80, 30, 160, 6);
      g.fillStyle(0xffd54f, 1);
      g.fillCircle(36, 0, 5);
      break;
    }
    case 'chest': {
      g.fillStyle(0x6d4c41, 1);
      g.fillRoundedRect(-50, -40, 100, 60, 8);
      g.fillStyle(0x8d6e63, 1);
      g.fillRoundedRect(-50, -40, 100, 22, 8);
      g.fillStyle(0xffd54f, 1);
      g.fillRoundedRect(-8, -12, 16, 24, 4);
      g.fillRoundedRect(-50, -6, 100, 8, 4);
      break;
    }
    case 'bed': {
      g.fillStyle(0x8d6e63, 1);
      g.fillRoundedRect(-80, -6, 160, 24, 8);
      g.fillStyle(0xe1f5fe, 1);
      g.fillRoundedRect(-74, -26, 148, 26, 8);
      g.fillStyle(0xf48fb1, 1);
      g.fillRoundedRect(-74, -56, 148, 32, 8);
      g.fillStyle(0xffffff, 1);
      g.fillEllipse(-58, -56, 30, 10);
      g.fillStyle(0x90caf9, 1);
      g.fillRoundedRect(-82, -70, 14, 64, 6);
      break;
    }
    case 'heart': {
      g.fillStyle(0xe53935, 1);
      g.fillCircle(-12, -10, 13);
      g.fillCircle(12, -10, 13);
      g.fillTriangle(-24, -4, 24, -4, 0, 26);
      break;
    }
    case 'curse-cloud': {
      g.fillStyle(0x263238, 0.9);
      g.fillCircle(-28, -6, 20);
      g.fillCircle(0, -14, 24);
      g.fillCircle(28, -6, 20);
      g.fillCircle(0, -2, 22);
      g.fillStyle(0x1a237e, 0.35);
      g.fillEllipse(0, 14, 60, 12);
      break;
    }
    case 'crown': {
      g.fillStyle(0xffca28, 1);
      g.fillTriangle(-22, -16, -22, 16, -4, 4);
      g.fillTriangle(4, 4, 22, -16, 22, 16);
      g.fillRoundedRect(-24, 8, 48, 12, 4);
      g.fillStyle(0xe53935, 1);
      g.fillCircle(-14, -6, 3);
      g.fillCircle(14, -6, 3);
      break;
    }
    case 'star': {
      g.fillStyle(0xffd54f, 1);
      for (let i = 0; i < 5; i++) {
        const outer = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const inner = outer + Math.PI / 5;
        g.fillTriangle(
          Math.cos(outer) * 20,
          Math.sin(outer) * 20,
          Math.cos(inner) * 9,
          Math.sin(inner) * 9,
          0,
          0,
        );
      }
      break;
    }
    case 'table': {
      g.fillStyle(0x8d6e63, 1);
      g.fillRoundedRect(-120, -30, 240, 18, 8);
      g.fillStyle(0x6d4c41, 1);
      g.fillRoundedRect(-105, -12, 16, 40, 4);
      g.fillRoundedRect(89, -12, 16, 40, 4);
      break;
    }
    case 'throne': {
      g.fillStyle(0x7e57c2, 1);
      g.fillRoundedRect(-36, -70, 72, 100, 10);
      g.fillStyle(0xffd54f, 1);
      g.fillRoundedRect(-46, -20, 92, 14, 6);
      g.fillRoundedRect(-46, 0, 92, 14, 6);
      break;
    }
    case 'fireplace': {
      g.fillStyle(0x795548, 1);
      g.fillRoundedRect(-70, -90, 140, 120, 12);
      g.fillStyle(0x3e2723, 1);
      g.fillRoundedRect(-52, -72, 104, 96, 10);
      g.fillStyle(0xff8a65, 1);
      g.fillEllipse(0, -40, 46, 34);
      g.fillStyle(0xffca28, 1);
      g.fillEllipse(0, -46, 28, 22);
      g.fillStyle(0xffffff, 1);
      g.fillEllipse(-6, -50, 10, 12);
      break;
    }
    default: {
      g.fillStyle(color, 1);
      g.fillRoundedRect(-30, -30, 60, 60, 8);
      break;
    }
  }

  container.add(g);
  container.setScale(scale);
  return container;
}

export function getItemColors(): Record<ItemId, number> {
  return { ...COLORS };
}
