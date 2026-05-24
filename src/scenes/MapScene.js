import Phaser from 'phaser';
import { LANDMARKS, FATFOUTA_QUOTES } from '../landmarks.js';
import { gameState, pick } from '../gameState.js';
import { LondonRenderer, makePanel } from '../utils/LondonRenderer.js';
import { Fatfouta, showSpeech } from '../objects/Fatfouta.js';
import { getLayout, onResize, particleFreq, vibrate } from '../utils/layout.js';

export default class MapScene extends Phaser.Scene {
  constructor() {
    super('Map');
  }

  create() {
    const L = getLayout(this);
    onResize(this);

    this.london = new LondonRenderer(this);
    this.skyGfx = this.add.graphics().setDepth(0);

    const mapH = L.portrait ? L.h * 0.42 : L.h;

    this.add.particles(0, mapH * 0.7, 'particle', {
      x: { min: 0, max: L.w },
      y: { min: -15, max: 15 },
      scale: { min: 1.5, max: 4 },
      alpha: { start: 0.05, end: 0 },
      speedX: { min: 8, max: 20 },
      lifespan: 5000,
      frequency: particleFreq(L, 280, 500),
      tint: 0xdce6f5,
    }).setDepth(2);

    this.add.text(L.cx, L.pad + 8, 'London awaits', {
      fontFamily: 'Cormorant Garamond, serif',
      fontSize: L.fs(L.portrait ? 32 : 42),
      color: '#ffffff',
    }).setOrigin(0.5, 0).setDepth(10);

    const barY = L.pad + (L.portrait ? 44 : 52);
    makePanel(this, L.cx - 150, barY, 300, 24, 0.1).setDepth(10);
    this.progressFill = this.add.rectangle(L.cx - 148, barY + 12, 0, 16, 0xc9a227).setOrigin(0, 0.5).setDepth(11);
    this.progressText = this.add.text(L.cx, barY + 12, '', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: L.fs(11),
      color: '#ffffff',
    }).setOrigin(0.5).setDepth(12);

    if (L.portrait) {
      this.buildMobileCards(L);
    } else {
      this.buildMapPins(L);
    }

    this.fatfouta = new Fatfouta(this, L.portrait ? L.w - 70 : 100, L.portrait ? mapH - 50 : L.h - 90, 0.55).setDepth(15);
    showSpeech(this, L.portrait ? L.w - 120 : 180, L.portrait ? mapH - 110 : L.h - 170, pick(FATFOUTA_QUOTES.map), 3500);
    this.updateProgress(L);

    if (gameState.unlocked.length >= LANDMARKS.length) {
      this.time.delayedCall(600, () => this.scene.start('Finale'));
    }

