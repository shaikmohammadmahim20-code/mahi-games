import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, HelpCircle, RotateCcw } from 'lucide-react';
import type { StoryType } from '../types/game';
import { soundFX } from '../utils/audio';
import {
  BubblePopGame,
  CatchStarsGame,
  WhackAStarGame,
} from './games/ArcadeActionKidsGames';
import { BoyGirlTicTacToe } from './games/BoyGirlTicTacToe';
import {
  ColorMatchGame,
  HangmanGame,
  KidsMathQuizGame,
  KidsTriviaGame,
  WordScrambleGame,
} from './games/BrainLearningKidsGames';
import {
  ConnectFourGame,
  RockPaperScissorsGame,
  SimonMemoryGame,
} from './games/ClassicBoardKidsGames';
import { SlidingPuzzleGame } from './games/SlidingPuzzleGame';
import { SnakeGame } from './games/SnakeGame';
import { WordSearchGame } from './games/WordSearchGame';

interface MiniGamesViewProps {
  soundEnabled: boolean;
  onBackHome: () => void;
  onOpenHints: (storyType?: 'All Stories' | StoryType) => void;
}

type MiniGameTab =
  | 'tictactoe'
  | 'snake'
  | 'puzzle'
  | 'wordsearch'
  | 'memory'
  | 'cipher'
  | 'alibi'
  | 'whack'
  | 'catch'
  | 'bubbles'
  | 'rps'
  | 'connect4'
  | 'simon'
  | 'math'
  | 'scramble'
  | 'hangman'
  | 'colormatch'
  | 'trivia';

type GameCategory =
  | 'All Games'
  | 'Boy & Girl 2P'
  | 'Action & Arcade'
  | 'Puzzles & Words'
  | 'Kids Learning'
  | 'Clue Challenges';

const MINI_GAME_STORAGE_KEY = 'velvet-clue-minigames-v1';

interface MiniGameScores {
  cipherBestAttempts: number | null;
  alibiBestStreak: number;
  memoryBestMoves: number | null;
}

function loadMiniGameScores(): MiniGameScores {
  try {
    const raw = window.localStorage.getItem(MINI_GAME_STORAGE_KEY);
    if (!raw) return { cipherBestAttempts: null, alibiBestStreak: 0, memoryBestMoves: null };
    const parsed = JSON.parse(raw) as Partial<MiniGameScores>;
    return {
      cipherBestAttempts: typeof parsed.cipherBestAttempts === 'number' ? parsed.cipherBestAttempts : null,
      alibiBestStreak: typeof parsed.alibiBestStreak === 'number' ? parsed.alibiBestStreak : 0,
      memoryBestMoves: typeof parsed.memoryBestMoves === 'number' ? parsed.memoryBestMoves : null,
    };
  } catch {
    return { cipherBestAttempts: null, alibiBestStreak: 0, memoryBestMoves: null };
  }
}

