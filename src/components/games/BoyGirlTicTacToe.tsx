import { useEffect, useState } from 'react';
import { Heart, RotateCcw, Star } from 'lucide-react';
import { soundFX } from '../../utils/audio';

interface BoyGirlTicTacToeProps {
  soundEnabled: boolean;
}

type CellValue = 'G' | 'B' | null;
type GameMode = '2p' | 'vs-bot';

const STORAGE_KEY = 'velvet-clue-ttt-v1';

interface ScoreState {
  girlName: string;
  boyName: string;
  girlWins: number;
  boyWins: number;
  draws: number;
}

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: CellValue[]): { winner: 'G' | 'B' | 'draw' | null; line: number[] } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'draw', line: [] };
  }
  return { winner: null, line: [] };
}

function loadScores(): ScoreState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { girlName: 'Girl', boyName: 'Boy', girlWins: 0, boyWins: 0, draws: 0 };
    const parsed = JSON.parse(raw) as Partial<ScoreState>;
    return {
      girlName: typeof parsed.girlName === 'string' && parsed.girlName.trim() ? parsed.girlName : 'Girl',
      boyName: typeof parsed.boyName === 'string' && parsed.boyName.trim() ? parsed.boyName : 'Boy',
      girlWins: typeof parsed.girlWins === 'number' ? parsed.girlWins : 0,
      boyWins: typeof parsed.boyWins === 'number' ? parsed.boyWins : 0,
      draws: typeof parsed.draws === 'number' ? parsed.draws : 0,
    };
  } catch {
    return { girlName: 'Girl', boyName: 'Boy', girlWins: 0, boyWins: 0, draws: 0 };
  }
}

function pickBotMove(board: CellValue[]): number {
  // 1. Win if possible
  for (const [a, b, c] of WIN_LINES) {
    const line = [board[a], board[b], board[c]];
    if (line.filter((v) => v === 'B').length === 2 && line.includes(null)) {
      return [a, b, c][line.indexOf(null)];
    }
  }
  // 2. Block Girl if she is about to win
  for (const [a, b, c] of WIN_LINES) {
    const line = [board[a], board[b], board[c]];
    if (line.filter((v) => v === 'G').length === 2 && line.includes(null)) {
      return [a, b, c][line.indexOf(null)];
    }
  }
  // 3. Take center, then corners, then edges
  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];
  const open = board.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
  return open[Math.floor(Math.random() * open.length)];
}

