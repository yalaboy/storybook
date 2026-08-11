import Phaser from 'phaser';
import { Character, type CharacterOptions } from '../../objects/Character';

const HEAD_R = 30;
const HEAD_Y = -125;

function el(g: Phaser.GameObjects.Graphics, x: number, y: number, rx: number, ry: number, color: number): void {
  g.fillStyle(color, 1);
  g.fillEllipse(x, y, rx * 2, ry * 2);
}

function rect(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, color: number, r = 4): void {
  g.fillStyle(color, 1);
  g.fillRoundedRect(x - w / 2, y - h / 2, w, h, r);
}

function circle(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, color: number): void {
  g.fillStyle(color, 1);
  g.fillCircle(x, y, r);
}

function drawHair(g: Phaser.GameObjects.Graphics, style: CharacterOptions['hairStyle'], color: number): void {
  switch (style) {
    case 'long':
      el(g, 0, HEAD_Y - 6, HEAD_R + 3, HEAD_R - 2, color);
      rect(g, -HEAD_R - 4, HEAD_Y - 10, 10, 70, color, 5);
      rect(g, HEAD_R + 4, HEAD_Y - 10, 10, 70, color, 5);
      break;
    case 'bun':
      el(g, 0, HEAD_Y - 6, HEAD_R + 3, HEAD_R - 2, color);
      circle(g, 0, HEAD_Y - HEAD_R - 10, 10, color);
      break;
    case 'short':
      el(g, 0, HEAD_Y - 6, HEAD_R + 3, HEAD_R - 6, color);
      rect(g, -HEAD_R + 4, HEAD_Y - 4, 14, 12, color, 4);
      rect(g, HEAD_R - 4, HEAD_Y - 4, 14, 12, color, 4);
      break;
    case 'cap':
      g.fillStyle(color, 1);
      g.fillRoundedRect(-HEAD_R - 2, HEAD_Y - HEAD_R + 2, HEAD_R * 2 + 4, HEAD_R, 8);
      break;
    default:
      break;
  }
}

function drawHat(g: Phaser.GameObjects.Graphics, hat: CharacterOptions['hat'], color: number): void {
  switch (hat) {
    case 'crown':
      g.fillStyle(0xffca28, 1);
      g.fillTriangle(-12, HEAD_Y - HEAD_R + 2, 12, HEAD_Y - HEAD_R + 2, 0, HEAD_Y - HEAD_R - 16);
      g.fillStyle(0xfff176, 1);
      g.fillCircle(0, HEAD_Y - HEAD_R - 16, 3);
      g.fillStyle(0xe53935, 1);
      g.fillCircle(-5, HEAD_Y - HEAD_R - 8, 2);
      g.fillCircle(5, HEAD_Y - HEAD_R - 8, 2);
      break;
    case 'horn':
      g.fillStyle(0x8d6e63, 1);
      g.fillTriangle(-16, HEAD_Y - HEAD_R + 2, -8, HEAD_Y - HEAD_R + 2, -12, HEAD_Y - HEAD_R - 22);
      g.fillTriangle(16, HEAD_Y - HEAD_R + 2, 8, HEAD_Y - HEAD_R + 2, 12, HEAD_Y - HEAD_R - 22);
      break;
    case 'chef':
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(-14, HEAD_Y - HEAD_R - 14, 28, 12, 4);
      g.fillStyle(0xffffff, 1);
      g.fillEllipse(-7, HEAD_Y - HEAD_R - 16, 12, 9);
      g.fillEllipse(0, HEAD_Y - HEAD_R - 20, 12, 9);
      g.fillEllipse(7, HEAD_Y - HEAD_R - 16, 12, 9);
      break;
    case 'helmet':
      g.fillStyle(0x90a4ae, 1);
      g.fillRoundedRect(-HEAD_R - 2, HEAD_Y - HEAD_R + 2, HEAD_R * 2 + 4, HEAD_R, 8);
      g.lineStyle(2, 0x78909c, 1);
      g.beginPath();
      g.moveTo(-HEAD_R - 2, HEAD_Y - 4);
      g.lineTo(HEAD_R + 2, HEAD_Y - 4);
      g.strokePath();
      break;
    case 'hood':
      g.fillStyle(0x263238, 1);
      g.fillRoundedRect(-HEAD_R - 4, HEAD_Y - HEAD_R - 2, HEAD_R * 2 + 8, HEAD_R + 14, 12);
      break;
    case 'headband':
      g.fillStyle(color, 1);
      g.fillRoundedRect(-HEAD_R - 2, HEAD_Y - 12, HEAD_R * 2 + 4, 10, 5);
      break;
    default:
      break;
  }
}

