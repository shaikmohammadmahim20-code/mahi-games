import { useMemo, useState } from 'react';
import { HelpCircle, RotateCcw } from 'lucide-react';
import { soundFX } from '../../utils/audio';

interface SlidingPuzzleGameProps {
  soundEnabled: boolean;
}

const STORAGE_KEY = 'velvet-clue-puzzle-best-v1';

function isSolved(tiles: number[]): boolean {
  for (let i = 0; i < tiles.length - 1; i++) {
    if (tiles[i] !== i + 1) return false;
  }
  return tiles[tiles.length - 1] === 0;
}

function getNeighbors(emptyIdx: number, size: number): number[] {
  const row = Math.floor(emptyIdx / size);
  const col = emptyIdx % size;
  const result: number[] = [];
  if (row > 0) result.push(emptyIdx - size);
  if (row < size - 1) result.push(emptyIdx + size);
  if (col > 0) result.push(emptyIdx - 1);
  if (col < size - 1) result.push(emptyIdx + 1);
  return result;
}

// Always mathematically solvable because it performs valid random swaps from solved state
function createShuffledBoard(size: number): number[] {
  const total = size * size;
  const board = Array.from({ length: total - 1 }, (_, i) => i + 1);
  board.push(0);

  let emptyIdx = total - 1;
  let lastIdx = -1;
  const shuffles = size === 3 ? 42 : 95;

  for (let step = 0; step < shuffles; step++) {
    const neighbors = getNeighbors(emptyIdx, size).filter((n) => n !== lastIdx);
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [board[emptyIdx], board[pick]] = [board[pick], board[emptyIdx]];
    lastIdx = emptyIdx;
    emptyIdx = pick;
  }

  if (isSolved(board)) {
    const pick = getNeighbors(emptyIdx, size)[0];
    [board[emptyIdx], board[pick]] = [board[pick], board[emptyIdx]];
  }
  return board;
}