function saveMiniGameScores(scores: MiniGameScores) {
  try {
    window.localStorage.setItem(MINI_GAME_STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // ignore storage errors
  }
}

// ============================================================
// 1. Vault Lock Cipher
// ============================================================
interface VaultCase {
  id: string;
  storyTitle: string;
  storyType: StoryType;
  code: string;
  prompt: string;
  hintText: string;
}

const VAULT_CASES: VaultCase[] = [
  {
    id: 'vc-1',
    storyTitle: 'The Crimson Masquerade',
    storyType: 'Romantic Suspense',
    code: '1156',
    prompt: 'Crack the lagoon ferry lock before midnight chimes seal the palazzo gate.',
    hintText: 'Four minutes before 12:00 AM is the exact escape window stamped on the clue.',
  },
  {
    id: 'vc-2',
    storyTitle: 'Letters in the Glasshouse',
    storyType: 'Midnight Mystery',
    code: '1117',
    prompt: 'Open the conservatory archive tin frozen by the uncracked silver pocket watch.',
    hintText: 'The stopped watch hands pointed to eleven-seventeen.',
  },
  {
    id: 'vc-3',
    storyTitle: 'Blackout on the 42nd Floor',
    storyType: 'Psychological Thriller',
    code: '4230',
    prompt: 'Override the penthouse backup panel before cameras reboot at half past midnight.',
    hintText: 'Combine the floor number (42) with the reboot minute (30).',
  },
  {
    id: 'vc-4',
    storyTitle: 'The Velvet Vault',
    storyType: 'Heist & Desire',
    code: '2309',
    prompt: 'Unlock the east-wing jewel desk holding the hollow brass key.',
    hintText: 'Private sale hour (23) paired with the nine chimes heard downstairs (09).',
  },
];

interface CipherGuess {
  value: string;
  exact: number;
  misplaced: number;
}

function scoreGuess(secret: string, guess: string): { exact: number; misplaced: number } {
  let exact = 0;
  const secretRest: string[] = [];
  const guessRest: string[] = [];

  for (let i = 0; i < 4; i++) {
    if (guess[i] === secret[i]) {
      exact++;
    } else {
      secretRest.push(secret[i]);
      guessRest.push(guess[i]);
    }
  }

  let misplaced = 0;
  for (const ch of guessRest) {
    const idx = secretRest.indexOf(ch);
    if (idx !== -1) {
      misplaced++;
      secretRest.splice(idx, 1);
    }
  }

  return { exact, misplaced };
}

function CipherGame({
  soundEnabled,
  bestAttempts,
  onWin,
}: {
  soundEnabled: boolean;
  bestAttempts: number | null;
  onWin: (attempts: number) => void;
}) {
  const [caseIndex, setCaseIndex] = useState(0);
  const [input, setInput] = useState('');
  const [guesses, setGuesses] = useState<CipherGuess[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const activeCase = VAULT_CASES[caseIndex];
  const maxAttempts = 6;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== 'playing' || input.length !== 4) return;
    const { exact, misplaced } = scoreGuess(activeCase.code, input);
    const next = [...guesses, { value: input, exact, misplaced }];
    setGuesses(next);
    setInput('');

    if (exact === 4) {
      setStatus('won');
      soundFX.deductionSolved(soundEnabled);
      onWin(next.length);
    } else if (next.length >= maxAttempts) {
      setStatus('lost');
      soundFX.wrong(soundEnabled);
    } else {
      soundFX.choice(soundEnabled);
    }
  };

  const resetCase = (nextIndex: number) => {
    setCaseIndex(nextIndex);
    setGuesses([]);
    setInput('');
    setShowHint(false);
    setStatus('playing');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-5">
        <p className="text-xs text-[#D4A96A]">
          {activeCase.storyType} · {activeCase.storyTitle}
        </p>
        <h2 className="font-display text-3xl font-semibold text-[#F5ECE6]">
          Vault Lock Cipher
        </h2>
        <p className="text-sm leading-relaxed text-[#C8B9B2]">{activeCase.prompt}</p>

        <div className="flex flex-wrap gap-2 pt-2">
          {VAULT_CASES.map((vc, idx) => (
            <button
              key={vc.id}
              type="button"
              onClick={() => resetCase(idx)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm cursor-pointer transition-colors ${
                idx === caseIndex
                  ? 'bg-[#D4A96A] text-[#110E11]'
                  : 'bg-[#1A1519] text-[#B7A6A0] hover:text-[#F5ECE6]'
              }`}
            >
              Case 0{idx + 1}
            </button>
          ))}
        </div>

        <div className="border-t border-[#F5ECE6]/10 pt-4 space-y-2 text-xs text-[#B7A6A0]">
          <p className="font-mono tabular-nums">
            Attempts left: {maxAttempts - guesses.length}/{maxAttempts}
            {bestAttempts !== null && (
              <>
                <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
                <span>Best: {bestAttempts} tries</span>
              </>
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              setShowHint(true);
              soundFX.hintFound(soundEnabled);
            }}
            className="inline-flex items-center gap-1.5 text-[#D4A96A] hover:text-[#F5ECE6] cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>{showHint ? 'Clue Revealed Below' : 'Check Case Hint'}</span>
          </button>
          {showHint && (
            <p className="bg-[#231D22] border border-[#D4A96A]/35 px-3.5 py-2.5 text-xs text-[#F5ECE6]">
              {activeCase.hintText}
            </p>
          )}
        </div>
      </div>

      <div className="lg:col-span-7 border border-[#F5ECE6]/10 bg-[#1A1519] p-6 space-y-5">
        <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={input}
            disabled={status !== 'playing'}
            onChange={(e) => setInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="4-digit code"
            aria-label="Enter 4-digit vault code"
            className="w-44 rounded-sm border border-[#F5ECE6]/15 bg-[#110E11] px-4 py-2.5 font-mono text-lg tracking-[0.28em] tabular-nums text-[#F5ECE6] placeholder:tracking-normal placeholder:text-xs placeholder:text-[#8E7D78] focus:border-[#D4A96A] focus:outline-none"
          />
          <button
            type="submit"
            disabled={status !== 'playing' || input.length !== 4}
            className="rounded-sm bg-[#C83E5B] px-6 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed transition-colors"
          >
            Test Code
          </button>
          <button
            type="button"
            onClick={() => resetCase((caseIndex + 1) % VAULT_CASES.length)}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs text-[#B7A6A0] hover:text-[#F5ECE6] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Next Case</span>
          </button>
        </form>

        <div className="space-y-2">
          {guesses.length === 0 ? (
            <p className="text-xs text-[#8E7D78] py-4">
              Enter any 4 digits to begin testing the brass tumblers.
            </p>
          ) : (
            guesses.map((g, idx) => (
              <div
                key={`${g.value}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F5ECE6]/8 py-2.5 text-xs"
              >
                <span className="font-mono text-base tracking-[0.22em] tabular-nums text-[#F5ECE6]">
                  {g.value}
                </span>
                <span className="font-mono tabular-nums text-[#B7A6A0]">
                  <span className="text-[#9AD0B3]">{g.exact} exact</span>
                  <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
                  <span className="text-[#D4A96A]">{g.misplaced} right digit, wrong spot</span>
                </span>
              </div>
            ))
          )}
        </div>

        {status === 'won' && (
          <div className="border border-[#6EA88A]/50 bg-[#19211D] p-4 text-sm text-[#F5ECE6]">
            Vault unlocked in <strong className="font-mono tabular-nums">{guesses.length}</strong>{' '}
            {guesses.length === 1 ? 'attempt' : 'attempts'}. Code verified:{' '}
            <span className="font-mono text-[#9AD0B3]">{activeCase.code}</span>.
          </div>
        )}
        {status === 'lost' && (
          <div className="border border-[#C83E5B]/50 bg-[#27151A] p-4 text-sm text-[#F5ECE6]">
            Tumblers jammed. The real combination was{' '}
            <span className="font-mono text-[#F08EA3]">{activeCase.code}</span>. Try another case.
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// 2. Alibi Lie Detector
// ============================================================
interface AlibiQuestion {
  id: string;
  storyTitle: string;
  storyType: StoryType;
  suspect: string;
  claim: string;
  options: { label: string; isLie: boolean; proof: string }[];
}

const ALIBI_QUESTIONS: AlibiQuestion[] = [
  {
    id: 'aq-1',
    storyTitle: 'The Crimson Masquerade',
    storyType: 'Romantic Suspense',
    suspect: 'Lorenzo, Private Secretary',
    claim: '“I never left the warm ballroom during the midnight waltz, and I know nothing about any canal boat.”',
    options: [
      { label: 'His velvet cuff is soaked in sea-salt mist', isLie: true, proof: 'Salt rings along his sleeve prove he signaled the launch on the dock.' },
      { label: 'He wore a black wool suit', isLie: false, proof: 'Formal attire matches every guest inside the palazzo.' },
      { label: 'He carried a silver watch', isLie: false, proof: 'Nothing suspicious about a pocket watch.' },
    ],
  },
  {
    id: 'aq-2',
    storyTitle: 'Harbor After Rain',
    storyType: 'Psychological Thriller',
    suspect: 'Night Watchman',
    claim: '“No boat entered berth 4 tonight—everything sat locked and ice-cold since 10:00 PM.”',
    options: [
      { label: 'The rain slowed down at midnight', isLie: false, proof: 'Weather changes match the coast forecast.' },
      { label: 'The mahogany engine casing is still burning hot', isLie: true, proof: 'Cooling lines stay hot only ~20 minutes after docking.' },
      { label: 'The brass pier lamp stayed glowing', isLie: false, proof: 'Harbor lamps stay on throughout foggy nights.' },
    ],
  },
  {
    id: 'aq-3',
    storyTitle: 'Blackout on the 42nd Floor',
    storyType: 'Psychological Thriller',
    suspect: 'Tower Security Chief',
    claim: '“A city-wide lightning strike knocked out every streetlight and tower in London simultaneously.”',
    options: [
      { label: 'Rain streaked the glass windows', isLie: false, proof: 'A real storm was moving over the river.' },
      { label: 'The emergency candle burned half a wax drop', isLie: false, proof: 'That proves someone was in the room recently, not that the whole city died.' },
      { label: 'Cars and traffic lamps kept glowing forty-two floors below', isLie: true, proof: 'Only the penthouse subnet was cut intentionally.' },
    ],
  },
  {
    id: 'aq-4',
    storyTitle: 'Letters in the Glasshouse',
    storyType: 'Midnight Mystery',
    suspect: 'Estate Caretaker',
    claim: '“Nobody touched those envelopes in fifty years—every single one dates to the 1940s.”',
    options: [
      { label: 'Ferns grew beside the fountain', isLie: false, proof: 'Botanical beds have thrived there for decades.' },
      { label: 'Letter Seven glistens with fresh modern fountain ink', isLie: true, proof: 'Modern iron-gall sheen proves it was sealed within the last month.' },
      { label: 'The iron table stood near the rose panes', isLie: false, proof: 'The furniture placement is completely normal.' },
    ],
  },
  {
    id: 'aq-5',
    storyTitle: 'Alibi in the Snow',
    storyType: 'Midnight Mystery',
    suspect: 'Anonymous Note',
    claim: '“The stranger who burned the envelope ran out the front door into the pine woods minutes ago.”',
    options: [
      { label: 'Unbroken fresh snow covers the entire clearing outside', isLie: true, proof: 'Zero footprints prove nobody left through the storm door.' },
      { label: 'The hearth fire glowed bright amber', isLie: false, proof: 'A roaring fire matches the freezing blizzard.' },
      { label: 'Two ceramic mugs sat on stone', isLie: false, proof: 'The mugs tell you someone stayed indoors.' },
    ],
  },
  {
    id: 'aq-6',
    storyTitle: 'Midnight Sleeper Car',
    storyType: 'Romantic Suspense',
    suspect: 'Border Inspector',
    claim: '“That pencil note warning you about Brno must have been left back in Vienna station hours ago.”',
    options: [
      { label: 'Rain blurred the corridor windows', isLie: false, proof: 'Storm weather lasted along the whole valley.' },
      { label: 'The train passed through a stone tunnel', isLie: false, proof: 'Tunnels are routine along the route.' },
      { label: 'The graphite note still smears freshly against your fingertip', isLie: true, proof: 'Freshly smudged pencil means the writer is still inside the carriage.' },
    ],
  },
];

function AlibiGame({
  soundEnabled,
  bestStreak,
  onStreakChange,
}: {
  soundEnabled: boolean;
  bestStreak: number;
  onStreakChange: (streak: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const q = ALIBI_QUESTIONS[index];
  const answered = selectedIdx !== null;
  const chosenOption = answered ? q.options[selectedIdx] : null;

  const pickOption = (optIdx: number) => {
    if (answered) return;
    setSelectedIdx(optIdx);
    const isLie = q.options[optIdx].isLie;
    if (isLie) {
      soundFX.hintChecked(soundEnabled);
      const next = streak + 1;
      setStreak(next);
      if (next > bestStreak) onStreakChange(next);
    } else {
      soundFX.wrong(soundEnabled);
      setStreak(0);
    }
  };

  const nextQuestion = () => {
    setSelectedIdx(null);
    setIndex((prev) => (prev + 1) % ALIBI_QUESTIONS.length);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5ECE6]/10 pb-4">
        <div>
          <p className="text-xs text-[#D4A96A]">
            {q.storyType} · {q.storyTitle}
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5ECE6]">
            Alibi Lie Detector
          </h2>
        </div>

        <p className="font-mono text-xs tabular-nums text-[#B7A6A0]">
          Streak: <span className="text-[#9AD0B3]">{streak}</span>
          <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
          Best: <span className="text-[#D4A96A]">{bestStreak}</span>
          <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
          Case {index + 1}/{ALIBI_QUESTIONS.length}
        </p>
      </div>

      <div className="border border-[#F5ECE6]/10 bg-[#1A1519] p-6 md:p-8 space-y-6">
        <div>
          <p className="text-xs text-[#B7A6A0]">Suspect Statement · {q.suspect}</p>
          <p className="mt-2 font-display text-2xl leading-relaxed text-[#F5ECE6]">
            {q.claim}
          </p>
        </div>

        <p className="text-xs text-[#D4A96A]">Which clue breaks this alibi?</p>

        <div className="space-y-2.5">
          {q.options.map((opt, idx) => {
            const isPicked = selectedIdx === idx;
            return (
              <button
                key={opt.label}
                type="button"
                disabled={answered}
                onClick={() => pickOption(idx)}
                className={`w-full text-left border px-5 py-3.5 text-sm transition-colors ${
                  answered && opt.isLie
                    ? 'border-[#6EA88A] bg-[#19211D] text-[#F5ECE6]'
                    : answered && isPicked && !opt.isLie
                    ? 'border-[#C83E5B] bg-[#27151A] text-[#F5ECE6]'
                    : answered
                    ? 'border-[#F5ECE6]/6 bg-[#141114] text-[#8E7D78]'
                    : 'border-[#F5ECE6]/12 bg-[#231D22] text-[#F5ECE6] hover:border-[#D4A96A] cursor-pointer'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {chosenOption && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-[#F5ECE6]/10">
            <p
              className={`text-xs leading-relaxed ${
                chosenOption.isLie ? 'text-[#9AD0B3]' : 'text-[#E06C84]'
              }`}
            >
              {chosenOption.isLie ? 'Lie caught — ' : 'Missed contradiction — '}
              {chosenOption.proof}
            </p>
            <button
              type="button"
              onClick={nextQuestion}
              className="rounded-sm bg-[#C83E5B] px-5 py-2 text-xs font-medium text-[#F5ECE6] hover:bg-[#D84E6B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Next Suspect
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// 3. Midnight Clue Match (Memory Pairing)
// ============================================================
const MEMORY_PAIRS: { pairId: string; a: string; b: string; story: string }[] = [
  { pairId: 'p1', a: 'Wax Seal', b: 'Left-Hand Print', story: 'Crimson Masquerade' },
  { pairId: 'p2', a: 'Ferry Stub', b: '11:56 Chime', story: 'Crimson Masquerade' },
  { pairId: 'p3', a: 'Hollow Key', b: 'Fraud Ledger', story: 'Velvet Vault' },
  { pairId: 'p4', a: 'Stopped Watch', b: 'Blue Paper Scrap', story: 'Glasshouse' },
  { pairId: 'p5', a: 'Red Rose', b: 'Follow-Spot', story: 'Last Encore' },
  { pairId: 'p6', a: 'TO M.A.L.', b: 'Alpine Lodge', story: 'Alibi in the Snow' },
];

interface DeckCard {
  id: string;
  pairId: string;
  label: string;
  story: string;
}

function buildShuffledDeck(): DeckCard[] {
  const deck: DeckCard[] = MEMORY_PAIRS.flatMap((pair) => [
    { id: `${pair.pairId}-a`, pairId: pair.pairId, label: pair.a, story: pair.story },
    { id: `${pair.pairId}-b`, pairId: pair.pairId, label: pair.b, story: pair.story },
  ]);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function MemoryMatchGame({
  soundEnabled,
  bestMoves,
  onComplete,
}: {
  soundEnabled: boolean;
  bestMoves: number | null;
  onComplete: (moves: number) => void;
}) {
  const [deck, setDeck] = useState<DeckCard[]>(() => buildShuffledDeck());
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [twoPlayer, setTwoPlayer] = useState(true);
  const [turn, setTurn] = useState<'G' | 'B'>('G');
  const [pairScores, setPairScores] = useState<{ G: number; B: number }>({ G: 0, B: 0 });

  const allMatched = matchedPairIds.length === MEMORY_PAIRS.length;

  useEffect(() => {
    if (flippedIds.length !== 2) return;
    const [firstId, secondId] = flippedIds;
    const first = deck.find((c) => c.id === firstId);
    const second = deck.find((c) => c.id === secondId);
    if (!first || !second) return;

    setLocked(true);
    const timer = window.setTimeout(() => {
      if (first.pairId === second.pairId) {
        soundFX.hintChecked(soundEnabled);
        if (twoPlayer) {
          setPairScores((prev) => ({ ...prev, [turn]: prev[turn] + 1 }));
        }
        setMatchedPairIds((prev) => {
          const next = [...prev, first.pairId];
          if (next.length === MEMORY_PAIRS.length) {
            soundFX.deductionSolved(soundEnabled);
            onComplete(moves);
          }
          return next;
        });
      } else {
        soundFX.choice(soundEnabled);
        if (twoPlayer) {
          setTurn((prev) => (prev === 'G' ? 'B' : 'G'));
        }
      }
      setFlippedIds([]);
      setLocked(false);
    }, 620);

    return () => window.clearTimeout(timer);
  }, [flippedIds, deck, soundEnabled, moves, onComplete, twoPlayer, turn]);

  const handleFlip = (card: DeckCard) => {
    if (locked || flippedIds.includes(card.id) || matchedPairIds.includes(card.pairId)) {
      return;
    }
    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);
    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
    }
  };

  const restart = () => {
    setDeck(buildShuffledDeck());
    setFlippedIds([]);
    setMatchedPairIds([]);
    setMoves(0);
    setLocked(false);
    setTurn('G');
    setPairScores({ G: 0, B: 0 });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5ECE6]/10 pb-4">
        <div>
          <p className="text-xs text-[#D4A96A]">Play Solo or Boy &amp; Girl Together</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5ECE6]">
            Midnight Clue Match
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="inline-flex rounded-sm border border-[#F5ECE6]/12 bg-[#1A1519] p-1 gap-1">
            <button
              type="button"
              onClick={() => {
                setTwoPlayer(true);
                restart();
              }}
              className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer whitespace-nowrap ${
                twoPlayer ? 'bg-[#D4A96A] text-[#110E11]' : 'text-[#B7A6A0] hover:text-[#F5ECE6]'
              }`}
            >
              Boy &amp; Girl
            </button>
            <button
              type="button"
              onClick={() => {
                setTwoPlayer(false);
                restart();
              }}
              className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer whitespace-nowrap ${
                !twoPlayer ? 'bg-[#D4A96A] text-[#110E11]' : 'text-[#B7A6A0] hover:text-[#F5ECE6]'
              }`}
            >
              Solo
            </button>
          </div>

          <button
            type="button"
            onClick={restart}
            className="font-sans text-xs inline-flex items-center gap-1.5 text-[#E2D4CC] hover:text-[#D4A96A] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Shuffle</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono tabular-nums text-[#B7A6A0]">
        {twoPlayer ? (
          <div className="flex flex-wrap items-center gap-5">
            <span className="text-[#E68FA2]">Girl: {pairScores.G} pairs</span>
            <span className="text-[#D4A96A]">Boy: {pairScores.B} pairs</span>
            {!allMatched && (
              <span className="font-sans text-[#F5ECE6]">
                Turn:{' '}
                <strong className={turn === 'G' ? 'text-[#E68FA2]' : 'text-[#D4A96A]'}>
                  {turn === 'G' ? 'Girl' : 'Boy'}
                </strong>
              </span>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-5">
            <span>
              Pairs: <span className="text-[#9AD0B3]">{matchedPairIds.length}/{MEMORY_PAIRS.length}</span>
            </span>
            <span>
              Moves: <span className="text-[#F5ECE6]">{moves}</span>
            </span>
            {bestMoves !== null && (
              <span>
                Best: <span className="text-[#D4A96A]">{bestMoves}</span>
              </span>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
        {deck.map((card) => {
          const isMatched = matchedPairIds.includes(card.pairId);
          const isFlipped = isMatched || flippedIds.includes(card.id);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleFlip(card)}
              className={`min-h-[108px] border p-4 text-center flex flex-col items-center justify-center transition-all duration-150 ${
                isMatched
                  ? 'border-[#6EA88A]/55 bg-[#19211D] text-[#F5ECE6]'
                  : isFlipped
                  ? 'border-[#D4A96A] bg-[#231D22] text-[#F5ECE6]'
                  : 'border-[#F5ECE6]/12 bg-[#1A1519] text-[#8E7D78] hover:border-[#C83E5B] cursor-pointer'
              }`}
            >
              {isFlipped ? (
                <>
                  <span className="font-display text-xl font-semibold text-[#F5ECE6]">
                    {card.label}
                  </span>
                  <span className="mt-1 text-[11px] text-[#B7A6A0]">{card.story}</span>
                  {isMatched && <Check className="mt-1.5 h-3.5 w-3.5 text-[#9AD0B3]" />}
                </>
              ) : (
                <span className="font-display text-lg text-[#D4A96A]/70">Velvet Clue</span>
              )}
            </button>
          );
        })}
      </div>

      {allMatched && (
        <div className="border border-[#6EA88A]/50 bg-[#19211D] px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-sm text-[#F5ECE6]">
          <span>
            {twoPlayer
              ? pairScores.G > pairScores.B
                ? `Girl wins ${pairScores.G}–${pairScores.B}!`
                : pairScores.B > pairScores.G
                ? `Boy wins ${pairScores.B}–${pairScores.G}!`
                : `It’s a tie (${pairScores.G}–${pairScores.B})! Great teamwork!`
              : `Every clue paired in ${moves} moves.`}
          </span>
          <button
            type="button"
            onClick={restart}
            className="rounded-sm bg-[#C83E5B] px-5 py-2 text-xs font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================
// Main MiniGamesView Shell
// ============================================================
export function MiniGamesView({
  soundEnabled,
  onBackHome,
  onOpenHints,
}: MiniGamesViewProps) {
  const [activeTab, setActiveTab] = useState<MiniGameTab>('tictactoe');
  const [categoryFilter, setCategoryFilter] = useState<GameCategory>('All Games');
  const [scores, setScores] = useState<MiniGameScores>(() => loadMiniGameScores());

  const categories: GameCategory[] = [
    'All Games',
    'Boy & Girl 2P',
    'Action & Arcade',
    'Puzzles & Words',
    'Kids Learning',
    'Clue Challenges',
  ];

  const tabs = useMemo(
    () => [
      { id: 'tictactoe' as MiniGameTab, category: 'Boy & Girl 2P' as GameCategory, label: 'Boy & Girl Tic-Tac-Toe', subtitle: 'Heart vs Star or Bot' },
      { id: 'connect4' as MiniGameTab, category: 'Boy & Girl 2P' as GameCategory, label: 'Connect Four', subtitle: 'Classic 4-in-a-row duel' },
      { id: 'rps' as MiniGameTab, category: 'Boy & Girl 2P' as GameCategory, label: 'Rock Paper Scissors', subtitle: '2-player or vs Bot' },
      { id: 'memory' as MiniGameTab, category: 'Boy & Girl 2P' as GameCategory, label: 'Midnight Clue Match', subtitle: 'Pair linked clue cards' },
      { id: 'snake' as MiniGameTab, category: 'Action & Arcade' as GameCategory, label: 'Golden Apple Snake', subtitle: 'Kids easy, classic & fast' },
      { id: 'whack' as MiniGameTab, category: 'Action & Arcade' as GameCategory, label: 'Whack-a-Star', subtitle: 'Tap stars in 30 seconds' },
      { id: 'catch' as MiniGameTab, category: 'Action & Arcade' as GameCategory, label: 'Catch Falling Stars', subtitle: 'Dodge drops & grab hearts' },
      { id: 'bubbles' as MiniGameTab, category: 'Action & Arcade' as GameCategory, label: 'Bubble Pop Rush', subtitle: 'Fast colorful bubble tap' },
      { id: 'simon' as MiniGameTab, category: 'Action & Arcade' as GameCategory, label: 'Simon Color Repeat', subtitle: 'Musical color memory' },
      { id: 'puzzle' as MiniGameTab, category: 'Puzzles & Words' as GameCategory, label: 'Sliding Tile Puzzle', subtitle: '3×3 easy & 4×4 boards' },
      { id: 'wordsearch' as MiniGameTab, category: 'Puzzles & Words' as GameCategory, label: 'Starlight Word Search', subtitle: 'Animals, space & clues' },
      { id: 'scramble' as MiniGameTab, category: 'Puzzles & Words' as GameCategory, label: 'Word Scramble', subtitle: 'Unscramble fun kids words' },
      { id: 'hangman' as MiniGameTab, category: 'Puzzles & Words' as GameCategory, label: 'Secret Word Guess', subtitle: 'A–Z letter guessing game' },
      { id: 'math' as MiniGameTab, category: 'Kids Learning' as GameCategory, label: 'Kids Math Quiz', subtitle: 'Easy & medium math fun' },
      { id: 'colormatch' as MiniGameTab, category: 'Kids Learning' as GameCategory, label: 'Color Match Challenge', subtitle: 'Fast brain focus game' },
      { id: 'trivia' as MiniGameTab, category: 'Kids Learning' as GameCategory, label: 'Animal & Space Trivia', subtitle: 'Fun kids quiz questions' },
      { id: 'cipher' as MiniGameTab, category: 'Clue Challenges' as GameCategory, label: 'Vault Lock Cipher', subtitle: 'Crack 4-digit codes' },
      { id: 'alibi' as MiniGameTab, category: 'Clue Challenges' as GameCategory, label: 'Alibi Lie Detector', subtitle: 'Catch suspect lies' },
    ],
    []
  );

  const visibleTabs =
    categoryFilter === 'All Games'
      ? tabs
      : tabs.filter((t) => t.category === categoryFilter);

  const updateScores = (next: MiniGameScores) => {
    setScores(next);
    saveMiniGameScores(next);
  };

  return (
    <main className="animate-velvet-in mx-auto max-w-[1280px] px-6 py-10 md:px-10 md:py-14">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#B7A6A0] hover:text-[#F5ECE6] transition-colors cursor-pointer mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Stories</span>
      </button>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between border-b border-[#F5ECE6]/10 pb-8">
        <div className="max-w-2xl">
          <p className="text-sm text-[#D4A96A] mb-2">18 Playable Kids, Boy &amp; Girl &amp; Mystery Games</p>
          <h1 className="font-display text-balance text-4xl md:text-5xl font-semibold text-[#F5ECE6]">
            Games &amp; Puzzles Arcade
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#B7A6A0]">
            Play 18 full browser games—from Boy &amp; Girl 2-player classics to Snake, Whack-a-Star,
            Connect Four, Math Quiz, Word Search, Puzzles, and Mystery Challenges.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenHints('All Stories')}
          className="border-b border-[#D4A96A]/70 pb-0.5 text-sm font-medium text-[#F5ECE6] hover:text-[#D4A96A] whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
        >
          Check All 48 Hints
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div
        className="mt-7 flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Filter games by category"
      >
        {categories.map((cat) => {
          const active = categoryFilter === cat;
          const count =
            cat === 'All Games'
              ? tabs.length
              : tabs.filter((t) => t.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 rounded-sm cursor-pointer transition-colors ${
                active
                  ? 'bg-[#D4A96A] text-[#110E11]'
                  : 'bg-[#1A1519] text-[#B7A6A0] hover:text-[#F5ECE6] hover:bg-[#231D22]'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Game Picker Grid */}
      <div
        className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5"
        role="tablist"
        aria-label="Choose a game to play"
      >
        {visibleTabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`text-left border p-3.5 cursor-pointer transition-colors ${
                active
                  ? 'border-[#C83E5B] bg-[#251A20]'
                  : 'border-[#F5ECE6]/10 bg-[#1A1519] hover:border-[#D4A96A]/50'
              }`}
            >
              <span className="block text-[11px] text-[#D4A96A] truncate">{tab.category}</span>
              <span className="mt-0.5 block font-display text-lg font-semibold leading-snug text-[#F5ECE6]">
                {tab.label}
              </span>
              <span className="mt-0.5 block text-[11px] text-[#B7A6A0] truncate">{tab.subtitle}</span>
            </button>
          );
        })}
      </div>

      {/* Active Play Area */}
      <div id="active-game-stage" className="mt-10 border-t border-[#F5ECE6]/10 pt-10">
        {activeTab === 'tictactoe' && <BoyGirlTicTacToe soundEnabled={soundEnabled} />}
        {activeTab === 'connect4' && <ConnectFourGame soundEnabled={soundEnabled} />}
        {activeTab === 'rps' && <RockPaperScissorsGame soundEnabled={soundEnabled} />}
        {activeTab === 'snake' && <SnakeGame soundEnabled={soundEnabled} />}
        {activeTab === 'whack' && <WhackAStarGame soundEnabled={soundEnabled} />}
        {activeTab === 'catch' && <CatchStarsGame soundEnabled={soundEnabled} />}
        {activeTab === 'bubbles' && <BubblePopGame soundEnabled={soundEnabled} />}
        {activeTab === 'simon' && <SimonMemoryGame soundEnabled={soundEnabled} />}
        {activeTab === 'puzzle' && <SlidingPuzzleGame soundEnabled={soundEnabled} />}
        {activeTab === 'wordsearch' && <WordSearchGame soundEnabled={soundEnabled} />}
        {activeTab === 'scramble' && <WordScrambleGame soundEnabled={soundEnabled} />}
        {activeTab === 'hangman' && <HangmanGame soundEnabled={soundEnabled} />}
        {activeTab === 'math' && <KidsMathQuizGame soundEnabled={soundEnabled} />}
        {activeTab === 'colormatch' && <ColorMatchGame soundEnabled={soundEnabled} />}
        {activeTab === 'trivia' && <KidsTriviaGame soundEnabled={soundEnabled} />}

        {activeTab === 'cipher' && (
          <CipherGame
            soundEnabled={soundEnabled}
            bestAttempts={scores.cipherBestAttempts}
            onWin={(attempts) => {
              if (scores.cipherBestAttempts === null || attempts < scores.cipherBestAttempts) {
                updateScores({ ...scores, cipherBestAttempts: attempts });
              }
            }}
          />
        )}

        {activeTab === 'alibi' && (
          <AlibiGame
            soundEnabled={soundEnabled}
            bestStreak={scores.alibiBestStreak}
            onStreakChange={(streak) => {
              if (streak > scores.alibiBestStreak) {
                updateScores({ ...scores, alibiBestStreak: streak });
              }
            }}
          />
        )}

        {activeTab === 'memory' && (
          <MemoryMatchGame
            soundEnabled={soundEnabled}
            bestMoves={scores.memoryBestMoves}
            onComplete={(moves) => {
              if (scores.memoryBestMoves === null || moves < scores.memoryBestMoves) {
                updateScores({ ...scores, memoryBestMoves: moves });
              }
            }}
          />
        )}
      </div>
    </main>
  );
}
