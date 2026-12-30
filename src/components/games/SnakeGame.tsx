import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { soundFX } from '../../utils/audio';

interface SnakeGameProps {
  soundEnabled: boolean;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type SpeedLevel = 'easy' | 'classic' | 'fast';
interface Point {
  x: number;
  y: number;
}

const GRID_SIZE = 14;
const SPEED_MS: Record<SpeedLevel, number> = {
  easy: 210,
  classic: 145,
  fast: 98,
};
const STORAGE_KEY = 'velvet-clue-snake-best-v1';

const INITIAL_SNAKE: Point[] = [
  { x: 6, y: 7 },
  { x: 5, y: 7 },
  { x: 4, y: 7 },
];

function spawnFood(snake: Point[]): Point {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

export function SnakeGame({ soundEnabled }: SnakeGameProps) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>(() => spawnFood(INITIAL_SNAKE));
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [speed, setSpeed] = useState<SpeedLevel>('easy');
  const [gameState, setGameState] = useState<'ready' | 'playing' | 'paused' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const dirRef = useRef<Direction>('RIGHT');
  const pendingDirRef = useRef<Direction>('RIGHT');
  const foodRef = useRef<Point>(food);

  useEffect(() => {
    foodRef.current = food;
  }, [food]);

  const queueDirection = useCallback((next: Direction) => {
    const current = dirRef.current;
    const opposite =
      (current === 'UP' && next === 'DOWN') ||
      (current === 'DOWN' && next === 'UP') ||
      (current === 'LEFT' && next === 'RIGHT') ||
      (current === 'RIGHT' && next === 'LEFT');
    if (!opposite) {
      pendingDirRef.current = next;
    }
  }, []);

  const startGame = useCallback(() => {
    const freshFood = spawnFood(INITIAL_SNAKE);
    setSnake(INITIAL_SNAKE);
    setFood(freshFood);
    foodRef.current = freshFood;
    setDirection('RIGHT');
    dirRef.current = 'RIGHT';
    pendingDirRef.current = 'RIGHT';
    setScore(0);
    setGameState('playing');
    soundFX.choice(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') queueDirection('UP');
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') queueDirection('DOWN');
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') queueDirection('LEFT');
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') queueDirection('RIGHT');
      else if (e.key === ' ') {
        setGameState((prev) =>
          prev === 'playing' ? 'paused' : prev === 'paused' ? 'playing' : prev
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [queueDirection]);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = window.setInterval(() => {
      setSnake((prevSnake) => {
        const nextDir = pendingDirRef.current;
        dirRef.current = nextDir;
        setDirection(nextDir);

        const head = prevSnake[0];
        const nextHead: Point = {
          x:
            nextDir === 'LEFT'
              ? head.x - 1
              : nextDir === 'RIGHT'
              ? head.x + 1
              : head.x,
          y:
            nextDir === 'UP'
              ? head.y - 1
              : nextDir === 'DOWN'
              ? head.y + 1
              : head.y,
        };

        const hitWall =
          nextHead.x < 0 ||
          nextHead.x >= GRID_SIZE ||
          nextHead.y < 0 ||
          nextHead.y >= GRID_SIZE;
        const hitSelf = prevSnake.some(
          (seg) => seg.x === nextHead.x && seg.y === nextHead.y
        );

        if (hitWall || hitSelf) {
          soundFX.wrong(soundEnabled);
          setGameState('gameover');
          return prevSnake;
        }

        const ateFood =
          nextHead.x === foodRef.current.x && nextHead.y === foodRef.current.y;
        const grown = [nextHead, ...prevSnake];
        if (!ateFood) {
          grown.pop();
          return grown;
        }

        soundFX.hintChecked(soundEnabled);
        const nextFood = spawnFood(grown);
        foodRef.current = nextFood;
        setFood(nextFood);
        setScore((prev) => {
          const updated = prev + 10;
          setBestScore((best) => {
            if (updated > best) {
              try {
                window.localStorage.setItem(STORAGE_KEY, String(updated));
              } catch {
                // ignore storage errors
              }
              return updated;
            }
            return best;
          });
          return updated;
        });
        return grown;
      });
    }, SPEED_MS[speed]);

    return () => window.clearInterval(timer);
  }, [gameState, speed, soundEnabled]);

  const snakeMap = new Map<string, number>();
  snake.forEach((p, idx) => snakeMap.set(`${p.x},${p.y}`, idx));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Info & Controls */}
      <div className="lg:col-span-5 space-y-6">
        <div>
          <p className="text-xs text-[#D4A96A]">Classic Family Arcade · Easy to Play</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5ECE6]">
            Golden Apple Snake
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#C8B9B2]">
            Guide the emerald snake across the garden grid to collect glowing crimson apples.
            Use arrow keys, WASD, or the big directional buttons below.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 border-y border-[#F5ECE6]/10 py-4">
          <div>
            <p className="font-mono text-2xl tabular-nums text-[#F5ECE6]">{score}</p>
            <p className="text-xs text-[#B7A6A0]">Score</p>
          </div>
          <div>
            <p className="font-mono text-2xl tabular-nums text-[#D4A96A]">{bestScore}</p>
            <p className="text-xs text-[#B7A6A0]">Best Score</p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-[#B7A6A0]">Speed Level</p>
          <div className="inline-flex rounded-sm border border-[#F5ECE6]/12 bg-[#1A1519] p-1 gap-1">
            {([
              { id: 'easy', label: 'Kids Easy' },
              { id: 'classic', label: 'Classic' },
              { id: 'fast', label: 'Fast' },
            ] as { id: SpeedLevel; label: string }[]).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSpeed(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-[2px] cursor-pointer whitespace-nowrap transition-colors ${
                  speed === opt.id
                    ? 'bg-[#D4A96A] text-[#110E11]'
                    : 'text-[#B7A6A0] hover:text-[#F5ECE6]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {gameState === 'ready' || gameState === 'gameover' ? (
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 rounded-sm bg-[#C83E5B] px-6 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
            >
              {gameState === 'gameover' ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{gameState === 'gameover' ? 'Play Again' : 'Start Game'}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() =>
                  setGameState((prev) => (prev === 'playing' ? 'paused' : 'playing'))
                }
                className="inline-flex items-center gap-2 rounded-sm bg-[#D4A96A] px-5 py-2.5 text-sm font-medium text-[#110E11] hover:bg-[#DFB97E] cursor-pointer"
              >
                {gameState === 'playing' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{gameState === 'playing' ? 'Pause' : 'Resume'}</span>
              </button>
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 rounded-sm border border-[#F5ECE6]/15 px-4 py-2.5 text-xs font-medium text-[#E2D4CC] hover:border-[#D4A96A] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restart</span>
              </button>
            </>
          )}
        </div>

        {/* Touch-friendly D-Pad for kids & mobile */}
        <div className="pt-2">
          <p className="text-xs text-[#8E7D78] mb-2">Touch Controls</p>
          <div className="grid grid-cols-3 gap-2 w-44">
            <div />
            <button
              type="button"
              aria-label="Move Up"
              onClick={() => {
                queueDirection('UP');
                if (gameState === 'ready') startGame();
              }}
              className="flex h-12 items-center justify-center rounded-sm border border-[#F5ECE6]/15 bg-[#1A1519] text-[#F5ECE6] hover:border-[#D4A96A] active:bg-[#2B232A] cursor-pointer"
            >
              <ArrowUp className="h-5 w-5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Move Left"
              onClick={() => {
                queueDirection('LEFT');
                if (gameState === 'ready') startGame();
              }}
              className="flex h-12 items-center justify-center rounded-sm border border-[#F5ECE6]/15 bg-[#1A1519] text-[#F5ECE6] hover:border-[#D4A96A] active:bg-[#2B232A] cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Move Down"
              onClick={() => {
                queueDirection('DOWN');
                if (gameState === 'ready') startGame();
              }}
              className="flex h-12 items-center justify-center rounded-sm border border-[#F5ECE6]/15 bg-[#1A1519] text-[#F5ECE6] hover:border-[#D4A96A] active:bg-[#2B232A] cursor-pointer"
            >
              <ArrowDown className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Move Right"
              onClick={() => {
                queueDirection('RIGHT');
                if (gameState === 'ready') startGame();
              }}
              className="flex h-12 items-center justify-center rounded-sm border border-[#F5ECE6]/15 bg-[#1A1519] text-[#F5ECE6] hover:border-[#D4A96A] active:bg-[#2B232A] cursor-pointer"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Right Snake Board */}
      <div className="lg:col-span-7 flex flex-col items-center">
        <div
          className="relative w-full max-w-[460px] aspect-square border border-[#F5ECE6]/15 bg-[#0F241A] p-2"
          aria-label="Snake game board"
        >
          <div
            className="grid h-full w-full gap-[2px]"
            style={{
              gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
              const x = idx % GRID_SIZE;
              const y = Math.floor(idx / GRID_SIZE);
              const snakeIdx = snakeMap.get(`${x},${y}`);
              const isHead = snakeIdx === 0;
              const isBody = snakeIdx !== undefined && snakeIdx > 0;
              const isFood = food.x === x && food.y === y;
              const checker = (x + y) % 2 === 0;

              return (
                <div
                  key={`${x}-${y}`}
                  className={`relative rounded-[3px] transition-colors duration-75 ${
                    isHead
                      ? 'bg-[#67D49A]'
                      : isBody
                      ? 'bg-[#3AA772]'
                      : isFood
                      ? 'bg-[#E14A6A] rounded-full scale-90'
                      : checker
                      ? 'bg-[#132E21]'
                      : 'bg-[#10271C]'
                  }`}
                >
                  {isHead && (
                    <span
                      className={`absolute inset-1 flex items-center justify-center text-[9px] font-bold text-[#0F241A] ${
                        direction === 'LEFT' ? '-scale-x-100' : ''
                      }`}
                    >
                      ••
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {(gameState === 'ready' || gameState === 'paused' || gameState === 'gameover') && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#110E11]/76 text-center px-6">
              <p className="font-display text-3xl font-semibold text-[#F5ECE6]">
                {gameState === 'ready'
                  ? 'Ready to Play?'
                  : gameState === 'paused'
                  ? 'Game Paused'
                  : 'Game Over'}
              </p>
              <p className="mt-2 text-sm text-[#C8B9B2]">
                {gameState === 'gameover'
                  ? `You scored ${score} points. Best: ${bestScore}.`
                  : 'Collect the crimson apples and avoid the walls.'}
              </p>
              <button
                type="button"
                onClick={
                  gameState === 'paused' ? () => setGameState('playing') : startGame
                }
                className="mt-5 rounded-sm bg-[#C83E5B] px-6 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
              >
                {gameState === 'ready'
                  ? 'Start Snake'
                  : gameState === 'paused'
                  ? 'Resume'
                  : 'Play Again'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
