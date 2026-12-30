import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Eye,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  ProtagonistMode,
  SceneChoice,
  Story,
  StoryProgress,
} from '../types/game';
import { ImageWithFallback } from './ImageWithFallback';

interface StoryPlayerProps {
  story: Story;
  progress: StoryProgress;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onChangeMode: (mode: ProtagonistMode) => void;
  onInspectHint: (hintId: string) => void;
  onChoose: (choice: SceneChoice) => void;
  onToggleCheckHint: (hintId: string) => void;
  onRevealHintTier: (hintId: string, tier: number) => void;
  onRestartStory: () => void;
  onOpenFullHintBoard: () => void;
  onExit: () => void;
}

const MODE_LABELS: { id: ProtagonistMode; label: string }[] = [
  { id: 'her', label: 'Her POV' },
  { id: 'him', label: 'Him POV' },
  { id: 'dual', label: 'Dual POV' },
];

export function StoryPlayer({
  story,
  progress,
  soundEnabled,
  onToggleSound,
  onChangeMode,
  onInspectHint,
  onChoose,
  onToggleCheckHint,
  onRevealHintTier,
  onRestartStory,
  onOpenFullHintBoard,
  onExit,
}: StoryPlayerProps) {
  const [hintDrawerOpen, setHintDrawerOpen] = useState(false);
  const [timerPaused, setTimerPaused] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [newlyFoundHintTitle, setNewlyFoundHintTitle] = useState<string | null>(null);

  const ending = story.endings[progress.currentSceneId];
  const scene = !ending ? story.scenes[progress.currentSceneId] : undefined;

  useEffect(() => {
    setNewlyFoundHintTitle(null);
    setTimerPaused(false);
    if (scene?.tensionTimerSeconds) {
      setSecondsLeft(scene.tensionTimerSeconds);
    } else {
      setSecondsLeft(null);
    }
  }, [scene?.id, scene?.tensionTimerSeconds]);

  useEffect(() => {
    if (secondsLeft === null || secondsLeft <= 0 || timerPaused || ending) {
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft, timerPaused, ending]);

  const uncheckedDiscoveredCount = progress.discoveredHintIds.filter(
    (id) => !progress.checkedHintIds.includes(id)
  ).length;

  const activeNarrative = scene
    ? progress.protagonistMode === 'her'
      ? scene.narrativeHer
      : progress.protagonistMode === 'him'
      ? scene.narrativeHim
      : scene.narrativeDual
    : '';

  const inspectHint = scene?.inspectHintId
    ? story.hints.find((h) => h.id === scene.inspectHintId)
    : undefined;
  const alreadyInspected = inspectHint
    ? progress.discoveredHintIds.includes(inspectHint.id)
    : false;

  const handleInspectClick = () => {
    if (!inspectHint) return;
    onInspectHint(inspectHint.id);
    setNewlyFoundHintTitle(`${inspectHint.code} · ${inspectHint.title}`);
  };

  const handleChoiceClick = (choice: SceneChoice) => {
    if (choice.grantHintId) {
      const granted = story.hints.find((h) => h.id === choice.grantHintId);
      if (granted && !progress.discoveredHintIds.includes(granted.id)) {
        setNewlyFoundHintTitle(`${granted.code} · ${granted.title}`);
      }
    }
    onChoose(choice);
  };

  return (
    <main className="animate-velvet-in relative min-h-[calc(100vh-4rem)] bg-[#110E11]">
      {/* Compact Game HUD Bar */}
      <div className="border-b border-[#F5ECE6]/10 bg-[#171317]">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-6 py-3 md:px-10">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B7A6A0] hover:text-[#F5ECE6] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Library</span>
            </button>
            <span className="text-[#8E7D78]" aria-hidden="true">·</span>
            <p className="text-xs text-[#E2D4CC] truncate">
              <span className="font-medium text-[#F5ECE6]">{story.title}</span>
              <span className="hidden sm:inline text-[#8E7D78]">
                {' '}· {story.storyType}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-mono tabular-nums">
            <span className="text-[#E68FA2]">Bond {progress.bond}/100</span>
            <span className="text-[#9AD0B3]">Trust {progress.trust}/100</span>
            <span className="text-[#D4A96A]">Tension {progress.tension}/100</span>

            <button
              type="button"
              onClick={() => setHintDrawerOpen(true)}
              className="font-sans text-xs font-medium text-[#F5ECE6] border border-[#F5ECE6]/18 bg-[#231D22] px-3 py-1.5 rounded-sm hover:border-[#D4A96A] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              Hints ({progress.checkedHintIds.length}/{story.hints.length})
              {uncheckedDiscoveredCount > 0 ? ` · ${uncheckedDiscoveredCount} new` : ''}
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="text-[#B7A6A0] hover:text-[#F5ECE6] cursor-pointer p-1"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Play Stage */}
      <div className="mx-auto max-w-[1040px] px-6 py-8 md:px-10 md:py-12">
        {/* Scene Banner */}
        <div className="relative h-56 sm:h-72 w-full overflow-hidden border border-[#F5ECE6]/10">
          <ImageWithFallback
            src={story.coverImage}
            alt={story.title}
            fallbackGradient={story.fallbackGradient}
            fallbackTitle={story.title}
            className="h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#110E11] via-[#110E11]/48 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-6">
            <div>
              {scene ? (
                <>
                  <p className="font-mono text-xs tabular-nums text-[#D4A96A]">
                    Chapter {scene.chapterNumber} of {story.totalChapters}
                    <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
                    <span>{scene.location}</span>
                    <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
                    <span>{scene.timestamp}</span>
                  </p>
                  <h1 className="mt-1 font-display text-3xl md:text-4xl font-semibold text-[#F5ECE6]">
                    {scene.chapterTitle}
                  </h1>
                </>
              ) : (
                <>
                  <p className="text-xs text-[#D4A96A]">
                    Ending Unlocked · {ending?.archetype}
                  </p>
                  <h1 className="mt-1 font-display text-3xl md:text-4xl font-semibold text-[#F5ECE6]">
                    {ending?.title}
                  </h1>
                </>
              )}
            </div>

            {/* Perspective switch inside play */}
            {!ending && (
              <div
                className="inline-flex items-center rounded-sm bg-[#110E11]/85 p-1 border border-[#F5ECE6]/14"
                role="group"
                aria-label="Switch reading perspective"
              >
                {MODE_LABELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeMode(m.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-[2px] whitespace-nowrap cursor-pointer transition-colors ${
                      progress.protagonistMode === m.id
                        ? 'bg-[#D4A96A] text-[#110E11]'
                        : 'text-[#C8B9B2] hover:text-[#F5ECE6]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Active Scene Content */}
        {scene && (
          <div className="mt-8 space-y-8">
            {secondsLeft !== null && (
              <div className="flex flex-wrap items-center justify-between gap-4 border border-[#D4A96A]/35 bg-[#1F171A] px-5 py-3 text-xs">
                <span className="font-mono tabular-nums text-[#D4A96A]">
                  {secondsLeft > 0
                    ? `Suspense Climax · ${secondsLeft}s remaining`
                    : 'Time up — decide carefully while you still hold the clues'}
                </span>
                <button
                  type="button"
                  onClick={() => setTimerPaused((p) => !p)}
                  className="font-sans font-medium text-[#F5ECE6] hover:text-[#D4A96A] cursor-pointer"
                >
                  {timerPaused ? 'Resume Timer' : 'Pause Timer'}
                </button>
              </div>
            )}

            <article className="max-w-[68ch] space-y-5">
              <p className="font-display text-2xl md:text-[1.7rem] leading-[1.48] text-[#F5ECE6] tracking-[0.005em]">
                {activeNarrative}
              </p>
            </article>

            {/* Scene clue inspect action */}
            {inspectHint && (
              <div className="border-t border-b border-[#F5ECE6]/10 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <p className="text-xs text-[#D4A96A]">
                    {alreadyInspected ? 'Clue Discovered' : 'Hidden Scene Hint Available'}
                  </p>
                  <p className="mt-1 text-sm text-[#E2D4CC]">
                    {alreadyInspected
                      ? `${inspectHint.code} · ${inspectHint.title} — ${inspectHint.summary}`
                      : scene.inspectPrompt}
                  </p>
                </div>

                {!alreadyInspected ? (
                  <button
                    type="button"
                    onClick={handleInspectClick}
                    className="inline-flex items-center gap-2 rounded-sm border border-[#D4A96A]/60 bg-[#231D22] px-4 py-2 text-xs font-medium text-[#D4A96A] hover:bg-[#D4A96A] hover:text-[#110E11] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Inspect Hint</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onToggleCheckHint(inspectHint.id)}
                    className={`inline-flex items-center gap-1.5 rounded-sm border px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      progress.checkedHintIds.includes(inspectHint.id)
                        ? 'border-[#6EA88A] bg-[#6EA88A]/18 text-[#9AD0B3]'
                        : 'border-[#F5ECE6]/20 bg-[#231D22] text-[#F5ECE6] hover:border-[#D4A96A]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>
                      {progress.checkedHintIds.includes(inspectHint.id)
                        ? 'Checked in Board'
                        : 'Mark Checked'}
                    </span>
                  </button>
                )}
              </div>
            )}

            {newlyFoundHintTitle && (
              <div className="bg-[#231C16] border border-[#D4A96A]/35 px-4 py-3 text-xs text-[#F5ECE6] flex items-center justify-between gap-4">
                <span>
                  Hint logged: <strong className="font-medium text-[#D4A96A]">{newlyFoundHintTitle}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setHintDrawerOpen(true)}
                  className="text-[#D4A96A] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Open Hint Drawer
                </button>
              </div>
            )}

            {/* Choices */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#B7A6A0]">Choose your next move:</p>
                {progress.protagonistMode === 'dual' && (
                  <p className="text-xs font-medium text-[#F5ECE6]">
                    2-Player Turn:{' '}
                    <span
                      className={
                        scene.chapterNumber % 2 === 1 ? 'text-[#E68FA2]' : 'text-[#D4A96A]'
                      }
                    >
                      {scene.chapterNumber % 2 === 1
                        ? `Girl’s Choice (${story.characters.find((c) => c.gender === 'girl')?.name ?? 'Girl'})`
                        : `Boy’s Choice (${story.characters.find((c) => c.gender === 'boy')?.name ?? 'Boy'})`}
                    </span>
                  </p>
                )}
              </div>
              <div className="grid grid-cols-1 gap-3">
                {scene.choices.map((choice) => {
                  const locked = Boolean(
                    choice.requiresHintId &&
                      !progress.discoveredHintIds.includes(choice.requiresHintId)
                  );
                  const requiredHint = choice.requiresHintId
                    ? story.hints.find((h) => h.id === choice.requiresHintId)
                    : undefined;

                  return (
                    <button
                      key={choice.id}
                      type="button"
                      disabled={locked}
                      onClick={() => handleChoiceClick(choice)}
                      className={`group flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-left border px-5 py-4 transition-all duration-150 ${
                        locked
                          ? 'border-[#F5ECE6]/8 bg-[#151215] text-[#8E7D78] cursor-not-allowed'
                          : 'border-[#F5ECE6]/14 bg-[#1A1519] text-[#F5ECE6] hover:border-[#C83E5B] hover:bg-[#231B20] cursor-pointer'
                      }`}
                    >
                      <div>
                        <span className="text-sm sm:text-base font-medium block">
                          {choice.label}
                        </span>
                        {choice.sublabel && (
                          <span className="mt-1 block text-xs text-[#B7A6A0]">
                            {locked && requiredHint
                              ? `Unlocks once you discover ${requiredHint.code} · ${requiredHint.title}`
                              : choice.sublabel}
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                          locked
                            ? 'text-[#8E7D78]'
                            : choice.tone === 'romantic'
                            ? 'text-[#E68FA2]'
                            : choice.tone === 'detective'
                            ? 'text-[#D4A96A]'
                            : 'text-[#C8B9B2]'
                        }`}
                      >
                        {locked ? 'Locked Clue' : 'Choose'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Ending View */}
        {ending && (
          <div className="mt-8 space-y-8 max-w-2xl">
            <div className="space-y-4">
              <p className="font-display text-2xl leading-relaxed text-[#F5ECE6]">
                {ending.summary}
              </p>
              <p className="text-sm italic leading-relaxed text-[#D4A96A]">
                {ending.epilogue}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-6 border-y border-[#F5ECE6]/10 py-6">
              <div>
                <p className="font-mono text-2xl tabular-nums text-[#E68FA2]">{progress.bond}</p>
                <p className="text-xs text-[#B7A6A0]">Final Bond</p>
              </div>
              <div>
                <p className="font-mono text-2xl tabular-nums text-[#9AD0B3]">{progress.trust}</p>
                <p className="text-xs text-[#B7A6A0]">Final Trust</p>
              </div>
              <div>
                <p className="font-mono text-2xl tabular-nums text-[#D4A96A]">
                  {progress.discoveredHintIds.length}/{story.hints.length}
                </p>
                <p className="text-xs text-[#B7A6A0]">Hints Found</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onRestartStory}
                className="inline-flex items-center gap-2 rounded-sm bg-[#C83E5B] px-6 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={onOpenFullHintBoard}
                className="rounded-sm border border-[#D4A96A]/60 px-6 py-2.5 text-sm font-medium text-[#D4A96A] hover:bg-[#D4A96A]/10 cursor-pointer transition-colors"
              >
                Check All Hints
              </button>
              <button
                type="button"
                onClick={onExit}
                className="text-sm text-[#B7A6A0] hover:text-[#F5ECE6] cursor-pointer"
              >
                Choose Another Story
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Story Hint Drawer */}
      {hintDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#070507]/72 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Story Hint Drawer"
        >
          <div className="flex h-full w-full max-w-md flex-col border-l border-[#F5ECE6]/12 bg-[#171317] p-6 overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-[#F5ECE6]/10 pb-4">
              <div>
                <p className="text-xs text-[#D4A96A]">{story.storyType}</p>
                <h2 className="font-display text-2xl font-semibold text-[#F5ECE6]">
                  {story.title} Hints
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close hint drawer"
                onClick={() => setHintDrawerOpen(false)}
                className="p-1.5 text-[#B7A6A0] hover:text-[#F5ECE6] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 flex-1">
              {story.hints.map((hint) => {
                const found = progress.discoveredHintIds.includes(hint.id);
                const checked = progress.checkedHintIds.includes(hint.id);
                const tier = progress.hintTierRevealed[hint.id] ?? 0;

                return (
                  <div
                    key={hint.id}
                    className={`border p-4 ${
                      checked
                        ? 'border-[#6EA88A]/40 bg-[#181E1B]'
                        : 'border-[#F5ECE6]/10 bg-[#1F1A1F]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs tabular-nums text-[#D4A96A]">
                          {hint.code} · Ch. {hint.chapterNumber}
                        </p>
                        <h3 className="mt-0.5 text-sm font-semibold text-[#F5ECE6]">
                          {hint.title}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleCheckHint(hint.id)}
                        className={`text-xs font-medium px-2.5 py-1 rounded-sm border cursor-pointer whitespace-nowrap shrink-0 ${
                          checked
                            ? 'border-[#6EA88A] text-[#9AD0B3]'
                            : 'border-[#F5ECE6]/20 text-[#E2D4CC] hover:border-[#D4A96A]'
                        }`}
                      >
                        {checked ? 'Checked' : 'Check'}
                      </button>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#C8B9B2]">
                      {found ? hint.summary : 'Not yet uncovered in story play—use a nudge below if you want a hint.'}
                    </p>

                    {tier >= 1 && (
                      <p className="mt-2 text-xs text-[#D4A96A]">
                        Nudge: {hint.nudge}
                      </p>
                    )}
                    {tier >= 2 && (
                      <p className="mt-1.5 text-xs text-[#E2D4CC]">
                        Deep Clue: {hint.deepClue}
                      </p>
                    )}
                    {tier >= 3 && (
                      <p className="mt-1.5 text-xs text-[#F5ECE6]">
                        Truth: {hint.truthReveal}
                      </p>
                    )}

                    {tier < 3 && (
                      <button
                        type="button"
                        onClick={() => onRevealHintTier(hint.id, tier + 1)}
                        className="mt-3 text-xs font-medium text-[#D4A96A] hover:text-[#F5ECE6] cursor-pointer"
                      >
                        Reveal Tier {tier + 1} Hint
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setHintDrawerOpen(false);
                onOpenFullHintBoard();
              }}
              className="mt-6 w-full rounded-sm bg-[#231D22] border border-[#F5ECE6]/15 py-2.5 text-xs font-medium text-[#F5ECE6] hover:border-[#D4A96A] cursor-pointer transition-colors"
            >
              Open Full Hint Board
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
