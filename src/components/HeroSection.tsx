import { HERO_IMAGE } from '../data/stories';
import type { ProtagonistMode } from '../types/game';
import { ImageWithFallback } from './ImageWithFallback';

interface HeroSectionProps {
  preferredMode: ProtagonistMode;
  checkedHintCount: number;
  totalHintCount: number;
  solvedDeductions: number;
  totalDeductions: number;
  unlockedEndings: number;
  totalEndings: number;
  onChangeMode: (mode: ProtagonistMode) => void;
  onStartFeatured: () => void;
  onOpenHints: () => void;
}

const MODE_OPTIONS: { id: ProtagonistMode; label: string }[] = [
  { id: 'dual', label: 'Both: Boy & Girl' },
  { id: 'her', label: 'Play as Girl' },
  { id: 'him', label: 'Play as Boy' },
];

export function HeroSection({
  preferredMode,
  checkedHintCount,
  totalHintCount,
  solvedDeductions,
  totalDeductions,
  unlockedEndings,
  totalEndings,
  onChangeMode,
  onStartFeatured,
  onOpenHints,
}: HeroSectionProps) {
  return (
    <section className="relative">
      <div className="relative min-h-[560px] lg:min-h-[620px] w-full overflow-hidden flex items-end">
        <ImageWithFallback
          src={HERO_IMAGE}
          alt="A man and woman standing apart on a rain-lit midnight train platform beside vintage carriage windows"
          className="absolute inset-0 h-full w-full object-cover object-center"
          fallbackGradient="from-[#24161D] via-[#171216] to-[#110E11]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#110E11] via-[#110E11]/62 to-[#110E11]/35"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#110E11]/92 via-[#110E11]/55 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6 md:px-10 pt-24 pb-14 lg:pb-16">
          <div className="max-w-2xl">
            <p className="text-sm text-[#D4A96A] mb-3 tracking-wide">
              Interactive Romantic Suspense · Thrilling Mystery Game
            </p>
            <h1 className="font-display text-balance text-[clamp(2.65rem,5vw,4.35rem)] font-semibold leading-[1.04] tracking-tight text-[#F5ECE6]">
              Every whisper hides a clue. Every glance changes the ending.
            </h1>
            <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-[#E2D4CC]">
              Play eight romantic suspense and thriller stories, check 48 hints across story types, or jump straight
              into fun family games—including Snake, Sliding Puzzles, Word Search, and Mystery Challenges.
            </p>

            {/* Perspective selector */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <span className="text-xs text-[#B7A6A0] whitespace-nowrap">
                Perspective:
              </span>
              <div
                className="inline-flex items-center rounded-sm bg-[#1A1519]/90 p-1 border border-[#F5ECE6]/12"
                role="group"
                aria-label="Choose protagonist perspective"
              >
                {MODE_OPTIONS.map((option) => {
                  const active = preferredMode === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onChangeMode(option.id)}
                      className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 rounded-[2px] cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#D4A96A] text-[#110E11]'
                          : 'text-[#C8B9B2] hover:text-[#F5ECE6]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onStartFeatured}
                className="inline-flex items-center justify-center rounded-sm bg-[#C83E5B] px-7 py-3 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Begin a Story
              </button>
              <button
                type="button"
                onClick={onOpenHints}
                className="border-b border-[#D4A96A]/70 pb-0.5 text-sm font-medium text-[#F5ECE6] hover:text-[#D4A96A] hover:border-[#D4A96A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Check All Hints
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column unboxed editorial summary strip below hero */}
      <div className="border-y border-[#F5ECE6]/10 bg-[#1A1519]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 lg:grid-cols-4 divide-x divide-[#F5ECE6]/10 px-0">
          <div className="px-6 py-5 md:px-10">
            <p className="font-mono text-xl tabular-nums text-[#F5ECE6]">8 + 18 Games</p>
            <p className="mt-1 text-xs text-[#B7A6A0]">8 Stories &amp; 18 Kids/Arcade games</p>
          </div>
          <div className="px-6 py-5 md:px-10">
            <p className="font-mono text-xl tabular-nums text-[#D4A96A]">
              {checkedHintCount} / {totalHintCount}
            </p>
            <p className="mt-1 text-xs text-[#B7A6A0]">Hints checked across stories</p>
          </div>
          <div className="border-t border-[#F5ECE6]/10 lg:border-t-0 px-6 py-5 md:px-10">
            <p className="font-mono text-xl tabular-nums text-[#F5ECE6]">
              {solvedDeductions} / {totalDeductions}
            </p>
            <p className="mt-1 text-xs text-[#B7A6A0]">Cross-clue deductions solved</p>
          </div>
          <div className="border-t border-[#F5ECE6]/10 lg:border-t-0 px-6 py-5 md:px-10">
            <p className="font-mono text-xl tabular-nums text-[#F5ECE6]">
              {unlockedEndings} / {totalEndings}
            </p>
            <p className="mt-1 text-xs text-[#B7A6A0]">Branching endings unlocked</p>
          </div>
        </div>
      </div>
    </section>
  );
}
