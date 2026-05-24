import Phaser from 'phaser';

/** Procedurally draw Fatfouta onto a texture */
export function createFatfoutaTexture(scene, key = 'fatfouta') {
  if (scene.textures.exists(key)) return;

  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  // Tail (curved with line segments — Phaser Graphics has no quadraticCurveTo)
  g.lineStyle(10, 0xe8862a);
  g.beginPath();
  g.moveTo(30, 120);
  g.lineTo(20, 105);
  g.lineTo(12, 88);
  g.lineTo(8, 72);
  g.lineTo(15, 55);
  g.strokePath();
  g.lineStyle(6, 0xffb347);
  g.beginPath();
  g.moveTo(30, 120);
  g.lineTo(22, 106);
  g.lineTo(14, 90);
  g.lineTo(10, 74);
  g.lineTo(16, 58);
  g.strokePath();

  // Body
  g.fillStyle(0xffb347);
  g.fillEllipse(100, 115, 124, 104);
  g.fillStyle(0xffd89b, 0.6);
  g.fillEllipse(100, 125, 76, 64);

  // Head
  g.fillStyle(0xffb347);
  g.fillCircle(100, 62, 38);

  // Ears
  g.fillStyle(0xe8862a);
  g.fillTriangle(68, 35, 58, 8, 82, 28);
  g.fillTriangle(132, 35, 142, 8, 118, 28);
  g.fillStyle(0xffb6c1);
  g.fillTriangle(70, 32, 64, 14, 78, 26);
  g.fillTriangle(130, 32, 136, 14, 122, 26);

  // Eyes
  g.fillStyle(0xffffff);
  g.fillEllipse(84, 58, 20, 22);
  g.fillEllipse(116, 58, 20, 22);
  g.fillStyle(0x2d1b0e);
  g.fillEllipse(86, 59, 10, 12);
  g.fillEllipse(118, 59, 10, 12);
  g.fillStyle(0xffffff);
  g.fillCircle(88, 56, 2);
  g.fillCircle(120, 56, 2);

  // Nose
  g.fillStyle(0xffb6c1);
  g.fillTriangle(100, 68, 96, 72, 104, 72);

  // Paws
  g.fillStyle(0xffb347);
  g.fillEllipse(68, 158, 28, 20);
  g.fillEllipse(132, 158, 28, 20);

  g.generateTexture(key, 200, 180);
  g.destroy();
}

export class Fatfouta extends Phaser.GameObjects.Container {
  constructor(scene, x, y, scale = 0.7) {
    super(scene, x, y);
    scene.add.existing(this);

    this.cat = scene.add.image(0, 0, 'fatfouta').setScale(scale);
    this.add(this.cat);

    this.setSize(200 * scale, 180 * scale);
    this.setInteractive({ useHandCursor: true });

    scene.tweens.add({
      targets: this.cat,
      y: -6,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.on('pointerdown', () => this.react());
  }

  react(mood = 'happy') {
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.15,
      scaleY: 0.9,
      duration: 100,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
    return this;
  }

  celebrate() {
    this.scene.tweens.add({
      targets: this.cat,
      y: -20,
      angle: { from: -5, to: 5 },
      duration: 200,
      yoyo: true,
      repeat: 4,
    });
  }

  walkTo(x, y, duration = 1200) {
    return new Promise(resolve => {
      this.scene.tweens.add({
        targets: this,
        x,
        y,
        duration,
        ease: 'Sine.easeInOut',
        onComplete: resolve,
      });
    });
  }
}

export function showSpeech(scene, x, y, text, duration = 3500) {
  const bg = scene.add.graphics();
  const label = scene.add.text(0, 0, text, {
    fontFamily: 'Outfit, sans-serif',
    fontSize: '14px',
    color: '#1a1a2e',
    wordWrap: { width: 220 },
    align: 'center',
  }).setOrigin(0.5);

  const pad = 14;
  const w = label.width + pad * 2;
  const h = label.height + pad * 2;
  bg.fillStyle(0xffffff, 0.95);
  bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
  bg.fillTriangle(-8, h / 2, 8, h / 2, 0, h / 2 + 10);

  const bubble = scene.add.container(x, y, [bg, label]);
  bubble.setAlpha(0);
  bubble.setScale(0.5);

  scene.tweens.add({
    targets: bubble,
    alpha: 1,
    scale: 1,
    duration: 300,
    ease: 'Back.easeOut',
  });

  scene.time.delayedCall(duration, () => {
    scene.tweens.add({
      targets: bubble,
      alpha: 0,
      scale: 0.8,
      duration: 300,
      onComplete: () => bubble.destroy(),
    });
  });

  return bubble;
}
