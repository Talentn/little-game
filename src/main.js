import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';
import IntroScene from './scenes/IntroScene.js';
import MapScene from './scenes/MapScene.js';
import PuzzleScene from './scenes/PuzzleScene.js';
import FinaleScene from './scenes/FinaleScene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#0f0c29',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: Math.min(window.innerWidth, 1280),
    height: Math.min(window.innerHeight, 720),
    min: { width: 320, height: 480 },
  },
  scene: [BootScene, IntroScene, MapScene, PuzzleScene, FinaleScene],
  render: {
    antialias: true,
    powerPreference: 'high-performance',
    batchSize: 2048,
  },
  fps: {
    target: 60,
    forceSetTimeOut: false,
  },
  audio: { noAudio: true },
  input: {
    activePointers: 2,
  },
};

const game = new Phaser.Game(config);

window.addEventListener('orientationchange', () => {
  setTimeout(() => game.scale.refresh(), 200);
});

export default game;
