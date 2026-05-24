import Phaser from 'phaser';
import { checkCell, isComplete } from '../sudoku.js';
import { vibrate } from '../utils/layout.js';

export class SudokuBoard extends Phaser.GameObjects.Container {
  constructor(scene, x, y, puzzle, solution, callbacks = {}, cellSize = 52) {
    super(scene, x, y);
    scene.add.existing(this);

    this.cellSize = cellSize;
    this.boardSize = cellSize * 9;
    this.puzzle = puzzle;
    this.solution = solution;
    this.userBoard = puzzle.map(r => [...r]);
    this.selected = null;
    this.cells = [];
    this.highlightGfx = null;
    this.callbacks = callbacks;

    this.drawBoard();
    this.drawNumpad();
  }

  drawBoard() {
    if (this.boardGfx) this.boardGfx.destroy();
    if (this.highlightGfx) this.highlightGfx.destroy();
    this.cells.forEach(({ bg, text, lines }) => {
      bg?.destroy();
      text?.destroy();
      lines?.forEach(l => l.destroy());
    });
    this.cells = [];

    const CELL = this.cellSize;
    const BOARD = this.boardSize;
    const fontSize = Math.max(14, Math.round(CELL * 0.52));

    const bg = this.scene.add.graphics();
    bg.fillStyle(0xffffff, 1);
    bg.fillRoundedRect(-6, -6, BOARD + 12, BOARD + 12, 8);
    bg.lineStyle(3, 0x1a1a2e);
    bg.strokeRoundedRect(-6, -6, BOARD + 12, BOARD + 12, 8);
    this.add(bg);
    this.boardGfx = bg;

    this.highlightGfx = this.scene.add.graphics().setAlpha(0.35);
    this.add(this.highlightGfx);

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const cx = c * CELL;
        const cy = r * CELL;
        const isFixed = this.puzzle[r][c] !== 0;
        const boxAlt = (Math.floor(c / 3) + Math.floor(r / 3)) % 2 === 0;
        const lines = [];

        const cellBg = this.scene.add.rectangle(
          cx + CELL / 2, cy + CELL / 2, CELL - 1, CELL - 1,
          boxAlt ? 0xf5f0e8 : 0xffffff
        );

        if (c === 2 || c === 5) {
          lines.push(this.scene.add.rectangle(cx + CELL, cy + CELL / 2, 2, CELL, 0x1a1a2e));
        }
        if (r === 2 || r === 5) {
          lines.push(this.scene.add.rectangle(cx + CELL / 2, cy + CELL, CELL, 2, 0x1a1a2e));
        }

        const val = this.userBoard[r][c];
        const text = this.scene.add.text(cx + CELL / 2, cy + CELL / 2, val ? String(val) : '', {
          fontFamily: 'Outfit, sans-serif',
          fontSize: `${fontSize}px`,
          fontStyle: isFixed ? '800' : '600',
          color: isFixed ? '#555555' : '#1a1a2e',
        }).setOrigin(0.5);

        if (!isFixed) {
          const hitPad = Math.max(8, CELL * 0.08);
          cellBg.setInteractive(
            new Phaser.Geom.Rectangle(-hitPad, -hitPad, CELL - 1 + hitPad * 2, CELL - 1 + hitPad * 2),
            Phaser.Geom.Rectangle.Contains
          );
          cellBg.on('pointerdown', () => this.selectCell(r, c, cellBg, boxAlt));
        } else {
          cellBg.setFillStyle(0xebe5dc);
        }

        this.add([cellBg, ...lines, text]);
        this.cells.push({ r, c, bg: cellBg, text, lines, isFixed, boxAlt });
      }
    }
  }

  drawHighlights(r, c) {
    const CELL = this.cellSize;
    const BOARD = this.boardSize;
    const g = this.highlightGfx;
    g.clear();
    g.fillStyle(0xc9a227, 0.2);
    g.fillRect(c * CELL, 0, CELL, BOARD);
    g.fillRect(0, r * CELL, BOARD, CELL);
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    g.fillStyle(0xc9a227, 0.12);
    g.fillRect(bc * CELL, br * CELL, CELL * 3, CELL * 3);
    g.fillStyle(0xc9a227, 0.45);
    g.fillRect(c * CELL, r * CELL, CELL, CELL);
  }

  selectCell(r, c, cellBg, boxAlt) {
    this.cells.forEach(cell => {
      if (!cell.isFixed) {
        cell.bg.setFillStyle(cell.boxAlt ? 0xf5f0e8 : 0xffffff);
      }
    });
    this.selected = [r, c];
    cellBg.setFillStyle(0xc9a227, 0.35);
    this.drawHighlights(r, c);
    vibrate(8);
    this.callbacks.onSelect?.(r, c);
  }

  drawNumpad() {
    if (this.numpad) this.numpad.destroy();
    this.numpad = this.scene.add.container(0, this.boardSize + 12);
    this.add(this.numpad);

    const gap = Math.max(3, this.cellSize * 0.08);
    let btnSize = this.cellSize * 0.82;
    const maxW = this.boardSize;
    if (10 * btnSize + 9 * gap > maxW) {
      btnSize = (maxW - 9 * gap) / 10;
    }
    btnSize = Math.max(28, Math.min(btnSize, 52));

    const totalW = 10 * btnSize + 9 * gap;
    let x = (this.boardSize - totalW) / 2 + btnSize / 2;
    const y = btnSize / 2 + 4;

    for (let n = 1; n <= 9; n++) {
      this.numpad.add(this.makeNumBtn(x, y, String(n), btnSize, () => this.placeNumber(n)));
      x += btnSize + gap;
    }
    this.numpad.add(this.makeNumBtn(x, y, '✕', btnSize, () => this.placeNumber(0), 0xe74c3c));
  }

  makeNumBtn(x, y, label, size, cb, color = 0x3d5a80) {
    const bg = this.scene.add.circle(x, y, size / 2, color, 0.9);
    bg.setStrokeStyle(2, 0xffffff, 0.25);
    bg.setInteractive(new Phaser.Geom.Circle(0, 0, size / 2 + 6), Phaser.Geom.Circle.Contains);
    const text = this.scene.add.text(x, y, label, {
      fontFamily: 'Outfit, sans-serif',
      fontSize: `${Math.max(16, Math.round(size * 0.42))}px`,
      color: '#ffffff',
      fontStyle: '600',
    }).setOrigin(0.5);

    bg.on('pointerdown', () => {
      this.scene.tweens.add({ targets: [bg, text], scale: 0.92, duration: 60, yoyo: true });
      cb();
    });

    return this.scene.add.container(0, 0, [bg, text]);
  }

  placeNumber(n) {
    if (!this.selected) return;
    const [r, c] = this.selected;
    if (this.puzzle[r][c] !== 0) return;

    if (n === 0) {
      this.userBoard[r][c] = 0;
      this.refreshCell(r, c);
      return;
    }

    const correct = checkCell(this.solution, r, c, n);
    this.userBoard[r][c] = n;
    this.refreshCell(r, c);

    const cell = this.cells.find(cl => cl.r === r && cl.c === c);
    if (correct) {
      cell.bg.setFillStyle(0xa8e6cf);
      vibrate(10);
      this.scene.tweens.add({ targets: cell.text, scale: 1.25, duration: 120, yoyo: true });
      this.scene.cameras.main.shake(80, 0.002);
      this.callbacks.onCorrect?.(r, c);
    } else {
      cell.bg.setFillStyle(0xffb3b3);
      vibrate([20, 30, 20]);
      this.scene.cameras.main.shake(120, 0.004);
      this.scene.tweens.add({
        targets: cell.text,
        x: cell.text.x + 6,
        duration: 50,
        yoyo: true,
        repeat: 2,
      });
      this.callbacks.onWrong?.(r, c);
      this.scene.time.delayedCall(450, () => {
        this.userBoard[r][c] = 0;
        this.refreshCell(r, c);
      });
      return;
    }

    if (isComplete(this.userBoard, this.solution)) {
      this.callbacks.onComplete?.();
    }
  }

  refreshCell(r, c) {
    const cell = this.cells.find(cl => cl.r === r && cl.c === c);
    if (cell) {
      cell.text.setText(this.userBoard[r][c] ? String(this.userBoard[r][c]) : '');
    }
    if (this.selected) this.drawHighlights(this.selected[0], this.selected[1]);
  }

  hint(row, col) {
    const cell = this.cells.find(cl => cl.r === row && cl.c === col);
    if (!cell) return;
    this.selectCell(row, col, cell.bg, cell.boxAlt);
    this.scene.tweens.add({
      targets: cell.bg,
      alpha: 0.5,
      duration: 250,
      yoyo: true,
      repeat: 4,
    });
  }
}
