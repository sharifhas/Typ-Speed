/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CharState {
  char: string;
  status: 'pending' | 'correct' | 'incorrect' | 'extra';
}

export interface WordState {
  text: string; // The original full word
  chars: CharState[];
  status: 'pending' | 'active' | 'complete' | 'error';
}

export interface TypingStats {
  wpm: number;           // Net WPM
  rawWpm: number;        // Raw WPM
  accuracy: number;      // Accuracy percentage
  consistency: number;   // Consistency percentage
  correctChars: number;
  incorrectChars: number;
  extraChars: number;
  missedChars: number;
  time: number;          // Elapsed seconds
  errors: number;
  replayData?: ReplayData;
}

export interface WpmHistoryPoint {
  time: number; // Seconds elapsed
  wpm: number;
  rawWpm: number;
  errors: number;
  wordIndex?: number; // added for perfect ghost path interpolation
}

export interface ReplayKeystroke {
  key: string;
  timestamp: number; // ms since test started
  correct: boolean;
  wordIndex: number;
  charIndex: number;
}

export interface ReplayData {
  keystrokes: ReplayKeystroke[];
}

export interface GhostData {
  sessionId: string;
  wpmHistory: { time: number; wordIndex: number }[];
  finalWpm: number;
  finalAccuracy: number;
}

export interface TypingSession {
  id: string;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  correctChars: number;
  incorrectChars: number;
  duration: number;
  mode: 'time' | 'words' | 'custom' | 'ai';
  difficulty: 'normal' | 'strict' | 'master';
  language: 'english' | 'bangla';
  createdAt: string;
  wpmHistory: WpmHistoryPoint[];
  errorChars: Record<string, number>;
  slowKeys?: Record<string, number>; // key -> avg reaction time in ms
  replayData?: ReplayData; // keystroke telemetry logs saved for replay playback
}

export interface UserProfile {
  id: string;
  username: string;
  level: 'beginner' | 'basic' | 'medium' | 'advanced' | 'pro';
  xp: number;
  stars: number;         // 1 to 5 stars
  title: string;          // custom title e.g. "Typing Titan", "Legendary", "Immortal"
  coins: number;          // earned resource for gamified content
  bio?: string;
  avatarId?: string;       // pre-configured avatar identifier
  countryCode: string;    // e.g. "BD", "US", "CA", "JP"
  streakDays: number;
  completedMissions: string[]; // completed mission IDs
  unlockedThemes: string[];
  lastActiveDate?: string;
  createdAt: string;
  settings: UserSettings;
}

export interface UserSettings {
  language: 'english' | 'bangla';
  theme: 'dark' | 'light' | 'retro' | 'nord';
  soundVolume: number; // 0 to 1
  soundType: 'click' | 'beep' | 'off';
  cursorStyle: 'line' | 'block' | 'underline' | 'off';
  difficulty: 'normal' | 'strict' | 'master';
  liveStats: boolean;
}

export interface AIInsight {
  id: string;
  sessionId: string;
  weakLetters: string[];
  weakPatterns: string[];
  primaryIssue: 'speed' | 'accuracy' | 'consistency';
  insight: string;
  nextFocus: string;
  generatedText?: string;
  createdAt: string;
}

export interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  targetWpm: number;
  targetAccuracy: number;
  rewardXp: number;
}
