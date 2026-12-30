import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Eye, Lock, Search } from 'lucide-react';
import { ALL_HINTS, STORY_TYPES } from '../data/stories';
import type {
  HintItem,
  Story,
  StoryProgress,
  StoryType,
} from '../types/game';

interface HintBoardProps {
  stories: Story[];
  progressMap: Record<string, StoryProgress>;
  initialStoryType?: 'All Stories' | StoryType;
  onToggleCheckHint: (storyId: string, hintId: string) => void;
  onRevealHintTier: (storyId: string, hintId: string, tier: number) => void;
  onSolveDeduction: (storyId: string, deductionId: string, correct: boolean) => void;
  onCheckAllInView: (storyId: string, hintIds: string[]) => void;
  onOpenStory: (storyId: string) => void;
  onBackHome: () => void;
}

type StatusFilter = 'All' | 'Discovered' | 'Checked' | 'Unchecked';

export function HintBoard({
  stories,
  progressMap,
  initialStoryType = 'All Stories',
  onToggleCheckHint,
  onRevealHintTier,
  onSolveDeduction,
  onCheckAllInView,
  onOpenStory,
  onBackHome,
}: HintBoardProps) {
  const [selectedType, setSelectedType] = useState<'All Stories' | StoryType>(initialStoryType);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewSpoilers, setPreviewSpoilers] = useState(true);
  const [deductionFeedback, setDeductionFeedback] = useState<
    Record<string, { message: string; isCorrect: boolean }>
  >({});

  const storyById = useMemo(
    () => new Map(stories.map((story) => [story.id, story])),
    [stories]
  );

  const visibleHints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return ALL_HINTS.filter((hint) => {
      if (selectedType !== 'All Stories' && hint.storyType !== selectedType) {
        return false;
      }

      const progress = progressMap[hint.storyId];
      const discovered = progress?.discoveredHintIds.includes(hint.id) ?? false;
      const checked = progress?.checkedHintIds.includes(hint.id) ?? false;

      if (statusFilter === 'Discovered' && !discovered) return false;
      if (statusFilter === 'Checked' && !checked) return false;
      if (statusFilter === 'Unchecked' && checked) return false;

      if (query) {
        const storyTitle = storyById.get(hint.storyId)?.title.toLowerCase() ?? '';
        const haystack = `${hint.title} ${hint.summary} ${hint.category} ${hint.code} ${storyTitle}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [selectedType, statusFilter, searchQuery, progressMap, storyById]);

  const visibleDeductions = useMemo(() => {
    return stories
      .filter((s) => selectedType === 'All Stories' || s.storyType === selectedType)
      .flatMap((s) => s.deductions.map((d) => ({ deduction: d, story: s })));
  }, [stories, selectedType]);

  const totalChecked = stories.reduce(
    (sum, s) => sum + (progressMap[s.id]?.checkedHintIds.length ?? 0),
    0
  );
  const totalDiscovered = stories.reduce(
    (sum, s) => sum + (progressMap[s.id]?.discoveredHintIds.length ?? 0),
    0
  );
  const totalDeductionsSolved = stories.reduce(
    (sum, s) => sum + (progressMap[s.id]?.solvedDeductionIds.length ?? 0),
    0
  );
  const totalDeductions = stories.reduce((sum, s) => sum + s.deductions.length, 0);

  const handleBulkCheck = () => {
    const grouped: Record<string, string[]> = {};
    for (const hint of visibleHints) {
      if (!grouped[hint.storyId]) grouped[hint.storyId] = [];
      grouped[hint.storyId].push(hint.id);
    }
    for (const [storyId, ids] of Object.entries(grouped)) {
      onCheckAllInView(storyId, ids);
    }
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
          <p className="text-sm text-[#D4A96A] mb-2">Interactive Clue &amp; Hint Board</p>
          <h1 className="font-display text-balance text-4xl md:text-5xl font-semibold text-[#F5ECE6]">
            Check Every Hint by Story Type
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#B7A6A0]">
            Review all {ALL_HINTS.length} hints across every romantic suspense, thriller, heist, and mystery chapter.
            Mark hints checked, unlock progressive 3-tier reveals, and cross-verify paired clues below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm">
          <div>
            <p className="font-mono text-2xl tabular-nums text-[#D4A96A]">
              {totalChecked}/{ALL_HINTS.length}
            </p>
            <p className="text-xs text-[#B7A6A0]">Hints checked</p>
          </div>
          <div className="h-8 w-px bg-[#F5ECE6]/10" aria-hidden="true" />
          <div>
            <p className="font-mono text-2xl tabular-nums text-[#F5ECE6]">
              {totalDiscovered}/{ALL_HINTS.length}
            </p>
            <p className="text-xs text-[#B7A6A0]">Found in play</p>
          </div>
          <div className="h-8 w-px bg-[#F5ECE6]/10" aria-hidden="true" />
          <div>
            <p className="font-mono text-2xl tabular-nums text-[#F5ECE6]">
              {totalDeductionsSolved}/{totalDeductions}
            </p>
            <p className="text-xs text-[#B7A6A0]">Deductions solved</p>
          </div>
        </div>
      </div>

      {/* Controls toolbar */}
      <div className="mt-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter hints by story type"
        >
          {STORY_TYPES.map((type) => {
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedType(type)}
                className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 rounded-sm cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#D4A96A] text-[#110E11]'
                    : 'bg-[#1A1519] text-[#B7A6A0] hover:text-[#F5ECE6] hover:bg-[#231D22]'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E7D78]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clues or stories..."
              aria-label="Search clues or stories"
              className="w-56 rounded-sm border border-[#F5ECE6]/12 bg-[#1A1519] py-2 pl-9 pr-3 text-xs text-[#F5ECE6] placeholder:text-[#8E7D78] focus:border-[#D4A96A] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setPreviewSpoilers((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              previewSpoilers
                ? 'border-[#D4A96A]/50 bg-[#1A1519] text-[#D4A96A]'
                : 'border-[#F5ECE6]/12 bg-[#1A1519] text-[#B7A6A0]'
            }`}
          >
            {previewSpoilers ? <Eye className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            <span>{previewSpoilers ? 'All Hints Open' : 'Spoiler Shield On'}</span>
          </button>

          {visibleHints.length > 0 && (
            <button
              type="button"
              onClick={handleBulkCheck}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#231D22] px-3 py-2 text-xs font-medium text-[#F5ECE6] hover:bg-[#2F272E] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Check className="h-3.5 w-3.5 text-[#D4A96A]" />
              <span>Mark Visible Checked</span>
            </button>
          )}
        </div>
      </div>

      {/* Status filter */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          {(['All', 'Discovered', 'Checked', 'Unchecked'] as StatusFilter[]).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`pb-1 font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'text-[#F5ECE6] border-b border-[#C83E5B]'
                    : 'text-[#8E7D78] hover:text-[#E2D4CC]'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <p className="font-mono text-xs tabular-nums text-[#8E7D78]">
          Showing {visibleHints.length} of {ALL_HINTS.length} hints
        </p>
      </div>

      {/* Hints Grid */}
      {visibleHints.length === 0 ? (
        <div className="mt-10 border border-[#F5ECE6]/10 bg-[#1A1519] px-6 py-12 text-center">
          <p className="font-display text-2xl text-[#F5ECE6]">No matching hints found</p>
          <p className="mt-2 text-sm text-[#B7A6A0]">
            Try clearing your search or switching back to All Stories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedType('All Stories');
              setStatusFilter('All');
              setSearchQuery('');
            }}
            className="mt-5 rounded-sm bg-[#C83E5B] px-5 py-2 text-xs font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleHints.map((hint: HintItem) => {
            const story = storyById.get(hint.storyId);
            const progress = progressMap[hint.storyId];
            const discovered = progress?.discoveredHintIds.includes(hint.id) ?? false;
            const checked = progress?.checkedHintIds.includes(hint.id) ?? false;
            const tier = progress?.hintTierRevealed[hint.id] ?? (previewSpoilers ? 1 : 0);
            const unlockedToView = previewSpoilers || discovered;

            return (
              <article
                key={hint.id}
                className={`flex flex-col border p-6 transition-colors ${
                  checked
                    ? 'border-[#6EA88A]/45 bg-[#191D1B]'
                    : 'border-[#F5ECE6]/10 bg-[#1A1519]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#B7A6A0]">
                      <span className="font-mono tabular-nums text-[#D4A96A]">{hint.code}</span>
                      <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
                      <span>{hint.storyType}</span>
                      <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
                      <span>Chapter {hint.chapterNumber}</span>
                    </p>
                    <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#F5ECE6]">
                      {hint.title}
                    </h2>
                    <p className="mt-1 text-xs text-[#8E7D78]">
                      <span>{story?.title}</span>
                      <span aria-hidden="true" className="mx-2">·</span>
                      <span>{hint.category}</span>
                      <span aria-hidden="true" className="mx-2">·</span>
                      <span
                        className={
                          hint.suspicionLevel === 'Critical'
                            ? 'text-[#E06C84]'
                            : hint.suspicionLevel === 'Medium'
                            ? 'text-[#D4A96A]'
                            : 'text-[#8EC0A6]'
                        }
                      >
                        {hint.suspicionLevel} Priority
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleCheckHint(hint.storyId, hint.id)}
                    aria-pressed={checked}
                    className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      checked
                        ? 'border-[#6EA88A] bg-[#6EA88A]/20 text-[#9AD0B3]'
                        : 'border-[#F5ECE6]/18 bg-[#231D22] text-[#E2D4CC] hover:border-[#D4A96A]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{checked ? 'Checked' : 'Check Hint'}</span>
                  </button>
                </div>

                {!unlockedToView ? (
                  <div className="mt-5 border-t border-[#F5ECE6]/8 pt-4 text-sm text-[#8E7D78]">
                    Locked by Spoiler Shield. Discover this hint in Chapter {hint.chapterNumber} of{' '}
                    {story?.title}, or toggle &ldquo;All Hints Open&rdquo; above to preview.
                  </div>
                ) : (
                  <div className="mt-5 space-y-3 border-t border-[#F5ECE6]/8 pt-4">
                    <p className="text-sm leading-relaxed text-[#E2D4CC]">
                      {hint.summary}
                    </p>

                    {/* 3-Tier Hint Checker */}
                    <div className="space-y-2 pt-1">
                      {tier >= 1 && (
                        <div className="bg-[#231D22]/85 px-3.5 py-2.5 text-xs leading-relaxed text-[#D8C9C2]">
                          <span className="font-medium text-[#D4A96A]">Tier 1 Nudge: </span>
                          {hint.nudge}
                        </div>
                      )}
                      {tier >= 2 && (
                        <div className="bg-[#231D22]/85 px-3.5 py-2.5 text-xs leading-relaxed text-[#E2D4CC]">
                          <span className="font-medium text-[#D4A96A]">Tier 2 Deep Clue: </span>
                          {hint.deepClue}
                        </div>
                      )}
                      {tier >= 3 && (
                        <div className="bg-[#2A171E] px-3.5 py-2.5 text-xs leading-relaxed text-[#F5ECE6] border border-[#C83E5B]/35">
                          <span className="font-medium text-[#F08EA3]">Tier 3 Full Truth: </span>
                          {hint.truthReveal}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex flex-wrap items-center gap-3">
                        {tier < 3 && (
                          <button
                            type="button"
                            onClick={() => onRevealHintTier(hint.storyId, hint.id, tier + 1)}
                            className="text-xs font-medium text-[#D4A96A] hover:text-[#F5ECE6] border-b border-[#D4A96A]/45 pb-0.5 cursor-pointer transition-colors"
                          >
                            {tier === 0
                              ? 'Reveal Tier 1 Nudge'
                              : tier === 1
                              ? 'Reveal Tier 2 Deep Clue'
                              : 'Reveal Full Truth'}
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenStory(hint.storyId)}
                        className="text-xs text-[#B7A6A0] hover:text-[#F5ECE6] cursor-pointer transition-colors"
                      >
                        Jump to Story
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Cross-Check Deductions section */}
      <section className="mt-16 border-t border-[#F5ECE6]/10 pt-12">
        <div className="max-w-2xl">
          <p className="text-sm text-[#D4A96A] mb-2">Cross-Verify Paired Clues</p>
          <h2 className="font-display text-3xl font-semibold text-[#F5ECE6]">
            Case Deductions
          </h2>
          <p className="mt-2 text-sm text-[#B7A6A0]">
            Match two hints from the same story type to unlock the real motive behind each mystery.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleDeductions.map(({ deduction, story }) => {
            const progress = progressMap[story.id];
            const solved = progress?.solvedDeductionIds.includes(deduction.id) ?? false;
            const feedback = deductionFeedback[deduction.id];
            const hintA = story.hints.find((h) => h.id === deduction.requiredHintIds[0]);
            const hintB = story.hints.find((h) => h.id === deduction.requiredHintIds[1]);

            return (
              <div
                key={deduction.id}
                className={`border p-6 ${
                  solved
                    ? 'border-[#6EA88A]/45 bg-[#191D1B]'
                    : 'border-[#F5ECE6]/10 bg-[#1A1519]'
                }`}
              >
                <p className="text-xs text-[#B7A6A0]">
                  <span className="text-[#D4A96A]">{story.storyType}</span>
                  <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
                  <span>{story.title}</span>
                  <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
                  <span className={solved ? 'text-[#9AD0B3]' : 'text-[#B7A6A0]'}>
                    {solved ? 'Solved' : 'Unsolved'}
                  </span>
                </p>

                <h3 className="mt-2 font-display text-2xl font-semibold text-[#F5ECE6]">
                  {deduction.title}
                </h3>
                <p className="mt-2 text-sm text-[#E2D4CC] leading-relaxed">
                  {deduction.question}
                </p>

                <p className="mt-3 text-xs text-[#8E7D78]">
                  Pairs:{' '}
                  <span className="text-[#C8B9B2]">
                    {hintA?.code} ({hintA?.title})
                  </span>{' '}
                  +{' '}
                  <span className="text-[#C8B9B2]">
                    {hintB?.code} ({hintB?.title})
                  </span>
                </p>

                <div className="mt-5 space-y-2.5">
                  {deduction.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={solved}
                      onClick={() => {
                        onSolveDeduction(story.id, deduction.id, opt.isCorrect);
                        setDeductionFeedback((prev) => ({
                          ...prev,
                          [deduction.id]: {
                            message: opt.explanation,
                            isCorrect: opt.isCorrect,
                          },
                        }));
                      }}
                      className={`w-full text-left rounded-sm border px-4 py-3 text-sm transition-colors ${
                        solved && opt.isCorrect
                          ? 'border-[#6EA88A] bg-[#6EA88A]/15 text-[#F5ECE6]'
                          : solved
                          ? 'border-[#F5ECE6]/6 bg-[#151215] text-[#8E7D78]'
                          : 'border-[#F5ECE6]/12 bg-[#231D22] text-[#F5ECE6] hover:border-[#D4A96A] cursor-pointer'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {(feedback || solved) && (
                  <p
                    className={`mt-4 text-xs leading-relaxed ${
                      solved || feedback?.isCorrect ? 'text-[#9AD0B3]' : 'text-[#E06C84]'
                    }`}
                  >
                    {solved
                      ? `Verified: ${deduction.unlockedInsight}`
                      : feedback?.message}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
