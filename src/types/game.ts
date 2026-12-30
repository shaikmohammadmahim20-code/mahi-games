export type StoryType =
  | 'Romantic Suspense'
  | 'Psychological Thriller'
  | 'Heist & Desire'
  | 'Midnight Mystery';

export type ProtagonistMode = 'her' | 'him' | 'dual';

export type EndingArchetype =
  | 'True Romance'
  | 'Hidden Truth'
  | 'Shadowed Escape'
  | 'Broken Trust';

export type ActiveView = 'home' | 'hints' | 'play' | 'minigames';

export interface HintItem {
  id: string;
  code: string;
  storyId: string;
  storyType: StoryType;
  chapterNumber: number;
  title: string;
  category: 'Physical Clue' | 'Dialogue Tell' | 'Timing Gap' | 'Secret Motive';
  summary: string;
  nudge: string;
  deepClue: string;
  truthReveal: string;
  suspicionLevel: 'Low' | 'Medium' | 'Critical';
  foundAtSceneId: string;
}

export interface DeductionItem {
  id: string;
  storyId: string;
  title: string;
  question: string;
  requiredHintIds: [string, string];
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    explanation: string;
  }[];
  unlockedInsight: string;
}

export interface CharacterProfile {
  name: string;
  role: string;
  gender: 'girl' | 'boy';
  trait: string;
  secretHint: string;
}

export interface SceneChoice {
  id: string;
  label: string;
  sublabel?: string;
  nextSceneId: string;
  bondDelta?: number;
  trustDelta?: number;
  tensionDelta?: number;
  grantHintId?: string;
  requiresHintId?: string;
  requiresDeductionId?: string;
  tone: 'romantic' | 'thrilling' | 'detective' | 'bold';
}

export interface SceneNode {
  id: string;
  chapterNumber: number;
  chapterTitle: string;
  location: string;
  timestamp: string;
  narrativeHer: string;
  narrativeHim: string;
  narrativeDual: string;
  inspectPrompt?: string;
  inspectHintId?: string;
  tensionTimerSeconds?: number;
  choices: SceneChoice[];
}

export interface StoryEnding {
  id: string;
  archetype: EndingArchetype;
  title: string;
  summary: string;
  epilogue: string;
}

export interface Story {
  id: string;
  title: string;
  storyType: StoryType;
  tagline: string;
  synopsis: string;
  coverImage: string;
  fallbackGradient: string;
  setting: string;
  duration: string;
  intensity: 'Intense' | 'Slow Burn' | 'High Stakes';
  totalChapters: number;
  characters: [CharacterProfile, CharacterProfile];
  openingSceneId: string;
  scenes: Record<string, SceneNode>;
  hints: HintItem[];
  deductions: DeductionItem[];
  endings: Record<string, StoryEnding>;
}

export interface StoryProgress {
  storyId: string;
  currentSceneId: string;
  protagonistMode: ProtagonistMode;
  bond: number;
  trust: number;
  tension: number;
  discoveredHintIds: string[];
  checkedHintIds: string[];
  hintTierRevealed: Record<string, number>;
  solvedDeductionIds: string[];
  unlockedEndingIds: string[];
  visitedSceneIds: string[];
  completed: boolean;
  lastEndingId?: string;
  updatedAt: number;
}

export interface GameSaveData {
  activeStoryId: string | null;
  preferredMode: ProtagonistMode;
  soundEnabled: boolean;
  stories: Record<string, StoryProgress>;
}
