import Phaser from 'phaser';
import { createFatfoutaTexture } from '../objects/Fatfouta.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    this.load.setPath('');
  }

  create() {
    createFatfoutaTexture(this);

    // Particle textures
    const dot = this.make.graphics({ x: 0, y: 0, add: false });
    dot.fillStyle(0xffffff);
    dot.fillCircle(4, 4, 4);
    dot.generateTexture('particle', 8, 8);
    dot.destroy();

    const conf = this.make.graphics({ x: 0, y: 0, add: false });
    conf.fillStyle(0xffffff);
    conf.fillRect(0, 0, 8, 12);
    conf.generateTexture('confetti', 8, 12);
    conf.destroy();

    this.scene.start('Intro');
  }
}
