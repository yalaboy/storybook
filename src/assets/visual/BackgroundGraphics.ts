import Phaser from 'phaser';

export type BackgroundKey =
  | 'castle-hall'
  | 'castle-dark'
  | 'kingdom'
  | 'castle-explore'
  | 'castle-bedroom'
  | 'castle-night'
  | 'battle-ground'
  | 'castle-bright'
  | 'castle-celebration'
  | 'title';

export function drawBackground(
  scene: Phaser.Scene,
  key: BackgroundKey,
  w: number,
  h: number,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();

  switch (key) {
    case 'castle-hall':
      drawHall(g, w, h, false);
      break;
    case 'castle-dark':
      drawHall(g, w, h, true);
      break;
    case 'kingdom':
      drawKingdom(g, w, h);
      break;
    case 'castle-explore':
      drawExplore(g, w, h);
      break;
    case 'castle-bedroom':
      drawBedroom(g, w, h, false);
      break;
    case 'castle-night':
      drawBedroom(g, w, h, true);
      break;
    case 'battle-ground':
      drawBattle(g, w, h);
      break;
    case 'castle-bright':
      drawBright(g, w, h);
      break;
    case 'castle-celebration':
      drawCelebration(g, w, h);
      break;
    case 'title':
      drawTitle(g, w, h);
      break;
    default:
      drawHall(g, w, h, false);
      break;
  }

  return g;
}

function drawHall(g: Phaser.GameObjects.Graphics, w: number, h: number, dark: boolean): void {
  const wall = dark ? 0x37474f : 0xe3f2fd;
  const wall2 = dark ? 0x263238 : 0xf8bbd0;
  const floor = dark ? 0x4e342e : 0xd7ccc8;
  const windowColor = dark ? 0x263238 : 0x90caf9;
  const banner = dark ? 0x6a1b9a : 0xec407a;

  g.fillStyle(wall, 1);
  g.fillRect(0, 0, w, h);
  g.fillStyle(wall2, 1);
  g.fillRect(0, 0, w, 90);

  // floor
  g.fillStyle(floor, 1);
  g.fillRect(0, h * 0.72, w, h * 0.28);
  g.lineStyle(2, dark ? 0x5d4037 : 0xbcaaa4, 0.6);
  for (let i = 0; i < 12; i++) {
    g.lineBetween(0, h * 0.72 + (i * h * 0.28) / 12, w, h * 0.72 + (i * h * 0.28) / 12);
  }

  // windows
  g.fillStyle(windowColor, 1);
  for (const wx of [w * 0.12, w * 0.5, w * 0.88]) {
    g.fillRoundedRect(wx - 60, 140, 120, 200, 10);
    g.lineStyle(6, dark ? 0x546e7a : 0xffffff, 1);
    g.strokeRoundedRect(wx - 60, 140, 120, 200, 10);
    g.lineBetween(wx, 140, wx, 340);
    g.lineBetween(wx - 60, 240, wx + 60, 240);
  }

  // banners
  g.fillStyle(banner, 1);
  for (const bx of [w * 0.32, w * 0.68]) {
    g.fillTriangle(bx - 14, 90, bx + 14, 90, bx, 160);
  }

  // chandelier
  g.lineStyle(4, dark ? 0x546e7a : 0x8d6e63, 1);
  g.lineBetween(w / 2, 0, w / 2, 40);
  g.fillStyle(dark ? 0xffd54f : 0xffca28, 0.9);
  g.fillEllipse(w / 2, 50, 90, 16);
  for (const cx of [w / 2 - 36, w / 2, w / 2 + 36]) {
    g.fillStyle(0xfff176, 0.8);
    g.fillCircle(cx, 58, 4);
  }

  if (dark) {
    g.fillStyle(0x1a237e, 0.25);
    g.fillRect(0, 0, w, h);
  }
}

function drawKingdom(g: Phaser.GameObjects.Graphics, w: number, h: number): void {
  // sky
  g.fillStyle(0xbbdefb, 1);
  g.fillRect(0, 0, w, h);
  g.fillStyle(0xfff9c4, 1);
  g.fillCircle(w * 0.14, h * 0.16, 46);
  g.fillStyle(0xffffff, 1);
  for (let i = 0; i < 6; i++) {
    g.fillEllipse(w * 0.3 + i * 70, h * 0.12 + (i % 3) * 22, 40, 12);
  }

  // hills
  g.fillStyle(0xa5d6a7, 1);
  g.fillEllipse(w * 0.2, h * 0.78, 500, 220);
  g.fillEllipse(w * 0.8, h * 0.8, 560, 260);

  // castle
  g.fillStyle(0xe0e0e0, 1);
  g.fillRect(w * 0.42, h * 0.3, w * 0.16, h * 0.42);
  g.fillRect(w * 0.45, h * 0.18, w * 0.05, h * 0.12);
  g.fillRect(w * 0.5, h * 0.18, w * 0.05, h * 0.12);
  for (let i = 0; i < 6; i++) {
    g.fillRect(w * 0.42 + i * w * 0.016, h * 0.28, w * 0.012, h * 0.05);
  }
  g.fillStyle(0x7e57c2, 1);
  g.fillTriangle(w * 0.42, h * 0.3, w * 0.46, h * 0.24, w * 0.5, h * 0.3);
  g.fillStyle(0x90caf9, 1);
  g.fillRect(w * 0.46, h * 0.4, w * 0.08, h * 0.14);

  // houses
  for (let i = 0; i < 3; i++) {
    const hx = w * (0.16 + i * 0.12);
    g.fillStyle([0xf8bbd0, 0xb3e5fc, 0xffccbc][i], 1);
    g.fillRect(hx, h * 0.62, 52, 42);
    g.fillStyle(0xe53935, 1);
    g.fillTriangle(hx - 6, h * 0.62, hx + 58, h * 0.62, hx + 26, h * 0.5);
  }

  // road
  g.fillStyle(0xd7ccc8, 1);
  g.fillRect(0, h * 0.84, w, h * 0.16);
}

