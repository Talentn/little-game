import Phaser from 'phaser';
import { LondonRenderer, makeGlowButton } from '../utils/LondonRenderer.js';
import { Fatfouta, showSpeech } from '../objects/Fatfouta.js';
import { getLayout, onResize, particleFreq } from '../utils/layout.js';

export default class IntroScene extends Phaser.Scene {
  constructor() {
    super('Intro');
  }

  create() {
    const L = getLayout(this);
    onResize(this);

    this.london = new LondonRenderer(this);
    this.skyGfx = this.add.graphics().setDepth(0);

    this.add.particles(0, 0, 'particle', {
      x: { min: 0, max: L.w },
      y: { min: 0, max: L.h * 0.5 },
      scale: { min: 0.2, max: 0.5 },
      alpha: { min: 0.15, max: 0.55 },
      speed: 0,
      frequency: particleFreq(L, 180, 400),
      lifespan: 4000,
      blendMode: 'ADD',
    }).setDepth(1);

    this.add.text(L.cx, L.h * (L.portrait ? 0.14 : 0.18), 'A little game, just for you...', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: L.fs(14),
      color: '#c06c84',
      letterSpacing: 3,
    }).setOrigin(0.5).setDepth(10);

    const hey = this.add.text(L.cx, L.h * (L.portrait ? 0.22 : 0.28), 'Hey,', {
      fontFamily: 'Cormorant Garamond, serif',
      fontSize: L.fs(48),
      color: '#f8f0e8',
    }).setOrigin(0.5).setAlpha(0).setDepth(10);

    const eya = this.add.text(L.cx, L.h * (L.portrait ? 0.32 : 0.38), '', {
      fontFamily: 'Cormorant Garamond, serif',
      fontSize: L.fs(L.portrait ? 72 : 96),
      fontStyle: '600',
      color: '#c9a227',
    }).setOrigin(0.5).setDepth(10);

    const sub = this.add.text(L.cx, L.h * (L.portrait ? 0.44 : 0.52),
      'Fatfouta packed her bags for London.\nShe needs your sudoku skills to explore the city.', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: L.fs(17),
        color: '#f8f0e8',
        align: 'center',
        lineSpacing: 8,
      }).setOrigin(0.5).setAlpha(0).setDepth(10);

    const catX = L.portrait ? L.cx : L.w * 0.75;
    const catY = L.portrait ? L.h * 0.58 : L.h * 0.68;
    this.fatfouta = new Fatfouta(this, catX, catY, L.portrait ? 0.65 : 0.8).setDepth(10).setAlpha(0);

    const btnY = L.portrait ? L.h * 0.78 : L.h * 0.72;
    const startBtn = makeGlowButton(this, L.cx, btnY, 'Begin the adventure  →', () => {
      this.cameras.main.fadeOut(500, 15, 12, 41);
      this.time.delayedCall(500, () => this.scene.start('Map'));
    }, { width: L.mobile ? L.w - 48 : 300 }).setAlpha(0).setDepth(10);

    this.tweens.add({ targets: hey, alpha: 1, duration: 700, delay: 300, ease: 'Power2' });

    const name = 'Eya';
    let i = 0;
    this.time.addEvent({
      delay: 70,
      repeat: name.length,
      callback: () => {
        if (i < name.length) {
          eya.setText(name.slice(0, ++i));
          eya.setAlpha(1);
        }
      },
      startAt: 700,
    });

    this.tweens.add({ targets: [sub, startBtn, this.fatfouta], alpha: 1, duration: 700, delay: 1200, ease: 'Power2' });
    showSpeech(this, catX, catY - 70, 'Eya! I brought snacks. And puzzles.', 3500);
    this.cameras.main.fadeIn(600);
  }

  update(_t, dt) {
    this.london.update(dt / 1000);
    this.london.draw(this.skyGfx, this.scale.width, this.scale.height, true);
  }
}
