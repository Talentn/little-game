import Phaser from 'phaser';
import { FATFOUTA_QUOTES, LANDMARKS } from '../landmarks.js';
import { gameState, pick } from '../gameState.js';
import { generatePuzzle, findHint } from '../sudoku.js';
import { makeGlowButton, makePanel } from '../utils/LondonRenderer.js';
import { Fatfouta, showSpeech } from '../objects/Fatfouta.js';
import { SudokuBoard } from '../objects/SudokuBoard.js';
import { getLayout, onResize, computeSudokuLayout, particleFreq, vibrate } from '../utils/layout.js';

export default class PuzzleScene extends Phaser.Scene {
  constructor() {
    super('Puzzle');
  }

  init(data) {
    this.landmark = data.landmark || gameState.currentLandmark || LANDMARKS[0];
    gameState.currentLandmark = this.landmark;
  }

  create() {
    const L = getLayout(this);
    onResize(this, { landmark: this.landmark });
    const lm = this.landmark;

    this.add.particles(0, 0, 'particle', {
      x: { min: 0, max: L.w },
      y: -10,
      scale: { min: 0.2, max: 0.6 },
      alpha: { min: 0.08, max: 0.25 },
      speedY: { min: 180, max: 320 },
      speedX: { min: -25, max: -8 },
      lifespan: 2500,
      frequency: particleFreq(L, 50, 120),
      tint: 0xaaccee,
      angle: { min: 86, max: 94 },
    }).setDepth(1);

    const bg = this.add.graphics().setDepth(0);
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e, 1);
    bg.fillRect(0, 0, L.w, L.h);

    if (L.portrait) {
      this.buildPortraitUI(L, lm);
    } else {
      this.buildLandscapeUI(L, lm);
    }

    this.startPuzzle();
    this.cameras.main.fadeIn(400);

