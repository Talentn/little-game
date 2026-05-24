/** Sudoku generator & solver */
const SIZE = 9;
const BOX = 3;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function isValid(board, row, col, num) {
  for (let i = 0; i < SIZE; i++) {
    if (board[row][i] === num || board[i][col] === num) return false;
  }
  const br = Math.floor(row / BOX) * BOX;
  const bc = Math.floor(col / BOX) * BOX;
  for (let r = br; r < br + BOX; r++) {
    for (let c = bc; c < bc + BOX; c++) {
      if (board[r][c] === num) return false;
    }
  }
  return true;
}

function solve(board) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) {
        for (const num of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
          if (isValid(board, r, c, num)) {
            board[r][c] = num;
            if (solve(board)) return true;
            board[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function generateFull() {
  const board = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  const firstRow = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  firstRow.forEach((n, i) => { board[0][i] = n; });
  solve(board);
  return board;
}

function countSolutions(board) {
  let count = 0;
  function backtrack(b) {
    if (count > 1) return;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (b[r][c] === 0) {
          for (let num = 1; num <= 9; num++) {
            if (isValid(b, r, c, num)) {
              b[r][c] = num;
              backtrack(b);
              b[r][c] = 0;
            }
          }
          return;
        }
      }
    }
    count++;
  }
  backtrack(board.map(row => [...row]));
  return count;
}

const CLUES = { easy: 42, medium: 32, hard: 26 };

export function generatePuzzle(difficulty = 'easy') {
  const solution = generateFull();
  const puzzle = solution.map(row => [...row]);
  const cells = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) cells.push([r, c]);
  }
  shuffle(cells);
  const target = CLUES[difficulty] ?? 38;
  let removed = 0;
  for (const [r, c] of cells) {
    if (removed >= 81 - target) break;
    const backup = puzzle[r][c];
    puzzle[r][c] = 0;
    const test = puzzle.map(row => [...row]);
    if (countSolutions(test) === 1) {
      removed++;
    } else {
      puzzle[r][c] = backup;
    }
  }
  return { puzzle, solution };
}

export function checkCell(solution, row, col, value) {
  return solution[row][col] === value;
}

export function isComplete(board, solution) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] !== solution[r][c]) return false;
    }
  }
  return true;
}

export function findHint(puzzle, solution, userBoard) {
  const empty = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (puzzle[r][c] === 0 && userBoard[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return null;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  return { row: r, col: c, value: solution[r][c] };
}