export function SlidingPuzzleGame({ soundEnabled }: SlidingPuzzleGameProps) {
  const [size, setSize] = useState<3 | 4>(3);
  const [tiles, setTiles] = useState<number[]>(() => createShuffledBoard(3));
  const [moves, setMoves] = useState(0);
  const [hintTile, setHintTile] = useState<number | null>(null);
  const [bestMoves, setBestMoves] = useState<Record<number, number>>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<number, number>) : {};
    } catch {
      return {};
    }
  });

  const solved = useMemo(() => isSolved(tiles), [tiles]);

  const startNew = (nextSize: 3 | 4 = size) => {
    setSize(nextSize);
    setTiles(createShuffledBoard(nextSize));
    setMoves(0);
    setHintTile(null);
    soundFX.choice(soundEnabled);
  };

  const handleTileClick = (tileIdx: number) => {
    if (solved) return;
    const emptyIdx = tiles.indexOf(0);
    const validMoves = getNeighbors(emptyIdx, size);
    if (!validMoves.includes(tileIdx)) return;

    const next = [...tiles];
    [next[emptyIdx], next[tileIdx]] = [next[tileIdx], next[emptyIdx]];
    setTiles(next);
    setHintTile(null);
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    if (isSolved(next)) {
      soundFX.deductionSolved(soundEnabled);
      setBestMoves((prev) => {
        const currentBest = prev[size];
        if (!currentBest || nextMoves < currentBest) {
          const updated = { ...prev, [size]: nextMoves };
          try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          } catch {
            // ignore
          }
          return updated;
        }
        return prev;
      });
    } else {
      soundFX.choice(soundEnabled);
    }
  };

  const showBestHint = () => {
    if (solved) return;
    const emptyIdx = tiles.indexOf(0);
    const neighbors = getNeighbors(emptyIdx, size);
    // Pick the movable tile that belongs closest to the empty slot
    let chosen = neighbors[0];
    let bestScore = -1;
    for (const nIdx of neighbors) {
      const val = tiles[nIdx];
      const goalIdx = val - 1;
      if (goalIdx === emptyIdx) {
        chosen = nIdx;
        break;
      }
      const distBefore =
        Math.abs(Math.floor(nIdx / size) - Math.floor(goalIdx / size)) +
        Math.abs((nIdx % size) - (goalIdx % size));
      const distAfter =
        Math.abs(Math.floor(emptyIdx / size) - Math.floor(goalIdx / size)) +
        Math.abs((emptyIdx % size) - (goalIdx % size));
      const gain = distBefore - distAfter;
      if (gain > bestScore) {
        bestScore = gain;
        chosen = nIdx;
      }
    }
    setHintTile(tiles[chosen]);
    soundFX.hintFound(soundEnabled);
  };

  const emptyIdx = tiles.indexOf(0);
  const movableIndices = getNeighbors(emptyIdx, size);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <p className="text-xs text-[#D4A96A]">Brain Puzzle · Kids &amp; Family Friendly</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5ECE6]">
            Sliding Tile Puzzle
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#C8B9B2]">
            Tap any glowing tile next to the empty space to slide the numbers into order from
            1 to {size * size - 1}. Every board is guaranteed solvable!
          </p>
        </div>

        <div className="inline-flex rounded-sm border border-[#F5ECE6]/12 bg-[#1A1519] p-1 gap-1">
          <button
            type="button"
            onClick={() => startNew(3)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-[2px] cursor-pointer whitespace-nowrap transition-colors ${
              size === 3 ? 'bg-[#D4A96A] text-[#110E11]' : 'text-[#B7A6A0] hover:text-[#F5ECE6]'
            }`}
          >
            3×3 Kids Easy
          </button>
          <button
            type="button"
            onClick={() => startNew(4)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-[2px] cursor-pointer whitespace-nowrap transition-colors ${
              size === 4 ? 'bg-[#D4A96A] text-[#110E11]' : 'text-[#B7A6A0] hover:text-[#F5ECE6]'
            }`}
          >
            4×4 Classic
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 border-y border-[#F5ECE6]/10 py-4">
          <div>
            <p className="font-mono text-2xl tabular-nums text-[#F5ECE6]">{moves}</p>
            <p className="text-xs text-[#B7A6A0]">Moves</p>
          </div>
          <div>
            <p className="font-mono text-2xl tabular-nums text-[#D4A96A]">
              {bestMoves[size] ?? '—'}
            </p>
            <p className="text-xs text-[#B7A6A0]">Best ({size}×{size})</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => startNew(size)}
            className="inline-flex items-center gap-2 rounded-sm bg-[#C83E5B] px-5 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Shuffle New Board</span>
          </button>
          <button
            type="button"
            disabled={solved}
            onClick={showBestHint}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#D4A96A]/60 px-4 py-2.5 text-xs font-medium text-[#D4A96A] hover:bg-[#D4A96A]/10 disabled:opacity-40 cursor-pointer"
          >
            <HelpCircle className="h-4 w-4" />
            <span>Highlight Hint</span>
          </button>
        </div>

        {hintTile !== null && !solved && (
          <p className="text-xs text-[#D4A96A]">
            Hint: Try sliding tile <strong className="font-mono">{hintTile}</strong> into the open space.
          </p>
        )}
      </div>

      <div className="lg:col-span-7 flex flex-col items-center">
        <div
          className="w-full max-w-[420px] aspect-square border border-[#F5ECE6]/15 bg-[#1A1519] p-3"
          aria-label="Sliding number puzzle grid"
        >
          <div
            className="grid h-full w-full gap-2.5"
            style={{
              gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
            }}
          >
            {tiles.map((value, idx) => {
              if (value === 0) {
                return (
                  <div
                    key="empty"
                    className="rounded-sm border border-dashed border-[#F5ECE6]/12 bg-[#110E11]"
                    aria-hidden="true"
                  />
                );
              }

              const inPlace = value === idx + 1;
              const movable = !solved && movableIndices.includes(idx);
              const isHinted = hintTile === value;

              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleTileClick(idx)}
                  disabled={!movable}
                  className={`flex items-center justify-center rounded-sm border font-display text-3xl sm:text-4xl font-semibold tabular-nums transition-all duration-150 ${
                    isHinted
                      ? 'border-[#D4A96A] bg-[#D4A96A] text-[#110E11] scale-[1.03]'
                      : solved || inPlace
                      ? 'border-[#6EA88A]/60 bg-[#1B2B23] text-[#F5ECE6]'
                      : movable
                      ? 'border-[#F5ECE6]/22 bg-[#272026] text-[#F5ECE6] hover:border-[#C83E5B] cursor-pointer'
                      : 'border-[#F5ECE6]/8 bg-[#1F191E] text-[#C8B9B2]'
                  }`}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </div>

        {solved && (
          <div className="mt-5 w-full max-w-[420px] border border-[#6EA88A]/50 bg-[#19211D] px-5 py-4 text-center text-sm text-[#F5ECE6]">
            Puzzle solved in <strong className="font-mono tabular-nums">{moves}</strong> moves! Great job!
          </div>
        )}
      </div>
    </div>
  );
}
