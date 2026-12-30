import { useMemo, useState } from 'react';
import { HelpCircle, RotateCcw } from 'lucide-react';
import { soundFX } from '../../utils/audio';

interface GameProps {
  soundEnabled: boolean;
}

// ============================================================
// 7. Kids Math Quiz
// ============================================================
interface MathProblem {
  text: string;
  answer: number;
  choices: number[];
}

function makeMathProblem(level: 'easy' | 'medium'): MathProblem {
  const max = level === 'easy' ? 10 : 15;
  const a = 1 + Math.floor(Math.random() * max);
  const b = 1 + Math.floor(Math.random() * max);
  const ops = level === 'easy' ? ['+', '-'] : ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  const answer =
    op === '+' ? a + b : op === '-' ? Math.max(a, b) - Math.min(a, b) : Math.min(a, 10) * Math.min(b, 10);
  const text =
    op === '-'
      ? `${Math.max(a, b)} − ${Math.min(a, b)} = ?`
      : op === '×'
      ? `${Math.min(a, 10)} × ${Math.min(b, 10)} = ?`
      : `${a} + ${b} = ?`;

  const set = new Set<number>([answer]);
  while (set.size < 4) {
    const offset = Math.floor(Math.random() * 7) - 3;
    if (answer + offset >= 0) set.add(answer + offset);
  }
  return {
    text,
    answer,
    choices: Array.from(set).sort((x, y) => x - y),
  };
}