function drawHead(g: Phaser.GameObjects.Graphics, options: CharacterOptions): void {
  const skin = options.skin ?? 0xffd9b3;
  circle(g, 0, HEAD_Y, HEAD_R, skin);

  const ears = options.ears ?? 'none';
  if (ears === 'round') {
    circle(g, -HEAD_R + 1, HEAD_Y - 2, 8, skin);
    circle(g, HEAD_R - 1, HEAD_Y - 2, 8, skin);
  } else if (ears === 'pointy') {
    g.fillStyle(skin, 1);
    g.fillTriangle(-HEAD_R - 4, HEAD_Y - 4, -HEAD_R + 2, HEAD_Y - 8, -HEAD_R + 2, HEAD_Y + 4);
    g.fillTriangle(HEAD_R + 4, HEAD_Y - 4, HEAD_R - 2, HEAD_Y - 8, HEAD_R - 2, HEAD_Y + 4);
  }

  drawHair(g, options.hairStyle ?? 'short', options.hair ?? 0xffca28);
  drawHat(g, options.hat ?? 'none', options.outfit2 ?? 0xffca28);
}

function drawBody(
  g: Phaser.GameObjects.Graphics,
  options: CharacterOptions,
): { shoulderX: number; shoulderY: number } {
  const outfit = options.outfit ?? 0xffca28;
  const outfit2 = options.outfit2 ?? 0xffffff;

  // legs
  const legColor = options.legs === 'bare' ? options.skin ?? 0xffd9b3 : options.legs === 'dress' ? outfit : 0x5d4037;
  if (options.legs === 'dress') {
    g.fillStyle(outfit, 1);
    g.fillRoundedRect(-26, -95, 52, 70, 20);
    g.fillStyle(outfit2, 1);
    g.fillRoundedRect(-26, -66, 52, 14, 6);
  } else {
    el(g, -13, -22, 9, 20, legColor);
    el(g, 13, -22, 9, 20, legColor);
    if (options.legs === 'pants') {
      el(g, -13, -42, 10, 14, outfit2);
      el(g, 13, -42, 10, 14, outfit2);
    }
  }

  // torso
  if (options.cape) {
    g.fillStyle(0xe53935, 1);
    g.fillRoundedRect(-30, -92, 60, 62, 14);
  }
  el(g, 0, -76, options.gender === 'f' ? 24 : 22, 26, outfit);
  if (options.beard) {
    g.fillStyle(0xeeeeee, 1);
    g.fillRoundedRect(-12, HEAD_Y + 8, 24, 26, 8);
  }

  // arms (both drawn in body; dominant arm drawn separately for waving)
  const shoulderX = options.gender === 'f' ? 26 : 24;
  const shoulderY = -98;
  const skin = options.skin ?? 0xffd9b3;
  rect(g, -shoulderX, shoulderY + 12, 11, 28, options.cape ? outfit2 : skin, 6);
  return { shoulderX, shoulderY };
}

function drawArmLayer(
  g: Phaser.GameObjects.Graphics,
  options: CharacterOptions,
): void {
  const skin = options.skin ?? 0xffd9b3;
  const sleeve = options.outfit2 ?? 0xffffff;
  g.fillStyle(sleeve, 1);
  g.fillRoundedRect(-6, 0, 12, 16, 5);
  g.fillStyle(skin, 1);
  g.fillRoundedRect(-5, 14, 10, 14, 5);
}

function drawWings(g: Phaser.GameObjects.Graphics, color: number): void {
  g.fillStyle(color, 0.8);
  g.fillEllipse(-26, -85, 18, 34);
  g.fillEllipse(26, -85, 18, 34);
}

function drawStaff(g: Phaser.GameObjects.Graphics): void {
  g.lineStyle(6, 0x4e342e, 1);
  g.beginPath();
  g.moveTo(-34, -110);
  g.lineTo(-34, -20);
  g.strokePath();
  circle(g, -34, -112, 7, 0xffd54f);
}

function drawSword(g: Phaser.GameObjects.Graphics): void {
  g.lineStyle(5, 0xb0bec5, 1);
  g.beginPath();
  g.moveTo(30, -100);
  g.lineTo(30, -30);
  g.strokePath();
  g.fillStyle(0xffd54f, 1);
  g.fillRoundedRect(24, -104, 12, 10, 3);
  g.fillTriangle(26, -30, 34, -30, 30, -22);
}

function buildCharacter(scene: Phaser.Scene, options: CharacterOptions): Character {
  const body = scene.add.graphics();
  const faceLayer = scene.add.graphics();
  const armLayer = scene.add.graphics();

  if (options.wings) {
    drawWings(body, options.outfit2 ?? 0xffffff);
  }

  const { shoulderX, shoulderY } = drawBody(body, options);
  drawHead(body, options);

  if (options.staff) {
    drawStaff(body);
  }
  if (options.sword) {
    drawSword(body);
  }
  if (options.hat === 'hood' && options.staff) {
    drawStaff(body);
  }

  armLayer.setPosition(shoulderX, shoulderY);
  drawArmLayer(armLayer, options);

  const character = new Character(scene, body, faceLayer, armLayer, HEAD_Y, options);
  character.setEmotion('neutral');
  return character;
}

