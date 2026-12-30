import { useMemo, useState } from 'react';
import { Check, HelpCircle, RotateCcw } from 'lucide-react';
import { soundFX } from '../../utils/audio';

interface WordSearchGameProps {
  soundEnabled: boolean;
}

interface WordTheme {
  id: string;
  label: string;
  grid: string[];
  words: string[];
}

const WORD_THEMES: WordTheme[] = [
  {
    id: 'animals',
    label: 'Cute Animals',
    words: ['PANDA', 'TIGER', 'LION', 'BEAR', 'FOX', 'OWL'],
    grid: [
      'PANDAXZQ',
      'KMTIGERB',
      'RSLIONEJ',
      'WBEARVKP',
      'YFOXNCMT',
      'OWLQDHRA',
      'GZPUVSBL',
      'JCNKTYMW',
    ],
  },
  {
    id: 'space',
    label: 'Space & Stars',
    words: ['STAR', 'MOON', 'SUN', 'MARS', 'SHIP', 'COMET'],
    grid: [
      'STARPQXZ',
      'VMOONKBL',
      'GSUNTRDW',
      'MARSYCFJ',
      'QSHIPNVE',
      'COMETZKA',
      'LPBGDWRO',
      'HXYJUSQM',
    ],
  },
  {
    id: 'clues',
    label: 'Mystery Clues',
    words: ['CLUE', 'KEY', 'NOTE', 'MASK', 'RING', 'ROSE'],
    grid: [
      'CLUEBWXZ',
      'MKEYQPRT',
      'DNOTEVKG',
      'MASKJCLY',
      'BRINGFWA',
      'XROSEDHM',
      'QZTPVNLK',
      'GWYCSBJR',
    ],
  },
];

function findWordCoordinates(grid: string[], word: string): string[] {
  for (let r = 0; r < grid.length; r++) {
    const col = grid[r].indexOf(word);
    if (col !== -1) {
      return Array.from({ length: word.length }, (_, i) => `${r}-${col + i}`);
    }
  }
  return [];
}