    this.input.keyboard?.on('keydown', (e) => {
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 9) this.board?.placeNumber(n);
      if (e.key === 'Backspace' || e.key === 'Delete') this.board?.placeNumber(0);
    });
  }

  buildPortraitUI(L, lm) {
    const headerY = L.pad + 20;

    makeGlowButton(this, 58, headerY, '← Map', () => this.goMap(), {
      width: 88,
      color: 0x3d5a80,
      fontSize: 13,
    }).setDepth(10);

    this.add.text(L.cx, headerY, `${lm.emoji}  ${lm.name}`, {
      fontFamily: 'Cormorant Garamond, serif',
      fontSize: L.fs(22),
      color: '#ffffff',
    }).setOrigin(0.5).setDepth(10);

    this.fatfouta = new Fatfouta(this, L.w - 44, headerY, 0.38).setDepth(10);
    this.fatfouta.on('pointerdown', () => {
      showSpeech(this, L.cx, headerY + 50, pick(FATFOUTA_QUOTES.idle), 2200);
      this.fatfouta.react();
    });

    const footerTop = L.h - 118;
    this.statusText = this.add.text(L.cx, L.h - L.pad - 4, '', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: L.fs(13),
      color: '#c9a227',
      fontStyle: '600',
    }).setOrigin(0.5).setDepth(10);

    const diffs = ['easy', 'medium', 'hard'];
    const btnW = (L.w - L.pad * 2 - 12) / 3;
    this.diffBtns = [];
    diffs.forEach((d, i) => {
      const x = L.pad + btnW * i + btnW / 2 + 6;
      const btn = this.add.text(x, L.h - L.pad - 28, d.charAt(0).toUpperCase() + d.slice(1), {
        fontFamily: 'Outfit, sans-serif',
        fontSize: L.fs(11),
        color: gameState.difficulty === d ? '#1a1a2e' : '#ffffff',
        backgroundColor: gameState.difficulty === d ? '#c9a227' : '#ffffff22',
        padding: { x: 8, y: 6 },
      }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(10);
      btn.on('pointerdown', () => this.setDiff(d));
      this.diffBtns.push({ d, btn });
    });

    const actionY = footerTop + 28;
    makeGlowButton(this, L.w * 0.27, actionY, 'Hint 🐾', () => this.giveHint(), {
      width: L.w * 0.4,
      color: 0x4ecdc4,
      fontSize: 13,
    }).setDepth(10);

    makeGlowButton(this, L.w * 0.73, actionY, 'New', () => this.startPuzzle(), {
      width: L.w * 0.4,
      color: 0x3d5a80,
      fontSize: 13,
    }).setDepth(10);

    this.speechY = headerY + 36;
  }

  buildLandscapeUI(L, lm) {
    const panelW = L.mobile ? 210 : 280;
    makePanel(this, L.pad, L.pad, panelW, L.h - L.pad * 2, 0.1).setDepth(5);
    const px = L.pad + panelW / 2;

    makeGlowButton(this, px, L.pad + 28, '← Back to map', () => this.goMap(), {
      width: panelW - 40,
      color: 0x3d5a80,
      fontSize: 14,
    }).setDepth(10);

    this.add.text(px, L.pad + 72, lm.emoji, { fontSize: L.fs(34) }).setOrigin(0.5).setDepth(10);
    this.add.text(px, L.pad + 108, lm.name, {
      fontFamily: 'Cormorant Garamond, serif',
      fontSize: L.fs(26),
      color: '#ffffff',
    }).setOrigin(0.5).setDepth(10);
    this.add.text(px, L.pad + 142, lm.tagline, {
      fontFamily: 'Outfit, sans-serif',
      fontSize: L.fs(11),
      color: '#aaaaaa',
      wordWrap: { width: panelW - 32 },
      align: 'center',
    }).setOrigin(0.5).setDepth(10);

    this.fatfouta = new Fatfouta(this, px, L.pad + 210, 0.55).setDepth(10);
    this.speechY = L.pad + 290;

    this.diffBtns = [];
    ['easy', 'medium', 'hard'].forEach((d, i) => {
      const btn = this.add.text(L.pad + 24 + i * 68, L.h - L.pad - 100, d.slice(0, 1).toUpperCase() + d.slice(1), {
        fontFamily: 'Outfit, sans-serif',
        fontSize: L.fs(11),
        color: gameState.difficulty === d ? '#1a1a2e' : '#ffffff',
        backgroundColor: gameState.difficulty === d ? '#c9a227' : '#ffffff22',
        padding: { x: 10, y: 6 },
      }).setInteractive({ useHandCursor: true }).setDepth(10);
      btn.on('pointerdown', () => this.setDiff(d));
      this.diffBtns.push({ d, btn });
    });

    makeGlowButton(this, px, L.h - L.pad - 52, 'Fatfouta hint 🐾', () => this.giveHint(), {
      width: panelW - 40,
      color: 0x4ecdc4,
      fontSize: 14,
    }).setDepth(10);

    this.statusText = this.add.text(L.w - 200, L.h - L.pad, '', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: L.fs(16),
      color: '#c9a227',
      fontStyle: '600',
    }).setOrigin(0.5).setDepth(10);
  }

  setDiff(d) {
    gameState.difficulty = d;
    this.diffBtns?.forEach(({ d: diff, btn }) => {
      const active = diff === d;
      btn.setColor(active ? '#1a1a2e' : '#ffffff');
      btn.setBackgroundColor(active ? '#c9a227' : '#ffffff22');
    });
    this.startPuzzle();
  }

  startPuzzle() {
    if (this.board) this.board.destroy();
    const { puzzle, solution } = generatePuzzle(gameState.difficulty);
    const layout = computeSudokuLayout(this);

    this.board = new SudokuBoard(
      this,
      layout.boardX,
      layout.boardY,
      puzzle,
      solution,
      {
        onCorrect: () => {
          showSpeech(this, getLayout(this).portrait ? getLayout(this).cx : getLayout(this).pad + 140, this.speechY, pick(FATFOUTA_QUOTES.correct), 1800);
          this.fatfouta?.react();
        },
        onWrong: () => {
          showSpeech(this, getLayout(this).portrait ? getLayout(this).cx : getLayout(this).pad + 140, this.speechY, pick(FATFOUTA_QUOTES.wrong), 1800);
        },
        onComplete: () => this.onWin(),
      },
      layout.cell
    );
    this.board.setDepth(10);
    this.statusText?.setText('');
  }

  giveHint() {
    if (!this.board) return;
    const hint = findHint(this.board.puzzle, this.board.solution, this.board.userBoard);
    if (!hint) return;
    this.board.hint(hint.row, hint.col);
    vibrate(12);
    showSpeech(this, getLayout(this).portrait ? getLayout(this).cx : getLayout(this).pad + 140, this.speechY, pick(FATFOUTA_QUOTES.hint), 2200);
    this.fatfouta?.react();
  }

  goMap() {
    this.cameras.main.fadeOut(350, 15, 12, 41);
    this.time.delayedCall(350, () => this.scene.start('Map'));
  }

  onWin() {
    vibrate([20, 40, 20]);
    this.fatfouta?.celebrate();
    showSpeech(this, getLayout(this).portrait ? getLayout(this).cx : getLayout(this).pad + 140, this.speechY, pick(FATFOUTA_QUOTES.win), 2800);
    this.statusText?.setText('🎉 Landmark conquered!');
    this.cameras.main.flash(300, 201, 162, 39);

    const L = getLayout(this);
    this.add.particles(L.cx, 0, 'confetti', {
      scale: { min: 0.4, max: 1 },
      speed: { min: 80, max: 260 },
      angle: { min: 60, max: 120 },
      rotate: { min: 0, max: 360 },
      lifespan: 3500,
      gravityY: 180,
      quantity: L.mobile ? 4 : 8,
      frequency: particleFreq(L, 70, 140),
      tint: [0xe74c3c, 0xc9a227, 0x4ecdc4, 0x9b59b6, 0xffb347],
      emitting: true,
    }).setDepth(20);

    gameState.unlock(this.landmark.id);
    const idx = LANDMARKS.findIndex(l => l.id === this.landmark.id);
    if (idx >= 0 && idx < LANDMARKS.length - 1) {
      gameState.unlock(LANDMARKS[idx + 1].id);
    }

    this.time.delayedCall(2600, () => {
      this.cameras.main.fadeOut(450, 15, 12, 41);
      this.time.delayedCall(450, () => {
        this.scene.start(gameState.unlocked.length >= LANDMARKS.length ? 'Finale' : 'Map');
      });
    });
  }
}