export function createCharacter(
  scene: Phaser.Scene,
  id: string,
): Character {
  const OPTIONS: Record<string, CharacterOptions> = {
    'aurora-baby': {
      age: 'baby',
      skin: 0xffd9b3,
      hair: 0xffca28,
      hairStyle: 'short',
      outfit: 0xf8bbd0,
      outfit2: 0xffffff,
      hat: 'headband',
    },
    aurora: {
      age: 'child',
      gender: 'f',
      skin: 0xffd9b3,
      hair: 0xffca28,
      hairStyle: 'long',
      outfit: 0x90caf9,
      outfit2: 0xf48fb1,
      hat: 'headband',
    },
    king: {
      gender: 'm',
      skin: 0xffd9b3,
      hair: 0xeeeeee,
      hairStyle: 'short',
      outfit: 0x7e57c2,
      outfit2: 0xffca28,
      hat: 'crown',
      cape: true,
      beard: true,
    },
    queen: {
      gender: 'f',
      skin: 0xffd9b3,
      hair: 0xa1887f,
      hairStyle: 'bun',
      outfit: 0xec407a,
      outfit2: 0xffca28,
      hat: 'crown',
    },
    phillip: {
      gender: 'm',
      skin: 0xffd9b3,
      hair: 0x5d4037,
      hairStyle: 'short',
      outfit: 0x29b6f6,
      outfit2: 0xffffff,
      cape: true,
      sword: true,
    },
    'fairy-1': {
      gender: 'f',
      age: 'child',
      skin: 0xffd9b3,
      hair: 0xffb74d,
      hairStyle: 'long',
      outfit: 0xf48fb1,
      outfit2: 0xffffff,
      hat: 'headband',
      wings: true,
      staff: true,
    },
    'fairy-2': {
      gender: 'f',
      age: 'child',
      skin: 0xffd9b3,
      hair: 0x8d6e63,
      hairStyle: 'long',
      outfit: 0x81c784,
      outfit2: 0xffffff,
      hat: 'headband',
      wings: true,
      staff: true,
    },
    'fairy-3': {
      gender: 'f',
      age: 'child',
      skin: 0xffd9b3,
      hair: 0xce93d8,
      hairStyle: 'long',
      outfit: 0x64b5f6,
      outfit2: 0xffffff,
      hat: 'headband',
      wings: true,
      staff: true,
    },
    maleficent: {
      gender: 'f',
      skin: 0xdcedc8,
      hair: 0x263238,
      hairStyle: 'none',
      outfit: 0x37474f,
      outfit2: 0x455a64,
      hat: 'horn',
      cape: true,
      staff: true,
    },
    soldier: {
      gender: 'm',
      skin: 0xffd9b3,
      hair: 0x5d4037,
      hairStyle: 'none',
      outfit: 0x78909c,
      outfit2: 0xb0bec5,
      hat: 'helmet',
      legs: 'pants',
    },
    chef: {
      gender: 'm',
      skin: 0xffd9b3,
      hair: 0x4e342e,
      hairStyle: 'short',
      outfit: 0xffffff,
      outfit2: 0x90caf9,
      hat: 'chef',
    },
    guest: {
      gender: 'f',
      skin: 0xffd9b3,
      hair: 0x8d6e63,
      hairStyle: 'long',
      outfit: 0xffb74d,
      outfit2: 0xfff59d,
    },
  };

  const options = OPTIONS[id] ?? OPTIONS.guest;
  return buildCharacter(scene, options);
}

export function createDragon(scene: Phaser.Scene): Character {
  const body = scene.add.graphics();
  const faceLayer = scene.add.graphics();
  const armLayer = scene.add.graphics();

  // tail
  gFill(body, 0x66bb6a);
  body.beginPath();
  body.moveTo(-40, -30);
  body.lineTo(-130, -10);
  body.lineTo(-110, -55);
  body.closePath();
  body.fillPath();
  gFill(body, 0x43a047);
  body.fillTriangle(-130, -10, -100, -8, -110, -34);

  // legs
  rect(body, -55, -28, 22, 34, 0x43a047, 8);
  rect(body, 40, -28, 22, 34, 0x43a047, 8);
  el(body, -46, -16, 12, 6, 0x388e3c);
  el(body, 49, -16, 12, 6, 0x388e3c);

  // belly
  el(body, 0, -70, 42, 34, 0xa5d6a7);

  // body
  el(body, 0, -75, 56, 46, 0x66bb6a);

  // neck + head
  rect(body, 0, -120, 44, 52, 0x66bb6a, 12);
  circle(body, 0, -150, 34, 0x66bb6a);
  el(body, 0, -128, 26, 18, 0xa5d6a7);

  // spikes
  for (let i = -20; i <= 20; i += 8) {
    body.fillStyle(0x388e3c, 1);
    body.fillTriangle(i, -122, i + 8, -122, i + 4, -136);
  }

  // wings
  body.fillStyle(0x43a047, 0.9);
  body.fillTriangle(42, -100, 90, -80, 42, -140);
  body.fillTriangle(42, -100, 95, -95, 47, -150);

  const character = new Character(scene, body, faceLayer, armLayer, -150, { age: 'adult' });
  character.setEmotion('angry');
  return character;
}

function gFill(g: Phaser.GameObjects.Graphics, color: number): void {
  g.fillStyle(color, 1);
}
