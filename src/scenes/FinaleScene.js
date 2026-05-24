import Phaser from 'phaser';
import { gameState } from '../gameState.js';
import { makeGlowButton } from '../utils/LondonRenderer.js';
import { Fatfouta } from '../objects/Fatfouta.js';
import { getLayout, onResize, particleFreq } from '../utils/layout.js';

export default class FinaleScene extends Phaser.Scene {
  constructor() {
    super('Finale');
  }

  create() {
    const L = getLayout(this);
    onResize(this);

    const bg = this.add.graphics().setDepth(0);
    bg.fillGradientStyle(0x0f0c29, 0x0f0c29, 0x302b63, 0x24243e, 1);
    bg.fillRect(0, 0, L.w, L.h);

    this.fireworks = this.add.particles(0, 0, 'particle', {
      scale: { start: 0.8, end: 0 },
      speed: { min: 70, max: 180 },
      lifespan: 1400,
      gravityY: 70,
      blendMode: 'ADD',
      emitting: false,
    }).setDepth(5);

    this.launchFireworks(L);

    this.add.particles(L.cx, L.h + 10, 'particle', {
      scale: { min: 0.3, max: 0.8 },
      alpha: { start: 0.65, end: 0 },
      speedY: { min: -100, max: -50 },
      speedX: { min: -30, max: 30 },
      lifespan: 4500,
      frequency: particleFreq(L, 350, 600),
      tint: 0xc06c84,
    }).setDepth(3);

    this.fatfouta = new Fatfouta(this, L.cx, L.h * (L.portrait ? 0.22 : 0.26), L.portrait ? 0.75 : 0.95).setDepth(10);
    this.fatfouta.celebrate();

    const title = this.add.text(L.cx, L.h * (L.portrait ? 0.36 : 0.4), 'You did it, Eya!', {
      fontFamily: 'Cormorant Garamond, serif',
      fontSize: L.fs(L.portrait ? 40 : 56),
      fontStyle: '600',
      color: '#c9a227',
    }).setOrigin(0.5).setDepth(10).setAlpha(0);

    const body = this.add.text(L.cx, L.h * (L.portrait ? 0.48 : 0.54),
      'Fatfouta explored every corner of London —\nall because you never miss a number.', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: L.fs(15),
        color: '#f8f0e8',
        align: 'center',
        lineSpacing: 10,
      }).setOrigin(0.5).setDepth(10).setAlpha(0);

    const quote = this.add.text(L.cx, L.h * (L.portrait ? 0.64 : 0.72),
      '"Eya collects solved grids\nand the heart of one very fat, very proud cat."\n— Fatfouta, probably', {
        fontFamily: 'Cormorant Garamond, serif',
        fontSize: L.fs(L.portrait ? 15 : 18),
        fontStyle: 'italic',
        color: '#cccccc',
        align: 'center',
        lineSpacing: 8,
      }).setOrigin(0.5).setDepth(10).setAlpha(0);

    const btn = makeGlowButton(this, L.cx, L.h * (L.portrait ? 0.84 : 0.88), 'Play again with Fatfouta', () => {
      gameState.reset();
      this.cameras.main.fadeOut(450, 15, 12, 41);
      this.time.delayedCall(450, () => this.scene.start('Map'));
    }, { width: L.w - 48 }).setDepth(10).setAlpha(0);

    this.tweens.add({ targets: title, alpha: 1, duration: 900, delay: 150, ease: 'Back.easeOut' });
    this.tweens.add({ targets: [body, quote, btn, this.fatfouta], alpha: 1, duration: 900, delay: 350, ease: 'Power2' });

    this.time.addEvent({ delay: 1600, loop: true, callback: () => this.launchFireworks(L) });
    this.cameras.main.fadeIn(600);
  }

  launchFireworks(L) {
    const colors = [0xff6b6b, 0xffd93d, 0x6bcb77, 0x4d96ff, 0xff6bd6, 0xc9a227];
    const bursts = L.mobile ? 2 : 4;
    for (let i = 0; i < bursts; i++) {
      this.time.delayedCall(i * 280, () => {
        this.fireworks.setPosition(
          L.w * (0.15 + Math.random() * 0.7),
          L.h * (0.12 + Math.random() * 0.3)
        );
        this.fireworks.setParticleTint(colors[Math.floor(Math.random() * colors.length)]);
        this.fireworks.explode(L.mobile ? 18 : 28);
      });
    }
  }
}