export function KidsMathQuizGame({ soundEnabled }: GameProps) {
  const [level, setLevel] = useState<'easy' | 'medium'>('easy');
  const [problem, setProblem] = useState<MathProblem>(() => makeMathProblem('easy'));
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const pick = (val: number) => {
    if (val === problem.answer) {
      soundFX.hintChecked(soundEnabled);
      setStreak((s) => s + 1);
      setFeedback(`Correct! ${problem.answer} is right!`);
    } else {
      soundFX.wrong(soundEnabled);
      setStreak(0);
      setFeedback(`Good try! The answer was ${problem.answer}.`);
    }
    window.setTimeout(() => {
      setProblem(makeMathProblem(level));
      setFeedback(null);
    }, 850);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5ECE6]/10 pb-4">
        <div>
          <p className="text-xs text-[#D4A96A]">Kids Learning · Fun Numbers</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5ECE6]">Kids Math Quiz</h2>
        </div>
        <div className="inline-flex rounded-sm border border-[#F5ECE6]/12 bg-[#1A1519] p-1 gap-1">
          {(['easy', 'medium'] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => {
                setLevel(lv);
                setProblem(makeMathProblem(lv));
                setFeedback(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-[2px] cursor-pointer ${
                level === lv ? 'bg-[#D4A96A] text-[#110E11]' : 'text-[#B7A6A0] hover:text-[#F5ECE6]'
              }`}
            >
              {lv === 'easy' ? 'Easy (+ / −)' : 'Medium (+ / − / ×)'}
            </button>
          ))}
        </div>
      </div>

      <p className="font-mono text-sm text-[#9AD0B3] tabular-nums">Streak: {streak}</p>

      <div className="border border-[#F5ECE6]/10 bg-[#1A1519] p-8 text-center space-y-6">
        <p className="font-display text-5xl font-semibold text-[#F5ECE6] tabular-nums">
          {problem.text}
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {problem.choices.map((c) => (
            <button
              key={c}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => pick(c)}
              className="rounded-sm border border-[#F5ECE6]/15 bg-[#231D22] py-4 font-mono text-2xl tabular-nums text-[#F5ECE6] hover:border-[#D4A96A] cursor-pointer"
            >
              {c}
            </button>
          ))}
        </div>
        {feedback && <p className="text-sm text-[#D4A96A]">{feedback}</p>}
      </div>
    </div>
  );
}

// ============================================================
// 8. Word Scramble
// ============================================================
const SCRAMBLE_WORDS = [
  { word: 'APPLE', hint: 'A crunchy red or green fruit' },
  { word: 'PLANET', hint: 'Earth and Mars are examples' },
  { word: 'TIGER', hint: 'A big striped cat' },
  { word: 'RAINBOW', hint: 'Colorful arc after rain' },
  { word: 'CASTLE', hint: 'A royal stone palace' },
  { word: 'DOLPHIN', hint: 'A smart, friendly ocean swimmer' },
  { word: 'COOKIE', hint: 'A sweet baked treat' },
  { word: 'ROCKET', hint: 'Flies astronauts into space' },
];

function scrambleText(word: string): string {
  const arr = word.split('');
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const res = arr.join('');
  return res === word ? word.split('').reverse().join('') : res;
}

export function WordScrambleGame({ soundEnabled }: GameProps) {
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  const item = SCRAMBLE_WORDS[idx];
  const scrambled = useMemo(() => scrambleText(item.word), [item.word]);

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim().toUpperCase() === item.word) {
      soundFX.deductionSolved(soundEnabled);
      setScore((s) => s + 1);
      setMessage(`Awesome! The word was ${item.word}!`);
      window.setTimeout(() => {
        setIdx((i) => (i + 1) % SCRAMBLE_WORDS.length);
        setInput('');
        setShowHint(false);
        setMessage(null);
      }, 950);
    } else {
      soundFX.wrong(soundEnabled);
      setMessage('Not quite—try rearranging the letters again!');
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="border-b border-[#F5ECE6]/10 pb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#D4A96A]">Kids Spelling Puzzle</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5ECE6]">Word Scramble</h2>
        </div>
        <span className="font-mono text-sm text-[#9AD0B3] tabular-nums">Solved: {score}</span>
      </div>

      <div className="border border-[#F5ECE6]/10 bg-[#1A1519] p-7 space-y-5 text-center">
        <p className="font-mono text-4xl tracking-[0.25em] text-[#D4A96A]">{scrambled}</p>

        <form onSubmit={check} className="flex flex-wrap justify-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="Type word..."
            aria-label="Unscrambled word"
            className="w-56 rounded-sm border border-[#F5ECE6]/15 bg-[#110E11] px-4 py-2.5 text-center font-mono text-base tracking-widest text-[#F5ECE6] focus:border-[#D4A96A] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-sm bg-[#C83E5B] px-6 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
          >
            Check
          </button>
        </form>

        <div className="flex justify-center gap-4 text-xs">
          <button
            type="button"
            onClick={() => setShowHint(true)}
            className="inline-flex items-center gap-1 text-[#D4A96A] hover:underline cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Show Hint</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIdx((i) => (i + 1) % SCRAMBLE_WORDS.length);
              setInput('');
              setShowHint(false);
              setMessage(null);
            }}
            className="text-[#B7A6A0] hover:text-[#F5ECE6] cursor-pointer"
          >
            Skip Word
          </button>
        </div>

        {showHint && <p className="text-xs text-[#E2D4CC]">Hint: {item.hint}</p>}
        {message && <p className="text-sm text-[#9AD0B3]">{message}</p>}
      </div>
    </div>
  );
}

// ============================================================
// 9. Hangman Letter Guess
// ============================================================
const HANGMAN_WORDS = [
  { word: 'BUTTERFLY', category: 'Nature' },
  { word: 'STARLIGHT', category: 'Space' },
  { word: 'PANDA', category: 'Animal' },
  { word: 'GARDEN', category: 'Outdoors' },
  { word: 'MYSTERY', category: 'Story' },
  { word: 'PENGUIN', category: 'Animal' },
];
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function HangmanGame({ soundEnabled }: GameProps) {
  const [idx, setIdx] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const maxMisses = 6;

  const current = HANGMAN_WORDS[idx];
  const misses = guessed.filter((l) => !current.word.includes(l)).length;
  const won = current.word.split('').every((ch) => guessed.includes(ch));
  const lost = misses >= maxMisses;

  const guess = (letter: string) => {
    if (won || lost || guessed.includes(letter)) return;
    setGuessed((prev) => [...prev, letter]);
    if (current.word.includes(letter)) soundFX.hintChecked(soundEnabled);
    else soundFX.wrong(soundEnabled);
  };

  const nextWord = () => {
    setIdx((i) => (i + 1) % HANGMAN_WORDS.length);
    setGuessed([]);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="border-b border-[#F5ECE6]/10 pb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#D4A96A]">Kids Word Guess · Category: {current.category}</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5ECE6]">
            Secret Word Guess
          </h2>
        </div>
        <span className="font-mono text-xs tabular-nums text-[#E68FA2]">
          Tries left: {maxMisses - misses}/{maxMisses}
        </span>
      </div>

      <div className="flex flex-wrap justify-center gap-2.5 py-4">
        {current.word.split('').map((ch, i) => (
          <span
            key={`${ch}-${i}`}
            className="flex h-12 w-10 items-center justify-center border-b-2 border-[#D4A96A] font-mono text-2xl text-[#F5ECE6]"
          >
            {won || lost || guessed.includes(ch) ? ch : ''}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 sm:grid-cols-9 gap-2">
        {ALPHABET.map((l) => {
          const used = guessed.includes(l);
          const right = used && current.word.includes(l);
          return (
            <button
              key={l}
              type="button"
              disabled={used || won || lost}
              onClick={() => guess(l)}
              className={`h-10 rounded-sm border font-mono text-sm transition-colors ${
                right
                  ? 'border-[#6EA88A] bg-[#1B2B23] text-[#9AD0B3]'
                  : used
                  ? 'border-[#C83E5B]/40 bg-[#23151A] text-[#8E7D78]'
                  : 'border-[#F5ECE6]/15 bg-[#1A1519] text-[#F5ECE6] hover:border-[#D4A96A] cursor-pointer'
              }`}
            >
              {l}
            </button>
          );
        })}
      </div>

      {(won || lost) && (
        <div className="border border-[#F5ECE6]/15 bg-[#1A1519] p-4 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#F5ECE6]">
            {won ? `You solved ${current.word}!` : `Word was ${current.word}. Try the next one!`}
          </p>
          <button
            type="button"
            onClick={nextWord}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#C83E5B] px-5 py-2 text-xs font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Next Word</span>
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================
// 10. Color Match Challenge
// ============================================================
const COLOR_ITEMS = [
  { name: 'ROSE', hex: '#E68FA2' },
  { name: 'GOLD', hex: '#D4A96A' },
  { name: 'MINT', hex: '#67D49A' },
  { name: 'SKY', hex: '#7AB6E6' },
];

function nextColorCard() {
  const word = COLOR_ITEMS[Math.floor(Math.random() * COLOR_ITEMS.length)];
  const match = Math.random() < 0.5;
  const ink = match
    ? word
    : COLOR_ITEMS.filter((c) => c.name !== word.name)[Math.floor(Math.random() * 3)];
  return { wordName: word.name, inkName: ink.name, inkHex: ink.hex, isMatch: word.name === ink.name };
}

export function ColorMatchGame({ soundEnabled }: GameProps) {
  const [card, setCard] = useState(() => nextColorCard());
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const answer = (saidMatch: boolean) => {
    if (saidMatch === card.isMatch) {
      soundFX.hintChecked(soundEnabled);
      setScore((s) => s + 10);
      setStreak((st) => st + 1);
    } else {
      soundFX.wrong(soundEnabled);
      setStreak(0);
    }
    setCard(nextColorCard());
  };

  return (
    <div className="max-w-xl space-y-6">
      <div className="border-b border-[#F5ECE6]/10 pb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#D4A96A]">Brain Focus Game · Fast &amp; Fun</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5ECE6]">
            Color Match Challenge
          </h2>
        </div>
        <span className="font-mono text-xs tabular-nums text-[#B7A6A0]">
          Score: {score} · Streak: {streak}
        </span>
      </div>

      <div className="border border-[#F5ECE6]/10 bg-[#1A1519] p-8 text-center space-y-6">
        <p className="text-xs text-[#B7A6A0]">Does the word match its ink color?</p>
        <p
          className="font-display text-6xl font-bold tracking-wide"
          style={{ color: card.inkHex }}
        >
          {card.wordName}
        </p>
        <div className="flex justify-center gap-4">
          <button
            type="button"
            onClick={() => answer(true)}
            className="rounded-sm bg-[#4BA87A] px-8 py-3 text-sm font-medium text-[#110E11] hover:opacity-90 cursor-pointer"
          >
            Yes, Match
          </button>
          <button
            type="button"
            onClick={() => answer(false)}
            className="rounded-sm bg-[#C83E5B] px-8 py-3 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
          >
            No Match
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// 11. Animal & Space Kids Trivia
// ============================================================
const TRIVIA_ITEMS = [
  {
    q: 'Which planet is famous for its bright rings?',
    options: ['Mars', 'Saturn', 'Venus', 'Mercury'],
    ans: 'Saturn',
  },
  {
    q: 'What is the tallest animal living on land?',
    options: ['Elephant', 'Giraffe', 'Tiger', 'Horse'],
    ans: 'Giraffe',
  },
  {
    q: 'Which bird can sleep with one eye open while floating?',
    options: ['Duck', 'Owl', 'Penguin', 'Robin'],
    ans: 'Duck',
  },
  {
    q: 'How many legs does a butterfly have?',
    options: ['Four', 'Six', 'Eight', 'Ten'],
    ans: 'Six',
  },
  {
    q: 'What gas do plants breathe in to make sunlight food?',
    options: ['Carbon Dioxide', 'Helium', 'Neon', 'Smoke'],
    ans: 'Carbon Dioxide',
  },
  {
    q: 'Which sea creature has three hearts?',
    options: ['Shark', 'Octopus', 'Dolphin', 'Crab'],
    ans: 'Octopus',
  },
];

export function KidsTriviaGame({ soundEnabled }: GameProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const item = TRIVIA_ITEMS[idx];

  const select = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    if (opt === item.ans) {
      soundFX.hintChecked(soundEnabled);
      setScore((s) => s + 1);
    } else {
      soundFX.wrong(soundEnabled);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="border-b border-[#F5ECE6]/10 pb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#D4A96A]">Fun Kids Knowledge Quiz</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5ECE6]">
            Animal &amp; Space Trivia
          </h2>
        </div>
        <span className="font-mono text-xs tabular-nums text-[#9AD0B3]">
          Score: {score} · Q{idx + 1}/{TRIVIA_ITEMS.length}
        </span>
      </div>

      <div className="border border-[#F5ECE6]/10 bg-[#1A1519] p-6 space-y-5">
        <p className="font-display text-2xl text-[#F5ECE6]">{item.q}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {item.options.map((opt) => (
            <button
              key={opt}
              type="button"
              disabled={Boolean(picked)}
              onClick={() => select(opt)}
              className={`rounded-sm border px-4 py-3 text-left text-sm transition-colors ${
                picked && opt === item.ans
                  ? 'border-[#6EA88A] bg-[#19211D] text-[#9AD0B3]'
                  : picked === opt
                  ? 'border-[#C83E5B] bg-[#27151A] text-[#F5ECE6]'
                  : 'border-[#F5ECE6]/15 bg-[#231D22] text-[#F5ECE6] hover:border-[#D4A96A] cursor-pointer'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        {picked && (
          <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#F5ECE6]/10">
            <span className="text-xs text-[#D4A96A]">
              {picked === item.ans ? 'Correct!' : `Right answer: ${item.ans}`}
            </span>
            <button
              type="button"
              onClick={() => {
                setPicked(null);
                setIdx((i) => (i + 1) % TRIVIA_ITEMS.length);
              }}
              className="rounded-sm bg-[#C83E5B] px-5 py-2 text-xs font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
            >
              Next Question
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