export function BoyGirlTicTacToe({ soundEnabled }: BoyGirlTicTacToeProps) {
  const [board, setBoard] = useState<CellValue[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'G' | 'B'>('G');
  const [mode, setMode] = useState<GameMode>('2p');
  const [scores, setScores] = useState<ScoreState>(() => loadScores());

  const { winner, line } = checkWinner(board);

  const persistScores = (next: ScoreState) => {
    setScores(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const applyMove = (idx: number, player: 'G' | 'B', currentBoard: CellValue[]) => {
    if (currentBoard[idx] !== null) return;
    const nextBoard = [...currentBoard];
    nextBoard[idx] = player;
    setBoard(nextBoard);

    const result = checkWinner(nextBoard);
    if (result.winner === 'G') {
      soundFX.deductionSolved(soundEnabled);
      persistScores({ ...scores, girlWins: scores.girlWins + 1 });
    } else if (result.winner === 'B') {
      soundFX.deductionSolved(soundEnabled);
      persistScores({ ...scores, boyWins: scores.boyWins + 1 });
    } else if (result.winner === 'draw') {
      soundFX.hintChecked(soundEnabled);
      persistScores({ ...scores, draws: scores.draws + 1 });
    } else {
      soundFX.choice(soundEnabled);
      setTurn(player === 'G' ? 'B' : 'G');
    }
  };

  // Bot plays smoothly when in vs-bot mode and it is Boy's turn
  useEffect(() => {
    if (mode !== 'vs-bot' || turn !== 'B' || winner !== null) return;
    const timer = window.setTimeout(() => {
      const move = pickBotMove(board);
      if (move >= 0) applyMove(move, 'B', board);
    }, 520);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, turn, winner, board]);

  const resetRound = (nextStarter: 'G' | 'B' = 'G') => {
    setBoard(Array(9).fill(null));
    setTurn(nextStarter);
    soundFX.choice(soundEnabled);
  };

  const resetScoreboard = () => {
    persistScores({ ...scores, girlWins: 0, boyWins: 0, draws: 0 });
    resetRound('G');
  };

  const girlLabel = scores.girlName.trim() || 'Girl';
  const boyLabel = mode === 'vs-bot' ? 'Boy (Bot)' : scores.boyName.trim() || 'Boy';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <p className="text-xs text-[#D4A96A]">Play Together · Boy &amp; Girl Same-Screen Game</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5ECE6]">
            Boy &amp; Girl Tic-Tac-Toe
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#C8B9B2]">
            Take turns on the same screen! Girl plays Heart, Boy plays Star—first to line up
            three wins the round. You can also play solo against a friendly Bot.
          </p>
        </div>

        {/* Mode toggle */}
        <div className="inline-flex rounded-sm border border-[#F5ECE6]/12 bg-[#1A1519] p-1 gap-1">
          <button
            type="button"
            onClick={() => {
              setMode('2p');
              resetRound('G');
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-[2px] cursor-pointer whitespace-nowrap transition-colors ${
              mode === '2p' ? 'bg-[#D4A96A] text-[#110E11]' : 'text-[#B7A6A0] hover:text-[#F5ECE6]'
            }`}
          >
            2 Players (Boy &amp; Girl)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('vs-bot');
              resetRound('G');
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-[2px] cursor-pointer whitespace-nowrap transition-colors ${
              mode === 'vs-bot' ? 'bg-[#D4A96A] text-[#110E11]' : 'text-[#B7A6A0] hover:text-[#F5ECE6]'
            }`}
          >
            Play vs Bot
          </button>
        </div>

        {/* Player names */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="ttt-girl-name" className="block text-xs text-[#E68FA2] mb-1">
              Girl Player (Heart)
            </label>
            <input
              id="ttt-girl-name"
              type="text"
              maxLength={14}
              value={scores.girlName}
              onChange={(e) => persistScores({ ...scores, girlName: e.target.value })}
              className="w-full rounded-sm border border-[#F5ECE6]/15 bg-[#1A1519] px-3 py-2 text-sm text-[#F5ECE6] focus:border-[#E68FA2] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ttt-boy-name" className="block text-xs text-[#D4A96A] mb-1">
              Boy Player (Star)
            </label>
            <input
              id="ttt-boy-name"
              type="text"
              maxLength={14}
              disabled={mode === 'vs-bot'}
              value={mode === 'vs-bot' ? 'Boy (Bot)' : scores.boyName}
              onChange={(e) => persistScores({ ...scores, boyName: e.target.value })}
              className="w-full rounded-sm border border-[#F5ECE6]/15 bg-[#1A1519] px-3 py-2 text-sm text-[#F5ECE6] disabled:opacity-60 focus:border-[#D4A96A] focus:outline-none"
            />
          </div>
        </div>

        {/* Scoreboard */}
        <div className="grid grid-cols-3 gap-4 border-y border-[#F5ECE6]/10 py-4">
          <div>
            <p className="font-mono text-2xl tabular-nums text-[#E68FA2]">{scores.girlWins}</p>
            <p className="text-xs text-[#B7A6A0] truncate">{girlLabel} Wins</p>
          </div>
          <div>
            <p className="font-mono text-2xl tabular-nums text-[#D4A96A]">{scores.boyWins}</p>
            <p className="text-xs text-[#B7A6A0] truncate">{boyLabel} Wins</p>
          </div>
          <div>
            <p className="font-mono text-2xl tabular-nums text-[#F5ECE6]">{scores.draws}</p>
            <p className="text-xs text-[#B7A6A0]">Draws</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => resetRound(winner === 'G' ? 'B' : 'G')}
            className="inline-flex items-center gap-2 rounded-sm bg-[#C83E5B] px-5 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>New Round</span>
          </button>
          <button
            type="button"
            onClick={resetScoreboard}
            className="rounded-sm border border-[#F5ECE6]/15 px-4 py-2.5 text-xs font-medium text-[#B7A6A0] hover:text-[#F5ECE6] cursor-pointer"
          >
            Reset Scores
          </button>
        </div>
      </div>

      {/* Right Board */}
      <div className="lg:col-span-7 flex flex-col items-center">
        <div className="mb-4 text-center">
          {winner === null ? (
            <p className="text-sm font-medium text-[#F5ECE6]">
              Turn:{' '}
              <span className={turn === 'G' ? 'text-[#E68FA2]' : 'text-[#D4A96A]'}>
                {turn === 'G' ? `${girlLabel} (Heart)` : `${boyLabel} (Star)`}
              </span>
            </p>
          ) : winner === 'draw' ? (
            <p className="text-sm font-medium text-[#F5ECE6]">It&apos;s a friendly draw!</p>
          ) : (
            <p className="text-sm font-medium text-[#9AD0B3]">
              Winner: {winner === 'G' ? `${girlLabel} (Heart)` : `${boyLabel} (Star)`}!
            </p>
          )}
        </div>

        <div
          className="w-full max-w-[390px] aspect-square border border-[#F5ECE6]/15 bg-[#1A1519] p-3"
          aria-label="Boy and Girl Tic-Tac-Toe board"
        >
          <div className="grid h-full w-full grid-cols-3 grid-rows-3 gap-2.5">
            {board.map((cell, idx) => {
              const isWinCell = line.includes(idx);
              const disabled =
                winner !== null || cell !== null || (mode === 'vs-bot' && turn === 'B');

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={disabled}
                  onClick={() => applyMove(idx, turn, board)}
                  aria-label={
                    cell === 'G'
                      ? `${girlLabel} Heart`
                      : cell === 'B'
                      ? `${boyLabel} Star`
                      : `Empty square ${idx + 1}`
                  }
                  className={`flex items-center justify-center rounded-sm border transition-all duration-150 ${
                    isWinCell
                      ? 'border-[#6EA88A] bg-[#1B2D24]'
                      : cell !== null
                      ? 'border-[#F5ECE6]/15 bg-[#231D22]'
                      : 'border-[#F5ECE6]/12 bg-[#141114] hover:border-[#D4A96A] cursor-pointer'
                  }`}
                >
                  {cell === 'G' && (
                    <Heart className="h-12 w-12 text-[#E68FA2] fill-[#E68FA2]/80" strokeWidth={1.6} />
                  )}
                  {cell === 'B' && (
                    <Star className="h-12 w-12 text-[#D4A96A] fill-[#D4A96A]/80" strokeWidth={1.6} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {winner !== null && (
          <button
            type="button"
            onClick={() => resetRound(winner === 'G' ? 'B' : 'G')}
            className="mt-5 rounded-sm bg-[#C83E5B] px-6 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
          >
            Play Again
          </button>
        )}
      </div>
    </div>
  );
}
