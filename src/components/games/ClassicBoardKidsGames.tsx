import { useState } from 'react';
import { Heart, Play, RotateCcw, Star } from 'lucide-react';
import { soundFX } from '../../utils/audio';

interface GameProps {
  soundEnabled: boolean;
}

// ============================================================
// 4. Boy & Girl Rock Paper Scissors
// ============================================================
type RpsPick = 'Rock' | 'Paper' | 'Scissors';
const RPS_OPTIONS: RpsPick[] = ['Rock', 'Paper', 'Scissors'];

function decideRps(g: RpsPick, b: RpsPick): 'G' | 'B' | 'draw' {
  if (g === b) return 'draw';
  if (
    (g === 'Rock' && b === 'Scissors') ||
    (g === 'Paper' && b === 'Rock') ||
    (g === 'Scissors' && b === 'Paper')
  ) {
    return 'G';
  }
  return 'B';
}

export function RockPaperScissorsGame({ soundEnabled }: GameProps) {
  const [vsBot, setVsBot] = useState(true);
  const [girlPick, setGirlPick] = useState<RpsPick | null>(null);
  const [boyPick, setBoyPick] = useState<RpsPick | null>(null);
  const [result, setResult] = useState<'G' | 'B' | 'draw' | null>(null);
  const [scores, setScores] = useState({ G: 0, B: 0, draw: 0 });

  const resolve = (g: RpsPick, b: RpsPick) => {
    const r = decideRps(g, b);
    setGirlPick(g);
    setBoyPick(b);
    setResult(r);
    setScores((prev) => ({ ...prev, [r]: prev[r] + 1 }));
    if (r === 'draw') soundFX.hintChecked(soundEnabled);
    else soundFX.deductionSolved(soundEnabled);
  };

  const handleGirlPick = (pick: RpsPick) => {
    if (vsBot) {
      const bot = RPS_OPTIONS[Math.floor(Math.random() * 3)];
      resolve(pick, bot);
    } else {
      setGirlPick(pick);
      setBoyPick(null);
      setResult(null);
      soundFX.choice(soundEnabled);
    }
  };

  const handleBoyPick = (pick: RpsPick) => {
    if (!girlPick || vsBot) return;
    resolve(girlPick, pick);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5ECE6]/10 pb-4">
        <div>
          <p className="text-xs text-[#D4A96A]">Play Together · Boy &amp; Girl Classic</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5ECE6]">
            Rock Paper Scissors
          </h2>
        </div>
        <div className="inline-flex rounded-sm border border-[#F5ECE6]/12 bg-[#1A1519] p-1 gap-1">
          <button
            type="button"
            onClick={() => {
              setVsBot(false);
              setGirlPick(null);
              setBoyPick(null);
              setResult(null);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-[2px] cursor-pointer ${
              !vsBot ? 'bg-[#D4A96A] text-[#110E11]' : 'text-[#B7A6A0] hover:text-[#F5ECE6]'
            }`}
          >
            2 Players (Boy &amp; Girl)
          </button>
          <button
            type="button"
            onClick={() => {
              setVsBot(true);
              setGirlPick(null);
              setBoyPick(null);
              setResult(null);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-[2px] cursor-pointer ${
              vsBot ? 'bg-[#D4A96A] text-[#110E11]' : 'text-[#B7A6A0] hover:text-[#F5ECE6]'
            }`}
          >
            Play vs Bot
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 border-b border-[#F5ECE6]/10 pb-4 font-mono tabular-nums text-center">
        <div>
          <p className="text-2xl text-[#E68FA2]">{scores.G}</p>
          <p className="font-sans text-xs text-[#B7A6A0]">Girl Wins</p>
        </div>
        <div>
          <p className="text-2xl text-[#D4A96A]">{scores.B}</p>
          <p className="font-sans text-xs text-[#B7A6A0]">{vsBot ? 'Bot Wins' : 'Boy Wins'}</p>
        </div>
        <div>
          <p className="text-2xl text-[#F5ECE6]">{scores.draw}</p>
          <p className="font-sans text-xs text-[#B7A6A0]">Draws</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="border border-[#F5ECE6]/10 bg-[#1A1519] p-5 space-y-3">
          <p className="text-xs font-medium text-[#E68FA2]">
            {vsBot ? 'Your Pick (Girl)' : 'Step 1 · Girl Picks Secretly'}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {RPS_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleGirlPick(opt)}
                className="rounded-sm border border-[#F5ECE6]/15 bg-[#231D22] py-3 text-xs font-medium text-[#F5ECE6] hover:border-[#E68FA2] cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
          {!vsBot && girlPick && !result && (
            <p className="text-xs text-[#9AD0B3]">Girl locked in! Pass turn to Boy.</p>
          )}
        </div>

        <div className="border border-[#F5ECE6]/10 bg-[#1A1519] p-5 space-y-3">
          <p className="text-xs font-medium text-[#D4A96A]">
            {vsBot ? 'Bot Reveal' : 'Step 2 · Boy Picks'}
          </p>
          {vsBot ? (
            <p className="py-3 text-sm text-[#C8B9B2]">
              {boyPick ? `Bot picked: ${boyPick}` : 'Pick Rock, Paper, or Scissors to start!'}
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {RPS_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={!girlPick || Boolean(result)}
                  onClick={() => handleBoyPick(opt)}
                  className="rounded-sm border border-[#F5ECE6]/15 bg-[#231D22] py-3 text-xs font-medium text-[#F5ECE6] hover:border-[#D4A96A] disabled:opacity-40 cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {result && (
        <div className="border border-[#6EA88A]/45 bg-[#19211D] p-5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#F5ECE6]">
            <strong>{girlPick}</strong> vs <strong>{boyPick}</strong> —{' '}
            {result === 'G'
              ? 'Girl wins this round!'
              : result === 'B'
              ? `${vsBot ? 'Bot' : 'Boy'} wins this round!`
              : 'It’s a draw!'}
          </p>
          <button
            type="button"
            onClick={() => {
              setGirlPick(null);
              setBoyPick(null);
              setResult(null);
            }}
            className="rounded-sm bg-[#C83E5B] px-5 py-2 text-xs font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
          >
            Next Round
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================
// 5. Connect Four (Boy vs Girl)
// ============================================================
const ROWS = 6;
const COLS = 7;
type Disc = 'G' | 'B' | null;

function checkConnect4(grid: Disc[][]): 'G' | 'B' | 'draw' | null {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = grid[r][c];
      if (!p) continue;
      for (const [dr, dc] of dirs) {
        let count = 1;
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid[nr][nc] === p) {
            count++;
          } else break;
        }
        if (count === 4) return p;
      }
    }
  }
  return grid[0].every((c) => c !== null) ? 'draw' : null;
}

export function ConnectFourGame({ soundEnabled }: GameProps) {
  const empty = () => Array.from({ length: ROWS }, () => Array<Disc>(COLS).fill(null));
  const [grid, setGrid] = useState<Disc[][]>(empty);
  const [turn, setTurn] = useState<'G' | 'B'>('G');
  const [winner, setWinner] = useState<'G' | 'B' | 'draw' | null>(null);

  const drop = (col: number) => {
    if (winner) return;
    let targetRow = -1;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (grid[r][col] === null) {
        targetRow = r;
        break;
      }
    }
    if (targetRow === -1) return;

    const next = grid.map((row) => [...row]);
    next[targetRow][col] = turn;
    setGrid(next);

    const w = checkConnect4(next);
    if (w) {
      setWinner(w);
      soundFX.deductionSolved(soundEnabled);
    } else {
      soundFX.choice(soundEnabled);
      setTurn(turn === 'G' ? 'B' : 'G');
    }
  };

  const reset = () => {
    setGrid(empty());
    setTurn('G');
    setWinner(null);
    soundFX.choice(soundEnabled);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5ECE6]/10 pb-4">
        <div>
          <p className="text-xs text-[#D4A96A]">2-Player Board Game · Boy &amp; Girl</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5ECE6]">
            Connect Four
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-[#F5ECE6]">
            {winner === 'G'
              ? 'Winner: Girl (Heart)!'
              : winner === 'B'
              ? 'Winner: Boy (Star)!'
              : winner === 'draw'
              ? 'Friendly Draw!'
              : `Turn: ${turn === 'G' ? 'Girl (Heart)' : 'Boy (Star)'}`}
          </span>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#C83E5B] px-4 py-2 text-xs font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>New Game</span>
          </button>
        </div>
      </div>

      <div className="flex justify-center">
        <div className="w-full max-w-[520px] border border-[#F5ECE6]/15 bg-[#1A1519] p-3">
          <div className="grid grid-cols-7 gap-2 mb-2">
            {Array.from({ length: COLS }).map((_, col) => (
              <button
                key={col}
                type="button"
                disabled={Boolean(winner) || grid[0][col] !== null}
                onClick={() => drop(col)}
                className="rounded-sm border border-[#F5ECE6]/12 bg-[#231D22] py-1.5 text-xs font-mono text-[#D4A96A] hover:border-[#D4A96A] disabled:opacity-35 cursor-pointer"
              >
                ↓ {col + 1}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {grid.map((row, r) =>
              row.map((cell, c) => (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => drop(c)}
                  aria-label={`Drop in column ${c + 1}`}
                  className="aspect-square flex items-center justify-center rounded-full border border-[#F5ECE6]/10 bg-[#110E11] hover:border-[#D4A96A]/50 cursor-pointer"
                >
                  {cell === 'G' && <Heart className="h-6 w-6 text-[#E68FA2] fill-[#E68FA2]" />}
                  {cell === 'B' && <Star className="h-6 w-6 text-[#D4A96A] fill-[#D4A96A]" />}
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// 6. Simon Color Repeat
// ============================================================
const SIMON_COLORS = [
  { id: 0, label: 'Rose', bg: '#C83E5B' },
  { id: 1, label: 'Gold', bg: '#D4A96A' },
  { id: 2, label: 'Mint', bg: '#4BA87A' },
  { id: 3, label: 'Sky', bg: '#4C8AC9' },
];

export function SimonMemoryGame({ soundEnabled }: GameProps) {
  const [sequence, setSequence] = useState<number[]>([]);
  const [userStep, setUserStep] = useState(0);
  const [litColor, setLitColor] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'showing' | 'input' | 'lost'>('idle');
  const [level, setLevel] = useState(0);

  const playSequence = (seq: number[]) => {
    setStatus('showing');
    setUserStep(0);
    seq.forEach((col, i) => {
      window.setTimeout(() => {
        setLitColor(col);
        soundFX.choice(soundEnabled);
        window.setTimeout(() => setLitColor(null), 320);
      }, 520 * (i + 1));
    });
    window.setTimeout(() => {
      setStatus('input');
    }, 520 * (seq.length + 1));
  };

  const startGame = () => {
    const first = [Math.floor(Math.random() * 4)];
    setSequence(first);
    setLevel(1);
    playSequence(first);
  };

  const pressColor = (id: number) => {
    if (status !== 'input') return;
    setLitColor(id);
    window.setTimeout(() => setLitColor(null), 180);

    if (id !== sequence[userStep]) {
      soundFX.wrong(soundEnabled);
      setStatus('lost');
      return;
    }

    soundFX.hintChecked(soundEnabled);
    if (userStep + 1 === sequence.length) {
      const next = [...sequence, Math.floor(Math.random() * 4)];
      setSequence(next);
      setLevel(next.length);
      window.setTimeout(() => playSequence(next), 420);
    } else {
      setUserStep((s) => s + 1);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-5">
        <p className="text-xs text-[#D4A96A]">Memory Pattern Game · Great for Kids</p>
        <h2 className="font-display text-3xl font-semibold text-[#F5ECE6]">
          Simon Color Repeat
        </h2>
        <p className="text-sm text-[#C8B9B2] leading-relaxed">
          Watch the glowing color sequence carefully, then tap the buttons in the exact same order
          to level up!
        </p>
        <p className="font-mono text-xl tabular-nums text-[#D4A96A]">
          Level: {level}
        </p>
        <button
          type="button"
          onClick={startGame}
          className="inline-flex items-center gap-2 rounded-sm bg-[#C83E5B] px-6 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
        >
          {status === 'lost' ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span>{status === 'lost' ? 'Try Again' : 'Start Sequence'}</span>
        </button>
        {status === 'showing' && <p className="text-xs text-[#D4A96A]">Watch the colors...</p>}
        {status === 'input' && <p className="text-xs text-[#9AD0B3]">Your turn! Repeat the pattern.</p>}
        {status === 'lost' && <p className="text-xs text-[#E68FA2]">Oops! You reached Level {level}.</p>}
      </div>

      <div className="lg:col-span-7 flex justify-center">
        <div className="grid grid-cols-2 gap-4 w-full max-w-[360px] aspect-square border border-[#F5ECE6]/15 bg-[#1A1519] p-4">
          {SIMON_COLORS.map((c) => {
            const active = litColor === c.id;
            return (
              <button
                key={c.id}
                type="button"
                disabled={status !== 'input'}
                onClick={() => pressColor(c.id)}
                style={{
                  backgroundColor: active ? c.bg : `${c.bg}35`,
                  borderColor: c.bg,
                }}
                className={`rounded-sm border-2 font-display text-2xl font-semibold text-[#F5ECE6] transition-all duration-150 ${
                  active ? 'scale-[1.04]' : 'hover:opacity-90'
                } ${status === 'input' ? 'cursor-pointer' : 'cursor-default'}`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
