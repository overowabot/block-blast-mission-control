export type Grid = number[][];
export type Piece = number[][];

export const GRID_SIZE = 8;

export const createEmptyGrid = (): Grid => {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
};

export const PIECE_DEFINITIONS: Piece[] = [
  [[1]], 
  [[1, 1]], 
  [[1], [1]], 
  [[1, 1], [1, 1]], 
  [[1, 1, 1]], 
  [[1], [1], [1]], 
  [[1, 0], [1, 0], [1, 1]], 
  [[0, 1], [0, 1], [1, 1]], 
  [[1, 1, 1], [0, 1, 0]], 
  [[1, 1], [0, 1], [0, 1]], 
  [[1, 1, 1], [1, 0, 0]], 
  [[1, 1, 1], [0, 0, 1]], 
];

export const generateRandomPieces = (): Piece[] => {
  const pieces: Piece[] = [];
  for (let i = 0; i < 3; i++) {
    const randomIndex = Math.floor(Math.random() * PIECE_DEFINITIONS.length);
    pieces.push(PIECE_DEFINITIONS[randomIndex]);
  }
  return pieces;
};

export const canPlacePiece = (grid: Grid, piece: Piece, row: number, col: number): boolean => {
  for (let r = 0; r < piece.length; r++) {
    for (let c = 0; c < piece[r].length; c++) {
      if (piece[r][c] === 1) {
        const gridRow = row + r;
        const gridCol = col + c;
        if (gridRow < 0 || gridRow >= GRID_SIZE || gridCol < 0 || gridCol >= GRID_SIZE) return false;
        if (grid[gridRow][gridCol] !== 0) return false;
      }
    }
  }
  return true;
};

export const placePiece = (grid: Grid, piece: Piece, row: number, col: number): Grid => {
  const newGrid = grid.map((r) => [...r]);
  for (let r = 0; r < piece.length; r++) {
    for (let c = 0; c < piece[r].length; c++) {
      if (piece[r][c] === 1) {
        newGrid[row + r][col + c] = 1;
      }
    }
  }
  return newGrid;
};

export const clearLines = (grid: Grid) => {
  const newGrid = grid.map((r) => [...r]);
  const rowsToClear: number[] = [];
  const colsToClear: number[] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    if (newGrid[r].every((cell) => cell === 1)) rowsToClear.push(r);
  }
  for (let c = 0; c < GRID_SIZE; c++) {
    let isFull = true;
    for (let r = 0; r < GRID_SIZE; r++) {
      if (newGrid[r][c] !== 1) {
        isFull = false;
        break;
      }
    }
    if (isFull) colsToClear.push(c);
  }
  rowsToClear.forEach((r) => { newGrid[r] = Array(GRID_SIZE).fill(0); });
  colsToClear.forEach((c) => {
    for (let r = 0; r < GRID_SIZE; r++) { newGrid[r][c] = 0; }
  });
  return { grid: newGrid, clearedRows: rowsToClear, clearedCols: colsToClear };
};

export const isGameOver = (grid: Grid, pieces: Piece[]): boolean => {
  if (pieces.length === 0) return false;
  for (const piece of pieces) {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (canPlacePiece(grid, piece, r, c)) return false;
      }
    }
  }
  return true;
};
