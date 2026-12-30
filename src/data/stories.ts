import type {
  GameSaveData,
  HintItem,
  ProtagonistMode,
  Story,
  StoryProgress,
  StoryType,
} from '../types/game';
import { storyBlackout } from './storyBlackout';
import { storyChalet } from './storyChalet';
import { storyCrimson } from './storyCrimson';
import { storyGlasshouse } from './storyGlasshouse';
import { storyHarbor } from './storyHarbor';
import { storyOpera } from './storyOpera';
import { storySleeper } from './storySleeper';
import { storyVault } from './storyVault';

export const ALL_STORIES: Story[] = [
  storyCrimson,
  storyHarbor,
  storyVault,
  storyGlasshouse,
  storySleeper,
  storyBlackout,
  storyOpera,
  storyChalet,
];

export const STORY_TYPES: ('All Stories' | StoryType)[] = [
  'All Stories',
  'Romantic Suspense',
  'Psychological Thriller',
  'Heist & Desire',
  'Midnight Mystery',
];

export const ALL_HINTS: HintItem[] = ALL_STORIES.flatMap((s) => s.hints);

export const HERO_IMAGE = '/src/assets/images/hero_midnight_express_1798638868653.jpg';

export const SAVE_STORAGE_KEY = 'velvet-clue-save-v1';

export function createInitialStoryProgress(
  story: Story,
  protagonistMode: ProtagonistMode
): StoryProgress {
  return {
    storyId: story.id,
    currentSceneId: story.openingSceneId,
    protagonistMode,
    bond: 50,
    trust: 50,
    tension: 35,
    discoveredHintIds: [],
    checkedHintIds: [],
    hintTierRevealed: {},
    solvedDeductionIds: [],
    unlockedEndingIds: [],
    visitedSceneIds: [story.openingSceneId],
    completed: false,
    updatedAt: Date.now(),
  };
}

export function createDefaultSaveData(): GameSaveData {
  return {
    activeStoryId: null,
    preferredMode: 'dual',
    soundEnabled: true,
    stories: {},
  };
}

export function loadSaveData(): GameSaveData {
  if (typeof window === 'undefined') return createDefaultSaveData();
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createDefaultSaveData();
    const parsed = JSON.parse(raw) as Partial<GameSaveData>;
    return {
      activeStoryId: parsed.activeStoryId ?? null,
      preferredMode: parsed.preferredMode ?? 'dual',
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      stories: parsed.stories && typeof parsed.stories === 'object' ? parsed.stories : {},
    };
  } catch {
    return createDefaultSaveData();
  }
}

export function persistSaveData(data: GameSaveData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getStoryById(id: string): Story | undefined {
  return ALL_STORIES.find((story) => story.id === id);
}

export function clampMeter(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}