function drawExplore(g: Phaser.GameObjects.Graphics, w: number, h: number): void {
  g.fillStyle(0xefebe9, 1);
  g.fillRect(0, 0, w, h);
  g.fillStyle(0xd7ccc8, 1);
  g.fillRect(0, h * 0.78, w, h * 0.22);
  g.lineStyle(4, 0xbcaaa4, 0.5);
  g.strokeRect(20, 20, w - 40, h - 40);
  g.lineStyle(2, 0xd7ccc8, 0.8);
  g.lineBetween(0, h * 0.3, w, h * 0.3);
  g.lineBetween(0, h * 0.5, w, h * 0.5);
}

function drawBedroom(g: Phaser.GameObjects.Graphics, w: number, h: number, night: boolean): void {
  g.fillStyle(night ? 0x263238 : 0xfce4ec, 1);
  g.fillRect(0, 0, w, h);

  // window with sky
  const skyColor = night ? 0x1a237e : 0xbbdefb;
  g.fillStyle(skyColor, 1);
  g.fillRoundedRect(w * 0.1, 120, 140, 180, 8);
  g.lineStyle(6, night ? 0x546e7a : 0xffffff, 1);
  g.strokeRoundedRect(w * 0.1, 120, 140, 180, 8);
  g.lineBetween(w * 0.1 + 70, 120, w * 0.1 + 70, 300);
  g.lineBetween(w * 0.1, 210, w * 0.1 + 140, 210);
  if (night) {
    g.fillStyle(0xfff59d, 1);
    g.fillCircle(w * 0.1 + 100, 150, 18);
    g.fillStyle(0xffffff, 1);
    for (let i = 0; i < 8; i++) {
      g.fillCircle(w * 0.1 + 15 + (i * 14) % 110, 140 + ((i * 23) % 130), 2);
    }
  }

  // rug
  g.fillStyle(0xffccbc, 1);
  g.fillEllipse(w * 0.55, h * 0.86, 340, 70);

  // floor
  g.fillStyle(night ? 0x4e342e : 0xd7ccc8, 1);
  g.fillRect(0, h * 0.82, w, h * 0.18);
}

function drawBattle(g: Phaser.GameObjects.Graphics, w: number, h: number): void {
  g.fillStyle(0x4a148c, 1);
  g.fillRect(0, 0, w, h);
  g.fillStyle(0xff8a65, 0.5);
  g.fillEllipse(w * 0.5, h * 0.3, w, 240);

  // ground
  g.fillStyle(0x3e2723, 1);
  g.fillRect(0, h * 0.78, w, h * 0.22);

  // castle tower silhouette
  g.fillStyle(0x1a1a2e, 1);
  g.fillRect(w * 0.78, h * 0.2, w * 0.16, h * 0.58);
  for (let i = 0; i < 4; i++) {
    g.fillRect(w * 0.78 + i * w * 0.02, h * 0.16, w * 0.012, h * 0.06);
  }
  g.fillStyle(0x0d0d1a, 1);
  g.fillRect(w * 0.82, h * 0.36, w * 0.08, h * 0.14);
}

function drawBright(g: Phaser.GameObjects.Graphics, w: number, h: number): void {
  g.fillStyle(0xfff3e0, 1);
  g.fillRect(0, 0, w, h);
  g.fillStyle(0xfff9c4, 1);
  g.fillCircle(w * 0.14, h * 0.14, 50);
  g.fillStyle(0xffffff, 0.7);
  for (let i = 0; i < 10; i++) {
    g.fillCircle(30 + (i * 110) % w, 40 + ((i * 73) % 160), 2 + (i % 3));
  }
  g.fillStyle(0xd7ccc8, 1);
  g.fillRect(0, h * 0.82, w, h * 0.18);
}

function drawCelebration(g: Phaser.GameObjects.Graphics, w: number, h: number): void {
  g.fillStyle(0x1a237e, 1);
  g.fillRect(0, 0, w, h);
  g.fillStyle(0x311b92, 1);
  g.fillRect(0, 0, w, h * 0.4);
  g.fillStyle(0xffffff, 1);
  for (let i = 0; i < 40; i++) {
    g.fillCircle(((i * 53) % w), ((i * 37) % (h * 0.5)), 2);
  }
  // castle silhouette
  g.fillStyle(0x0d0d2a, 1);
  g.fillRect(w * 0.4, h * 0.3, w * 0.2, h * 0.52);
  for (let i = 0; i < 6; i++) {
    g.fillRect(w * 0.4 + i * w * 0.02, h * 0.28, w * 0.014, h * 0.06);
  }
  g.fillStyle(0x2e3a6e, 1);
  g.fillRect(0, h * 0.8, w, h * 0.2);
}

function drawTitle(g: Phaser.GameObjects.Graphics, w: number, h: number): void {
  g.fillStyle(0xbbdefb, 1);
  g.fillRect(0, 0, w, h);
  g.fillStyle(0xfff9c4, 1);
  g.fillCircle(w * 0.12, h * 0.14, 44);
  g.fillStyle(0xa5d6a7, 1);
  g.fillEllipse(w * 0.5, h * 0.95, w, 260);
  g.fillStyle(0x81c784, 1);
  g.fillEllipse(w * 0.15, h * 0.95, 420, 200);
  g.fillStyle(0xffffff, 0.8);
  for (let i = 0; i < 12; i++) {
    g.fillCircle(60 + (i * 90) % w, 60 + ((i * 61) % 200), 3);
  }
}
