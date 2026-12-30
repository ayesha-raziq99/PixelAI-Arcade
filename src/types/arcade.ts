// Shared domain types and blueprint-synchronized validation rules

export type AvatarKey = 'bot_cyan' | 'bot_gold' | 'bot_mint' | 'bot_coral' | 'bot_violet';
export type VisibilityMode = 'arcade' | 'private';
export type GradeLevel = 'middle' | 'high' | 'club' | 'explorer';
export type NavTab = 'home' | 'lab' | 'quiz' | 'badges' | 'leaderboard';

export const VALIDATION_RULES = {
  displayNameMin: 2,
  displayNameMax: 24,
  displayNameRegex: /^[a-zA-Z0-9 _-]+$/,
  friendCodeMin: 6,
  friendCodeMax: 10,
  friendCodeRegex: /^[A-Z0-9]+$/,
  maxXp: 100000,
  maxLevel: 50,
  maxListSize: 20,
} as const;

export interface PlayerProfile {
  userId: string;
  displayName: string;
  avatarKey: AvatarKey;
  friendCode: string;
  visibility: VisibilityMode;
  xp: number;
  level: number;
  streak: number;
  lessonsCompleted: number;
  quizzesPassed: number;
  bestQuizScore: number;
  badgesCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivate {
  userId: string;
  email: string;
  soundEnabled: boolean;
  gradeLevel: GradeLevel;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProgress {
  userId: string;
  completedLessons: string[];
  completedQuizzes: string[];
  unlockedBadges: string[];
  lastActiveDate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FriendLink {
  id: string;
  ownerId: string;
  friendId: string;
  friendName: string;
  createdAt?: unknown;
}

export interface LocalProgressState {
  xp: number;
  streak: number;
  completedLessons: string[];
  completedQuizzes: string[];
  unlockedBadges: string[];
  bestQuizScore: number;
  lastActiveDate: string;
  displayName: string;
  avatarKey: AvatarKey;
  visibility: VisibilityMode;
  gradeLevel: GradeLevel;
}

export type QuestKind = 'sorter' | 'neuron' | 'sentiment' | 'decision' | 'classifier' | 'prompt';

export interface QuestParameter {
  key: string;
  label: string;
  type: 'number' | 'select';
  min?: number;
  max?: number;
  step?: number;
  options?: { value: string; label: string }[];
  defaultValue: number | string;
  unit?: string;
}

export interface CodingQuest {
  id: string;
  order: number;
  title: string;
  topic: string;
  difficulty: 'Starter' | 'Core' | 'Boss';
  xpReward: number;
  duration: string;
  image?: string;
  accent: 'sky' | 'mint' | 'gold' | 'coral' | 'amber' | 'violet';
  kind: QuestKind;
  summary: string;
  goal: string;
  hint: string;
  codeTemplate: string[];
  params: QuestParameter[];
  evaluate: (values: Record<string, number | string>) => {
    passed: boolean;
    accuracy: number;
    outputLines: string[];
    feedback: string;
    visualScore: number;
  };
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizDeck {
  id: string;
  title: string;
  topic: string;
  difficulty: 'Starter' | 'Core' | 'Boss';
  xpReward: number;
  passPercent: number;
  accent: 'sky' | 'mint' | 'gold' | 'coral' | 'violet';
  description: string;
  questions: QuizQuestion[];
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  requirementText: string;
  xpBonus: number;
  accent: 'gold' | 'mint' | 'sky' | 'coral' | 'amber' | 'violet';
  symbol: 'star' | 'cpu' | 'bolt' | 'trophy' | 'brain' | 'flame' | 'shield' | 'crown' | 'rocket' | 'eye' | 'heart' | 'code';
  checkUnlocked: (stats: {
    xp: number;
    level: number;
    streak: number;
    completedLessons: string[];
    completedQuizzes: string[];
    bestQuizScore: number;
    friendsCount: number;
  }) => boolean;
}

export function computeLevelFromXp(xp: number): number {
  return Math.min(50, Math.max(1, Math.floor(xp / 250) + 1));
}

export function xpIntoCurrentLevel(xp: number): { current: number; needed: number; percent: number } {
  const current = xp % 250;
  const needed = 250;
  return { current, needed, percent: Math.min(100, Math.round((current / needed) * 100)) };
}

export function sanitizeDisplayName(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9 _-]/g, '').trim().slice(0, VALIDATION_RULES.displayNameMax);
  return cleaned.length >= VALIDATION_RULES.displayNameMin ? cleaned : 'Pixel Coder';
}

export function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function generateFriendCode(seedUid: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let hash = 0;
  for (let i = 0; i < seedUid.length; i++) {
    hash = (hash * 31 + seedUid.charCodeAt(i)) >>> 0;
  }
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[(hash + i * 7) % chars.length];
    hash = Math.floor(hash / 3) ^ (i * 19 + 13);
    hash = Math.abs(hash);
  }
  return code;
}
