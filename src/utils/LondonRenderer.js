import Phaser from 'phaser';
import { getLayout } from './layout.js';

/** Shared London skyline — optimized for mobile */
export class LondonRenderer {
  constructor(scene) {
    this.scene = scene;
    this.t = 0;
    this.busX = -150;
    this.boatX = 0;
    this.eyeAngle = 0;
    this.accum = 0;
    this.layout = getLayout(scene);
    this.low = this.layout.mobile;
  }

  update(dt) {
    this.accum += dt;
    const step = this.low ? 0.033 : 0.016;
    if (this.accum < step) return;
    this.accum = 0;
    this.t += step;
    const w = this.scene.scale.width;
    this.busX += this.low ? 2 : 1.5;
    if (this.busX > w + 150) this.busX = -150;
    this.boatX += 0.5;
    if (this.boatX > w + 80) this.boatX = -80;
    this.eyeAngle += 0.01;
  }

  draw(g, w, h, dusk = true) {
    g.clear();

    if (dusk) {
      g.fillStyle(0x0f0c29, 1);
      g.fillRect(0, 0, w, h);
      g.fillStyle(0x6b4a6e, 0.5);
      g.fillRect(0, h * 0.4, w, h * 0.6);
      g.fillStyle(0xf8b195, 0.35);
      g.fillRect(0, h * 0.7, w, h * 0.3);
      if (!this.low) {
        g.fillStyle(0xfff8dc, 0.9);
        g.fillCircle(w * 0.82, h * 0.12, 28);
      }
    } else {
      g.fillStyle(0x1a2a4a, 1);
      g.fillRect(0, 0, w, h);
      g.fillStyle(0x3d5a80, 0.55);
      g.fillRect(0, h * 0.35, w, h * 0.65);
      g.fillStyle(0x98c1d9, 0.4);
      g.fillRect(0, h * 0.65, w, h * 0.35);
    }

    const baseY = h * (this.layout.portrait ? 0.62 : 0.76);

    g.fillStyle(0x1e3c5a, 0.9);
    g.fillRect(0, baseY + 15, w, h - baseY);

    const buildings = [
      [0.02, 0.06, 0.15], [0.08, 0.04, 0.22], [0.14, 0.05, 0.12],
      [0.22, 0.03, 0.28], [0.55, 0.07, 0.18], [0.65, 0.05, 0.25],
      [0.75, 0.04, 0.14], [0.85, 0.08, 0.2],
    ];
    g.fillStyle(0x141223, 0.9);
    buildings.forEach(([bx, bw, bh]) => {
      g.fillRect(bx * w, baseY - bh * h, bw * w, bh * h);
      if (!this.low) {
        for (let wy = baseY - bh * h + 10; wy < baseY - 5; wy += 18) {
          for (let wx = bx * w + 6; wx < (bx + bw) * w - 6; wx += 16) {
            if (Math.sin(wx * 0.01 + this.t) > 0.2) {
              g.fillStyle(0xffdc96, 0.35);
              g.fillRect(wx, wy, 4, 6);
            }
          }
        }
      }
      g.fillStyle(0x141223, 0.9);
    });

    const scale = this.layout.portrait ? 0.75 : 1;
    this.drawBigBen(g, w * 0.2, baseY, 1.1 * scale);
    this.drawLondonEye(g, w * 0.52, baseY, scale);
    this.drawTowerBridge(g, w * 0.78, baseY, 0.85 * scale);
    this.drawBus(g, this.busX, baseY - 8);
    this.drawBoat(g, this.boatX, baseY + 30);
    if (!this.low) this.drawBoat(g, this.boatX + 220, baseY + 42);
  }

  drawBigBen(g, x, baseY, s) {
    g.fillStyle(0x3d3d4a);
    g.fillRect(x - 18 * s, baseY - 120 * s, 36 * s, 120 * s);
    g.fillStyle(0xc9a227);
    g.fillRect(x - 14 * s, baseY - 115 * s, 28 * s, 8 * s);
    g.fillStyle(0xf5f0e1);
    g.fillCircle(x, baseY - 95 * s, 14 * s);
    const ha = this.t * 0.5;
    g.lineStyle(2, 0x2d2d3a);
    g.lineBetween(x, baseY - 95 * s, x + Math.sin(ha) * 10 * s, baseY - 95 * s - Math.cos(ha) * 10 * s);
    g.fillStyle(0x2d2d3a);
    g.fillTriangle(x - 12 * s, baseY - 120 * s, x, baseY - 155 * s, x + 12 * s, baseY - 120 * s);
  }

