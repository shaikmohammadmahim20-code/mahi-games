import { useCallback, useEffect, useState } from 'react';
import { CharactersSection } from './components/CharactersSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HintBoard } from './components/HintBoard';
import { HowToPlaySection } from './components/HowToPlaySection';
import { MiniGamesView } from './components/MiniGamesView';
import { StoryLibrary } from './components/StoryLibrary';
import { StoryPlayer } from './components/StoryPlayer';
import {
  ALL_HINTS,
  ALL_STORIES,
  clampMeter,
  createDefaultSaveData,
  createInitialStoryProgress,
  getStoryById,
  loadSaveData,
  persistSaveData,
} from './data/stories';
import type {
  ActiveView,
  GameSaveData,
  ProtagonistMode,
  SceneChoice,
  StoryType,
} from './types/game';
import { soundFX } from './utils/audio';

export default function App() {
  const [saveData, setSaveData] = useState<GameSaveData>(() => loadSaveData());
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [hintFilterType, setHintFilterType] = useState<'All Stories' | StoryType>('All Stories');

  useEffect(() => {
    persistSaveData(saveData);
  }, [saveData]);

  const activeStory = saveData.activeStoryId
    ? getStoryById(saveData.activeStoryId)
    : undefined;
  const activeProgress = activeStory
    ? saveData.stories[activeStory.id]
    : undefined;

  const ensureProgress = useCallback(
    (data: GameSaveData, storyId: string, preferredMode?: ProtagonistMode) => {
      const story = getStoryById(storyId);
      if (!story) return null;
      return (
        data.stories[storyId] ??
        createInitialStoryProgress(story, preferredMode ?? data.preferredMode)
      );
    },
    []
  );

  const handleOpenStory = useCallback((storyId: string, modeOverride?: ProtagonistMode) => {
    const story = getStoryById(storyId);
    if (!story) return;

    setSaveData((prev) => {
      const existing = prev.stories[storyId];
      const nextProgress = existing
        ? {
            ...existing,
            protagonistMode: modeOverride ?? existing.protagonistMode,
            updatedAt: Date.now(),
          }
        : createInitialStoryProgress(story, modeOverride ?? prev.preferredMode);

      return {
        ...prev,
        preferredMode: modeOverride ?? prev.preferredMode,
        activeStoryId: storyId,
        stories: {
          ...prev.stories,
          [storyId]: nextProgress,
        },
      };
    });

    setActiveView('play');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateHome = useCallback((sectionId?: string) => {
    setActiveView('home');
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleOpenHints = useCallback((type: 'All Stories' | StoryType = 'All Stories') => {
    setHintFilterType(type);
    setActiveView('hints');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenMiniGames = useCallback(() => {
    setActiveView('minigames');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePrimaryAction = useCallback(() => {
    if (saveData.activeStoryId && getStoryById(saveData.activeStoryId)) {
      handleOpenStory(saveData.activeStoryId);
    } else {
      handleOpenStory(ALL_STORIES[0].id);
    }
  }, [saveData.activeStoryId, handleOpenStory]);

  const handleChangePreferredMode = useCallback((mode: ProtagonistMode) => {
    setSaveData((prev) => ({
      ...prev,
      preferredMode: mode,
    }));
  }, []);

  const handleToggleSound = useCallback(() => {
    setSaveData((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  }, []);

  const handleChangeStoryMode = useCallback(
    (storyId: string, mode: ProtagonistMode) => {
      setSaveData((prev) => {
        const progress = ensureProgress(prev, storyId, mode);
        if (!progress) return prev;
        return {
          ...prev,
          preferredMode: mode,
          stories: {
            ...prev.stories,
            [storyId]: {
              ...progress,
              protagonistMode: mode,
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    [ensureProgress]
  );

  const handleInspectHint = useCallback(
    (storyId: string, hintId: string) => {
      soundFX.hintFound(saveData.soundEnabled);
      setSaveData((prev) => {
        const progress = ensureProgress(prev, storyId);
        if (!progress) return prev;
        const nextDiscovered = progress.discoveredHintIds.includes(hintId)
          ? progress.discoveredHintIds
          : [...progress.discoveredHintIds, hintId];
        return {
          ...prev,
          stories: {
            ...prev.stories,
            [storyId]: {
              ...progress,
              discoveredHintIds: nextDiscovered,
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    [ensureProgress, saveData.soundEnabled]
  );

  const handleToggleCheckHint = useCallback(
    (storyId: string, hintId: string) => {
      soundFX.hintChecked(saveData.soundEnabled);
      setSaveData((prev) => {
        const progress = ensureProgress(prev, storyId);
        if (!progress) return prev;
        const isChecked = progress.checkedHintIds.includes(hintId);
        const nextChecked = isChecked
          ? progress.checkedHintIds.filter((id) => id !== hintId)
          : [...progress.checkedHintIds, hintId];
        return {
          ...prev,
          stories: {
            ...prev.stories,
            [storyId]: {
              ...progress,
              checkedHintIds: nextChecked,
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    [ensureProgress, saveData.soundEnabled]
  );

  const handleCheckAllInView = useCallback(
    (storyId: string, hintIds: string[]) => {
      soundFX.hintChecked(saveData.soundEnabled);
      setSaveData((prev) => {
        const progress = ensureProgress(prev, storyId);
        if (!progress) return prev;
        const merged = Array.from(new Set([...progress.checkedHintIds, ...hintIds]));
        return {
          ...prev,
          stories: {
            ...prev.stories,
            [storyId]: {
              ...progress,
              checkedHintIds: merged,
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    [ensureProgress, saveData.soundEnabled]
  );

  const handleRevealHintTier = useCallback(
    (storyId: string, hintId: string, tier: number) => {
      soundFX.choice(saveData.soundEnabled);
      setSaveData((prev) => {
        const progress = ensureProgress(prev, storyId);
        if (!progress) return prev;
        return {
          ...prev,
          stories: {
            ...prev.stories,
            [storyId]: {
              ...progress,
              hintTierRevealed: {
                ...progress.hintTierRevealed,
                [hintId]: Math.max(progress.hintTierRevealed[hintId] ?? 0, tier),
              },
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    [ensureProgress, saveData.soundEnabled]
  );

  const handleSolveDeduction = useCallback(
    (storyId: string, deductionId: string, correct: boolean) => {
      if (correct) {
        soundFX.deductionSolved(saveData.soundEnabled);
        setSaveData((prev) => {
          const progress = ensureProgress(prev, storyId);
          if (!progress) return prev;
          const nextSolved = progress.solvedDeductionIds.includes(deductionId)
            ? progress.solvedDeductionIds
            : [...progress.solvedDeductionIds, deductionId];
          return {
            ...prev,
            stories: {
              ...prev.stories,
              [storyId]: {
                ...progress,
                solvedDeductionIds: nextSolved,
                updatedAt: Date.now(),
              },
            },
          };
        });
      } else {
        soundFX.wrong(saveData.soundEnabled);
      }
    },
    [ensureProgress, saveData.soundEnabled]
  );

  const handleChoice = useCallback(
    (storyId: string, choice: SceneChoice) => {
      const story = getStoryById(storyId);
      if (!story) return;

      const isEnding = Boolean(story.endings[choice.nextSceneId]);
      if (isEnding) {
        soundFX.ending(saveData.soundEnabled);
      } else if ((choice.tensionDelta ?? 0) >= 18) {
        soundFX.tensionPulse(saveData.soundEnabled);
      } else {
        soundFX.choice(saveData.soundEnabled);
      }

      setSaveData((prev) => {
        const progress = ensureProgress(prev, storyId);
        if (!progress) return prev;

        const nextDiscovered =
          choice.grantHintId && !progress.discoveredHintIds.includes(choice.grantHintId)
            ? [...progress.discoveredHintIds, choice.grantHintId]
            : progress.discoveredHintIds;

        const nextVisited = progress.visitedSceneIds.includes(choice.nextSceneId)
          ? progress.visitedSceneIds
          : [...progress.visitedSceneIds, choice.nextSceneId];

        const nextUnlockedEndings =
          isEnding && !progress.unlockedEndingIds.includes(choice.nextSceneId)
            ? [...progress.unlockedEndingIds, choice.nextSceneId]
            : progress.unlockedEndingIds;

        return {
          ...prev,
          stories: {
            ...prev.stories,
            [storyId]: {
              ...progress,
              currentSceneId: choice.nextSceneId,
              bond: clampMeter(progress.bond + (choice.bondDelta ?? 0)),
              trust: clampMeter(progress.trust + (choice.trustDelta ?? 0)),
              tension: clampMeter(progress.tension + (choice.tensionDelta ?? 0)),
              discoveredHintIds: nextDiscovered,
              visitedSceneIds: nextVisited,
              unlockedEndingIds: nextUnlockedEndings,
              completed: isEnding ? true : progress.completed,
              lastEndingId: isEnding ? choice.nextSceneId : progress.lastEndingId,
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    [ensureProgress, saveData.soundEnabled]
  );

  const handleRestartStory = useCallback((storyId: string) => {
    const story = getStoryById(storyId);
    if (!story) return;

    setSaveData((prev) => {
      const existing = prev.stories[storyId];
      const fresh = createInitialStoryProgress(
        story,
        existing?.protagonistMode ?? prev.preferredMode
      );
      return {
        ...prev,
        stories: {
          ...prev.stories,
          [storyId]: {
            ...fresh,
            unlockedEndingIds: existing?.unlockedEndingIds ?? [],
            discoveredHintIds: existing?.discoveredHintIds ?? [],
            checkedHintIds: existing?.checkedHintIds ?? [],
            solvedDeductionIds: existing?.solvedDeductionIds ?? [],
            hintTierRevealed: existing?.hintTierRevealed ?? {},
          },
        },
      };
    });
  }, []);

  const handleResetAllProgress = useCallback(() => {
    setSaveData(createDefaultSaveData());
    setActiveView('home');
  }, []);

  const checkedHintCount = ALL_STORIES.reduce(
    (sum, s) => sum + (saveData.stories[s.id]?.checkedHintIds.length ?? 0),
    0
  );
  const solvedDeductions = ALL_STORIES.reduce(
    (sum, s) => sum + (saveData.stories[s.id]?.solvedDeductionIds.length ?? 0),
    0
  );
  const totalDeductions = ALL_STORIES.reduce(
    (sum, s) => sum + s.deductions.length,
    0
  );
  const unlockedEndings = ALL_STORIES.reduce(
    (sum, s) => sum + (saveData.stories[s.id]?.unlockedEndingIds.length ?? 0),
    0
  );
  const totalEndings = ALL_STORIES.reduce(
    (sum, s) => sum + Object.keys(s.endings).length,
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#110E11] text-[#F5ECE6]">
      <Header
        activeView={activeView}
        hasActiveSave={Boolean(saveData.activeStoryId)}
        onNavigateHome={handleNavigateHome}
        onOpenMiniGames={handleOpenMiniGames}
        onOpenHints={() => handleOpenHints('All Stories')}
        onPrimaryAction={handlePrimaryAction}
      />

      <div className="flex-1">
        {activeView === 'home' && (
          <main className="animate-velvet-in">
            <HeroSection
              preferredMode={saveData.preferredMode}
              checkedHintCount={checkedHintCount}
              totalHintCount={ALL_HINTS.length}
              solvedDeductions={solvedDeductions}
              totalDeductions={totalDeductions}
              unlockedEndings={unlockedEndings}
              totalEndings={totalEndings}
              onChangeMode={handleChangePreferredMode}
              onStartFeatured={handlePrimaryAction}
              onOpenHints={() => handleOpenHints('All Stories')}
            />
            <StoryLibrary
              stories={ALL_STORIES}
              progressMap={saveData.stories}
              onPlayStory={(id) => handleOpenStory(id)}
              onInspectStoryHints={(type) => handleOpenHints(type)}
            />
            {/* Compact Mini-Games Invitation Band */}
            <section className="border-t border-[#F5ECE6]/10 bg-[#1A1519]">
              <div className="mx-auto max-w-[1280px] px-6 py-14 md:px-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs text-[#D4A96A] mb-2">18 Playable Kids, Boy &amp; Girl &amp; Clue Games</p>
                  <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#F5ECE6]">
                    Explore All 18 Games &amp; Puzzles
                  </h2>
                  <p className="mt-2 text-sm text-[#B7A6A0] leading-relaxed">
                    Play <strong className="text-[#E2D4CC] font-medium">Boy &amp; Girl Tic-Tac-Toe</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Connect Four</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Rock Paper Scissors</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Snake</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Whack-a-Star</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Falling Stars</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Bubble Pop</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Simon Colors</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Sliding Puzzle</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Word Search</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Math Quiz</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Word Scramble</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Hangman</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Color Match</strong>,
                    <strong className="text-[#E2D4CC] font-medium"> Trivia</strong>, and 3 Mystery Challenges.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenMiniGames}
                  className="inline-flex items-center justify-center rounded-sm bg-[#D4A96A] px-6 py-3 text-sm font-medium text-[#110E11] hover:bg-[#DFB97E] whitespace-nowrap shrink-0 cursor-pointer transition-colors self-start lg:self-auto"
                >
                  Open All 18 Games
                </button>
              </div>
            </section>
            <CharactersSection
              stories={ALL_STORIES}
              onPlayAs={(id, mode) => handleOpenStory(id, mode)}
            />
            <HowToPlaySection />
          </main>
        )}

        {activeView === 'minigames' && (
          <MiniGamesView
            soundEnabled={saveData.soundEnabled}
            onBackHome={() => handleNavigateHome()}
            onOpenHints={handleOpenHints}
          />
        )}

        {activeView === 'hints' && (
          <HintBoard
            key={hintFilterType}
            stories={ALL_STORIES}
            progressMap={saveData.stories}
            initialStoryType={hintFilterType}
            onToggleCheckHint={handleToggleCheckHint}
            onRevealHintTier={handleRevealHintTier}
            onSolveDeduction={handleSolveDeduction}
            onCheckAllInView={handleCheckAllInView}
            onOpenStory={(id) => handleOpenStory(id)}
            onBackHome={() => handleNavigateHome()}
          />
        )}

        {activeView === 'play' && activeStory && activeProgress && (
          <StoryPlayer
            story={activeStory}
            progress={activeProgress}
            soundEnabled={saveData.soundEnabled}
            onToggleSound={handleToggleSound}
            onChangeMode={(mode) => handleChangeStoryMode(activeStory.id, mode)}
            onInspectHint={(hintId) => handleInspectHint(activeStory.id, hintId)}
            onChoose={(choice) => handleChoice(activeStory.id, choice)}
            onToggleCheckHint={(hintId) => handleToggleCheckHint(activeStory.id, hintId)}
            onRevealHintTier={(hintId, tier) =>
              handleRevealHintTier(activeStory.id, hintId, tier)
            }
            onRestartStory={() => handleRestartStory(activeStory.id)}
            onOpenFullHintBoard={() => handleOpenHints(activeStory.storyType)}
            onExit={() => handleNavigateHome('stories')}
          />
        )}
      </div>

      <Footer
        onNavigateHome={handleNavigateHome}
        onOpenMiniGames={handleOpenMiniGames}
        onOpenHints={() => handleOpenHints('All Stories')}
        onResetAllProgress={handleResetAllProgress}
      />
    </div>
  );
}