    this.cameras.main.fadeIn(500);
  }

  buildMapPins(L) {
    this.add.text(L.cx, 88, 'Tap a glowing landmark — solve sudoku — unlock the city', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: L.fs(13),
      color: '#aaaaaa',
    }).setOrigin(0.5).setDepth(10);

    this.tubeGfx = this.add.graphics().setDepth(5);
    this.drawTubeLine(L);

    LANDMARKS.forEach((lm, i) => {
      const px = lm.x * L.w;
      const py = lm.y * L.h;
      const unlocked = gameState.unlocked.includes(lm.id);
      const color = Phaser.Display.Color.HexStringToColor(lm.color).color;
      const hitR = 36;

      const glow = this.add.circle(px, py, 30, color, unlocked ? 0.35 : 0.08).setDepth(6);
      const pin = this.add.circle(px, py - 6, 16, color, unlocked ? 1 : 0.35).setDepth(7);
      const emoji = this.add.text(px, py - 8, lm.emoji, { fontSize: L.fs(20) }).setOrigin(0.5).setDepth(8);
      this.add.text(px, py + 24, lm.name, {
        fontFamily: 'Outfit, sans-serif',
        fontSize: L.fs(12),
        fontStyle: '600',
        color: unlocked ? '#ffffff' : '#666666',
      }).setOrigin(0.5).setDepth(8);

      if (unlocked) {
        const hit = this.add.circle(px, py, hitR, 0xffffff, 0.001).setDepth(9).setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => this.visitLandmark(lm, px, py));
        hit.on('pointerover', () => this.tweens.add({ targets: [glow, pin], scale: 1.15, duration: 120 }));
        hit.on('pointerout', () => this.tweens.add({ targets: [glow, pin], scale: 1, duration: 120 }));
        this.tweens.add({
          targets: glow,
          scale: { from: 1, to: 1.2 },
          alpha: { from: 0.35, to: 0.12 },
          duration: 1100 + i * 150,
          yoyo: true,
          repeat: -1,
        });
      } else {
        this.add.text(px, py + 40, '🔒', { fontSize: L.fs(14) }).setOrigin(0.5).setDepth(8);
      }
    });
  }

  buildMobileCards(L) {
    const startY = L.h * 0.44;
    const cardH = Math.min(72, (L.h - startY - L.pad) / LANDMARKS.length - 6);

    LANDMARKS.forEach((lm, i) => {
      const unlocked = gameState.unlocked.includes(lm.id);
      const y = startY + i * (cardH + 8);
      const color = Phaser.Display.Color.HexStringToColor(lm.color).color;

      const panel = makePanel(this, L.pad, y, L.w - L.pad * 2, cardH, unlocked ? 0.14 : 0.06).setDepth(8);
      const accent = this.add.rectangle(L.pad + 4, y + cardH / 2, 4, cardH - 12, color, unlocked ? 1 : 0.3).setOrigin(0, 0.5).setDepth(9);

      this.add.text(L.pad + 20, y + cardH / 2 - 10, `${lm.emoji}  ${lm.name}`, {
        fontFamily: 'Outfit, sans-serif',
        fontSize: L.fs(16),
        fontStyle: '700',
        color: unlocked ? '#ffffff' : '#888888',
      }).setOrigin(0, 0.5).setDepth(10);

      this.add.text(L.pad + 20, y + cardH / 2 + 12, unlocked ? lm.tagline : '🔒 Complete previous landmark', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: L.fs(11),
        color: unlocked ? '#bbbbbb' : '#666666',
        wordWrap: { width: L.w - L.pad * 2 - 80 },
      }).setOrigin(0, 0.5).setDepth(10);

      if (unlocked) {
        const hit = this.add.rectangle(L.cx, y + cardH / 2, L.w - L.pad * 2, cardH, 0xffffff, 0.001).setDepth(11);
        hit.setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => {
          vibrate(10);
          this.tweens.add({ targets: [panel, accent], scaleX: 0.98, duration: 80, yoyo: true });
          this.visitLandmark(lm, L.cx, y);
        });
        this.add.text(L.w - L.pad - 16, y + cardH / 2, '→', {
          fontSize: L.fs(22),
          color: '#c9a227',
        }).setOrigin(1, 0.5).setDepth(10);
      }
    });
  }

  drawTubeLine(L) {
    const g = this.tubeGfx;
    g.clear();
    g.lineStyle(4, 0xc0392b, 0.55);
    const points = LANDMARKS.map(lm => ({ x: lm.x * L.w, y: lm.y * L.h }));
    g.beginPath();
    g.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      g.lineTo((prev.x + curr.x) / 2, prev.y);
      g.lineTo((prev.x + curr.x) / 2, curr.y);
      g.lineTo(curr.x, curr.y);
    }
    g.strokePath();

    this.trainDot = this.add.circle(points[0].x, points[0].y, 7, 0xffffff).setDepth(9);
    this.trainPath = points;
    this.trainIdx = 0;
    this.moveTrain();
  }

  moveTrain() {
    const next = (this.trainIdx + 1) % this.trainPath.length;
    const to = this.trainPath[next];
    this.tweens.add({
      targets: this.trainDot,
      x: to.x,
      y: to.y,
      duration: 1800,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.trainIdx = next;
        this.moveTrain();
      },
    });
  }

  updateProgress(L) {
    const count = gameState.unlocked.length;
    this.tweens.add({
      targets: this.progressFill,
      width: 296 * (count / LANDMARKS.length),
      duration: 500,
      ease: 'Back.easeOut',
    });
    this.progressText.setText(`${count} / ${LANDMARKS.length} landmarks`);
  }

  visitLandmark(lm, px, py) {
    gameState.currentLandmark = lm;
    vibrate(15);
    this.fatfouta.walkTo(px, py, 700);
    showSpeech(this, px, py - 40, lm.fatfoutaLine, 2000);
    this.cameras.main.fadeOut(400, 15, 12, 41);
    this.time.delayedCall(400, () => this.scene.start('Puzzle', { landmark: lm }));
  }

  update(_t, dt) {
    this.london.update(dt / 1000);
    this.london.draw(this.skyGfx, this.scale.width, this.scale.height, false);
  }
}