export function WordSearchGame({ soundEnabled }: WordSearchGameProps) {
  const [themeIndex, setThemeIndex] = useState(0);
  const [selectedCells, setSelectedCells] = useState<string[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [hintCell, setHintCell] = useState<string | null>(null);
  const [hintWord, setHintWord] = useState<string | null>(null);

  const theme = WORD_THEMES[themeIndex];
  const allCoordsByWord = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const w of theme.words) {
      map[w] = findWordCoordinates(theme.grid, w);
    }
    return map;
  }, [theme]);

  const foundCellSet = useMemo(() => {
    const set = new Set<string>();
    for (const w of foundWords) {
      for (const c of allCoordsByWord[w] ?? []) set.add(c);
    }
    return set;
  }, [foundWords, allCoordsByWord]);

  const allFound = foundWords.length === theme.words.length;

  const switchTheme = (idx: number) => {
    setThemeIndex(idx);
    setSelectedCells([]);
    setFoundWords([]);
    setHintCell(null);
    setHintWord(null);
    soundFX.choice(soundEnabled);
  };

  const handleCellClick = (r: number, c: number) => {
    const key = `${r}-${c}`;
    if (selectedCells.includes(key)) {
      setSelectedCells((prev) => prev.filter((k) => k !== key));
      return;
    }

    const nextSelected = [...selectedCells, key];
    // Sort selected cells in reading order to form candidate word
    const sorted = [...nextSelected].sort((a, b) => {
      const [ar, ac] = a.split('-').map(Number);
      const [br, bc] = b.split('-').map(Number);
      return ar !== br ? ar - br : ac - bc;
    });

    const letters = sorted
      .map((cellKey) => {
        const [cr, cc] = cellKey.split('-').map(Number);
        return theme.grid[cr][cc];
      })
      .join('');

    const matchedWord = theme.words.find(
      (w) => !foundWords.includes(w) && w === letters
    );

    if (matchedWord) {
      const nextFound = [...foundWords, matchedWord];
      setFoundWords(nextFound);
      setSelectedCells([]);
      setHintCell(null);
      setHintWord(null);
      if (nextFound.length === theme.words.length) {
        soundFX.deductionSolved(soundEnabled);
      } else {
        soundFX.hintChecked(soundEnabled);
      }
      return;
    }

    // Clear cleanly if player picks a different row
    if (selectedCells.length > 0) {
      const [prevR] = selectedCells[0].split('-').map(Number);
      if (prevR !== r) {
        setSelectedCells([key]);
        return;
      }
    }

    setSelectedCells(nextSelected);
    soundFX.choice(soundEnabled);
  };

  const triggerHint = () => {
    const remaining = theme.words.find((w) => !foundWords.includes(w));
    if (!remaining) return;
    const coords = allCoordsByWord[remaining];
    if (coords && coords.length > 0) {
      setHintCell(coords[0]);
      setHintWord(remaining);
      soundFX.hintFound(soundEnabled);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <p className="text-xs text-[#D4A96A]">Large-Type Kids Puzzle · Easy Touch Targets</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5ECE6]">
            Starlight Word Search
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#C8B9B2]">
            Tap each letter of a hidden word in order across any row. Need help? Press the
            Hint button to highlight the starting letter!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {WORD_THEMES.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              onClick={() => switchTheme(idx)}
              className={`px-3.5 py-2 text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap transition-colors ${
                idx === themeIndex
                  ? 'bg-[#D4A96A] text-[#110E11]'
                  : 'bg-[#1A1519] text-[#B7A6A0] hover:text-[#F5ECE6]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="border-t border-[#F5ECE6]/10 pt-4 space-y-3">
          <p className="font-mono text-xs tabular-nums text-[#B7A6A0]">
            Words found: {foundWords.length}/{theme.words.length}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {theme.words.map((word) => {
              const found = foundWords.includes(word);
              return (
                <span
                  key={word}
                  className={`inline-flex items-center gap-1.5 font-mono text-sm tracking-wider ${
                    found ? 'text-[#9AD0B3] line-through' : 'text-[#F5ECE6]'
                  }`}
                >
                  {found && <Check className="h-3.5 w-3.5" />}
                  {word}
                </span>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={allFound}
            onClick={triggerHint}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#D4A96A]/60 px-4 py-2 text-xs font-medium text-[#D4A96A] hover:bg-[#D4A96A]/10 disabled:opacity-40 cursor-pointer"
          >
            <HelpCircle className="h-4 w-4" />
            <span>Highlight Next Word</span>
          </button>
          <button
            type="button"
            onClick={() => switchTheme(themeIndex)}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#F5ECE6]/15 px-4 py-2 text-xs font-medium text-[#E2D4CC] hover:border-[#D4A96A] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {hintWord && !allFound && (
          <p className="text-xs text-[#D4A96A]">
            Hint: Look for the glowing starting letter of <strong>{hintWord}</strong>.
          </p>
        )}
      </div>

      <div className="lg:col-span-7 flex flex-col items-center">
        <div className="w-full max-w-[460px] border border-[#F5ECE6]/15 bg-[#1A1519] p-3">
          <div className="grid grid-cols-8 gap-1.5">
            {theme.grid.map((row, r) =>
              row.split('').map((ch, c) => {
                const key = `${r}-${c}`;
                const isFound = foundCellSet.has(key);
                const isSelected = selectedCells.includes(key);
                const isHint = hintCell === key;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleCellClick(r, c)}
                    className={`aspect-square min-h-[42px] flex items-center justify-center rounded-sm border font-sans text-base sm:text-lg font-semibold transition-colors cursor-pointer ${
                      isFound
                        ? 'border-[#6EA88A]/60 bg-[#1B2B23] text-[#9AD0B3]'
                        : isHint
                        ? 'border-[#D4A96A] bg-[#D4A96A] text-[#110E11]'
                        : isSelected
                        ? 'border-[#C83E5B] bg-[#C83E5B] text-[#F5ECE6]'
                        : 'border-[#F5ECE6]/10 bg-[#231D22] text-[#F5ECE6] hover:border-[#D4A96A]'
                    }`}
                  >
                    {ch}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {allFound && (
          <div className="mt-5 w-full max-w-[460px] border border-[#6EA88A]/50 bg-[#19211D] px-5 py-4 text-center text-sm text-[#F5ECE6]">
            Every word found in {theme.label}! Try another theme!
          </div>
        )}
      </div>
    </div>
  );
}