  drawLondonEye(g, x, baseY, s) {
    const r = 45 * s;
    g.lineStyle(3 * s, 0xc8dce8, 0.9);
    g.strokeCircle(x, baseY - r, r);
    const spokes = this.low ? 8 : 12;
    for (let i = 0; i < spokes; i++) {
      const a = this.eyeAngle + (i * Math.PI * 2) / spokes;
      g.lineBetween(x, baseY - r, x + Math.cos(a) * r, baseY - r + Math.sin(a) * r);
      if (!this.low) {
        g.fillStyle(0x4ecdc4, 0.8);
        g.fillCircle(x + Math.cos(a) * r, baseY - r + Math.sin(a) * r, 4 * s);
      }
    }
    g.lineStyle(4 * s, 0xb4c8dc, 0.7);
    g.lineBetween(x, baseY, x, baseY + 40 * s);
  }

  drawTowerBridge(g, x, baseY, s) {
    const lift = Math.sin(this.t * 0.8) * 8 * s;
    g.fillStyle(0x2c5282);
    g.fillRect(x - 80 * s, baseY - 30 * s - lift, 160 * s, 30 * s);
    g.fillStyle(0x4a5568);
    g.fillRect(x - 70 * s, baseY - 90 * s, 25 * s, 60 * s);
    g.fillRect(x + 45 * s, baseY - 90 * s, 25 * s, 60 * s);
  }

  drawBus(g, x, y) {
    g.fillStyle(0xc0392b);
    g.fillRect(x, y, 90, 28);
    g.fillStyle(0xc8e6ff, 0.7);
    for (let i = 0; i < 4; i++) g.fillRect(x + 8 + i * 20, y + 6, 14, 12);
    g.fillStyle(0x1a1a1a);
    g.fillCircle(x + 18, y + 30, 7);
    g.fillCircle(x + 72, y + 30, 7);
  }

  drawBoat(g, x, y) {
    const bob = Math.sin(this.t * 3 + x * 0.01) * 2;
    g.fillStyle(0x8b4513);
    g.fillTriangle(x, y + bob, x + 50, y + bob, x + 40, y + 12 + bob);
    g.fillTriangle(x, y + bob, x + 10, y + 12 + bob, x + 40, y + 12 + bob);
    g.fillStyle(0xe74c3c);
    g.fillTriangle(x + 24, y - 18 + bob, x + 24, y - 8 + bob, x + 38, y - 13 + bob);
  }
}

export function makeGlowButton(scene, x, y, label, onClick, opts = {}) {
  const L = getLayout(scene);
  const { width = 260, color = 0xc9a227, fontSize = 16 } = opts;
  const h = L.mobile ? 48 : 44;
  const container = scene.add.container(x, y);

  const bg = scene.add.graphics();
  const drawBg = (alpha = 1) => {
    bg.clear();
    bg.fillStyle(color, alpha);
    bg.fillRoundedRect(-width / 2, -h / 2, width, h, h / 2);
  };
  drawBg();

  const text = scene.add.text(0, 0, label, {
    fontFamily: 'Outfit, sans-serif',
    fontSize: L.fs(fontSize),
    fontStyle: '600',
    color: '#1a1a2e',
  }).setOrigin(0.5);

  const hit = scene.add.rectangle(0, 0, width + 12, h + 12, 0xffffff, 0.001);
  hit.setInteractive({ useHandCursor: true });
  hit.on('pointerover', () => {
    scene.tweens.add({ targets: container, scale: 1.04, duration: 120 });
    drawBg(1);
  });
  hit.on('pointerout', () => scene.tweens.add({ targets: container, scale: 1, duration: 120 }));
  hit.on('pointerdown', () => {
    scene.tweens.add({ targets: container, scale: 0.96, duration: 60, yoyo: true });
    onClick();
  });

  container.add([bg, text, hit]);
  return container;
}

export function makePanel(scene, x, y, w, h, alpha = 0.12) {
  const g = scene.add.graphics();
  g.fillStyle(0xffffff, alpha);
  g.fillRoundedRect(x, y, w, h, 16);
  g.lineStyle(1, 0xffffff, 0.15);
  g.strokeRoundedRect(x, y, w, h, 16);
  return g;
}
