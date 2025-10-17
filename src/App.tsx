import { useState, useEffect, useCallback } from 'react';
import './App.css';

const ROWS = 20;
const COLS = 10;
const BLOCK_SIZE = 30;

type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
type Position = { x: number; y: number };
type Tetromino = {
  shape: number[][];
  color: string;
  type: TetrominoType;
};

const TETROMINOS: Record<TetrominoType, Omit<Tetromino, 'type'>> = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    color: '#00f0f0',
  },
  O: {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: '#f0f000',
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#a000f0',
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    color: '#00f000',
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    color: '#f00000',
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#0000f0',
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#f0a000',
  },
};

const createEmptyBoard = (): (string | null)[][] => {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
};

const randomTetromino = (): Tetromino => {
  const types: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
  const type = types[Math.floor(Math.random() * types.length)];
  return { ...TETROMINOS[type], type };
};

function App() {
  const [board, setBoard] = useState<(string | null)[][]>(createEmptyBoard());
  const [currentPiece, setCurrentPiece] = useState<Tetromino>(randomTetromino());
  const [position, setPosition] = useState<Position>({ x: 3, y: 0 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [level, setLevel] = useState(1);
  const [lines, setLines] = useState(0);

  const isValidMove = useCallback(
    (piece: Tetromino, pos: Position, currentBoard: (string | null)[][]): boolean => {
      for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
          if (piece.shape[y][x]) {
            const newX = pos.x + x;
            const newY = pos.y + y;

            if (newX < 0 || newX >= COLS || newY >= ROWS) {
              return false;
            }

            if (newY >= 0 && currentBoard[newY][newX]) {
              return false;
            }
          }
        }
      }
      return true;
    },
    []
  );

  const mergePiece = useCallback(() => {
    const newBoard = board.map(row => [...row]);
    for (let y = 0; y < currentPiece.shape.length; y++) {
      for (let x = 0; x < currentPiece.shape[y].length; x++) {
        if (currentPiece.shape[y][x]) {
          const boardY = position.y + y;
          const boardX = position.x + x;
          if (boardY >= 0 && boardY < ROWS && boardX >= 0 && boardX < COLS) {
            newBoard[boardY][boardX] = currentPiece.color;
          }
        }
      }
    }
    return newBoard;
  }, [board, currentPiece, position]);

  const clearLines = useCallback((boardToClear: (string | null)[][]): (string | null)[][] => {
    let linesCleared = 0;
    const newBoard = boardToClear.filter(row => {
      const isFull = row.every(cell => cell !== null);
      if (isFull) linesCleared++;
      return !isFull;
    });

    while (newBoard.length < ROWS) {
      newBoard.unshift(Array(COLS).fill(null));
    }

    if (linesCleared > 0) {
      setLines(prev => {
        const newLines = prev + linesCleared;
        setLevel(Math.floor(newLines / 10) + 1);
        return newLines;
      });
      setScore(prev => prev + linesCleared * 100 * level);
    }

    return newBoard;
  }, [level]);

  const rotatePiece = useCallback(() => {
    if (gameOver || isPaused) return;

    const rotated = currentPiece.shape[0].map((_, i) =>
      currentPiece.shape.map(row => row[i]).reverse()
    );

    const rotatedPiece = { ...currentPiece, shape: rotated };

    if (isValidMove(rotatedPiece, position, board)) {
      setCurrentPiece(rotatedPiece);
    }
  }, [currentPiece, position, board, isValidMove, gameOver, isPaused]);

  const moveDown = useCallback(() => {
    if (gameOver || isPaused) return;

    const newPos = { x: position.x, y: position.y + 1 };

    if (isValidMove(currentPiece, newPos, board)) {
      setPosition(newPos);
    } else {
      const mergedBoard = mergePiece();
      const clearedBoard = clearLines(mergedBoard);
      setBoard(clearedBoard);

      const newPiece = randomTetromino();
      const startPos = { x: 3, y: 0 };

      if (!isValidMove(newPiece, startPos, clearedBoard)) {
        setGameOver(true);
      } else {
        setCurrentPiece(newPiece);
        setPosition(startPos);
      }
    }
  }, [position, currentPiece, board, isValidMove, mergePiece, clearLines, gameOver, isPaused]);

  const moveLeft = useCallback(() => {
    if (gameOver || isPaused) return;

    const newPos = { x: position.x - 1, y: position.y };
    if (isValidMove(currentPiece, newPos, board)) {
      setPosition(newPos);
    }
  }, [position, currentPiece, board, isValidMove, gameOver, isPaused]);

  const moveRight = useCallback(() => {
    if (gameOver || isPaused) return;

    const newPos = { x: position.x + 1, y: position.y };
    if (isValidMove(currentPiece, newPos, board)) {
      setPosition(newPos);
    }
  }, [position, currentPiece, board, isValidMove, gameOver, isPaused]);

  const dropPiece = useCallback(() => {
    if (gameOver || isPaused) return;

    let newY = position.y;
    while (isValidMove(currentPiece, { x: position.x, y: newY + 1 }, board)) {
      newY++;
    }
    setPosition({ x: position.x, y: newY });
    setTimeout(moveDown, 50);
  }, [position, currentPiece, board, isValidMove, moveDown, gameOver, isPaused]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (gameOver) return;

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          moveLeft();
          break;
        case 'ArrowRight':
          e.preventDefault();
          moveRight();
          break;
        case 'ArrowDown':
          e.preventDefault();
          moveDown();
          break;
        case 'ArrowUp':
          e.preventDefault();
          rotatePiece();
          break;
        case ' ':
          e.preventDefault();
          dropPiece();
          break;
        case 'p':
        case 'P':
          e.preventDefault();
          setIsPaused(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [moveLeft, moveRight, moveDown, rotatePiece, dropPiece, gameOver]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const interval = setInterval(() => {
      moveDown();
    }, Math.max(100, 1000 - (level - 1) * 100));

    return () => clearInterval(interval);
  }, [moveDown, level, gameOver, isPaused]);

  const resetGame = () => {
    setBoard(createEmptyBoard());
    setCurrentPiece(randomTetromino());
    setPosition({ x: 3, y: 0 });
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setLevel(1);
    setLines(0);
  };

  const renderBoard = () => {
    const displayBoard = board.map(row => [...row]);

    for (let y = 0; y < currentPiece.shape.length; y++) {
      for (let x = 0; x < currentPiece.shape[y].length; x++) {
        if (currentPiece.shape[y][x]) {
          const boardY = position.y + y;
          const boardX = position.x + x;
          if (boardY >= 0 && boardY < ROWS && boardX >= 0 && boardX < COLS) {
            displayBoard[boardY][boardX] = currentPiece.color;
          }
        }
      }
    }

    return displayBoard;
  };

  const displayBoard = renderBoard();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="bg-black p-4 rounded-lg shadow-2xl">
          <div
            className="relative"
            style={{
              width: COLS * BLOCK_SIZE,
              height: ROWS * BLOCK_SIZE,
              backgroundColor: '#111',
            }}
          >
            {displayBoard.map((row, y) =>
              row.map((cell, x) => (
                <div
                  key={`${y}-${x}`}
                  style={{
                    position: 'absolute',
                    left: x * BLOCK_SIZE,
                    top: y * BLOCK_SIZE,
                    width: BLOCK_SIZE,
                    height: BLOCK_SIZE,
                    backgroundColor: cell || '#1a1a1a',
                    border: '1px solid #333',
                    boxShadow: cell ? 'inset 0 0 10px rgba(255,255,255,0.3)' : 'none',
                  }}
                />
              ))
            )}
            {gameOver && (
              <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center">
                <div className="text-white text-center">
                  <h2 className="text-4xl font-bold mb-4">Game Over!</h2>
                  <p className="text-xl mb-4">Score: {score}</p>
                  <button
                    onClick={resetGame}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition"
                  >
                    Play Again
                  </button>
                </div>
              </div>
            )}
            {isPaused && !gameOver && (
              <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center">
                <div className="text-white text-center">
                  <h2 className="text-4xl font-bold">Paused</h2>
                  <p className="text-lg mt-2">Press P to resume</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-gray-900 p-6 rounded-lg shadow-2xl text-white space-y-6">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              Tetris
            </h1>
            <div className="h-1 w-20 bg-gradient-to-r from-blue-400 to-purple-400 rounded"></div>
          </div>

          <div className="space-y-3">
            <div className="bg-gray-800 p-4 rounded">
              <p className="text-gray-400 text-sm">Score</p>
              <p className="text-3xl font-bold text-yellow-400">{score}</p>
            </div>
            <div className="bg-gray-800 p-4 rounded">
              <p className="text-gray-400 text-sm">Lines</p>
              <p className="text-3xl font-bold text-green-400">{lines}</p>
            </div>
            <div className="bg-gray-800 p-4 rounded">
              <p className="text-gray-400 text-sm">Level</p>
              <p className="text-3xl font-bold text-blue-400">{level}</p>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={resetGame}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition"
            >
              New Game
            </button>
            <button
              onClick={() => setIsPaused(prev => !prev)}
              disabled={gameOver}
              className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPaused ? 'Resume' : 'Pause'} (P)
            </button>
          </div>

          <div className="bg-gray-800 p-4 rounded">
            <h3 className="font-bold mb-3 text-lg">Controls</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Move Left:</span>
                <span className="font-mono bg-gray-700 px-2 py-1 rounded">←</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Move Right:</span>
                <span className="font-mono bg-gray-700 px-2 py-1 rounded">→</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Move Down:</span>
                <span className="font-mono bg-gray-700 px-2 py-1 rounded">↓</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Rotate:</span>
                <span className="font-mono bg-gray-700 px-2 py-1 rounded">↑</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Drop:</span>
                <span className="font-mono bg-gray-700 px-2 py-1 rounded">Space</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Pause:</span>
                <span className="font-mono bg-gray-700 px-2 py-1 rounded">P</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
