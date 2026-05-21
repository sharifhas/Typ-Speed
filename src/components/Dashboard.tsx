/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, 
  Brain, 
  Award, 
  Calendar, 
  BarChart2, 
  ShieldAlert, 
  Zap, 
  Target,
  RefreshCw, 
  TrendingUp, 
  ChevronRight, 
  Play, 
  Loader2, 
  CheckCircle2, 
  User, 
  Flame, 
  Coins, 
  Star, 
  Lock, 
  Check, 
  HelpCircle,
  Clock,
  Briefcase
} from 'lucide-react';
import { UserProfile, TypingSession, AIInsight, UserSettings } from '../types';
import WpmChart from './WpmChart';
import { playSuccessSound, playAchievementSound, playLevelUpSound } from '../lib/engine';

interface DashboardProps {
  user: UserProfile;
  settings: UserSettings;
  sessions: TypingSession[];
  onGenerateCustomAIText: (text: string) => void;
  onUpdateUser: (updatedUser: UserProfile) => void;
}

interface Mission {
  id: string;
  category: 'daily' | 'weekly' | 'challenge';
  title: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  xpReward: number;
  coinReward: number;
  isUnlocked: boolean;
  completionRule: (stats: { sessions: TypingSession[], avgWpm: number, avgAccuracy: number, streak: number }) => boolean;
}

// Fixed Achievements array
const ALL_ACHIEVEMENTS = [
  { id: 'streak-3', title: 'Novice Runner', desc: 'Secure a 3-day typing streak', reward: '50 Coins', icon: '🔥', iconBg: 'bg-orange-500/10 border-orange-500/20 text-orange-400' },
  { id: 'wpm-60', title: 'Supersonic Engine', desc: 'Sustain WPM speeds over 60 word-counts', reward: 'Expert title', icon: '⚡', iconBg: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500' },
  { id: 'acc-98', title: 'Surgical Precision', desc: 'Complete high-speed drills with 98%+ accuracy', reward: '100 Coins', icon: '🎯', iconBg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' },
  { id: 'char-1000', title: 'Inscriptions Priest', desc: 'Enter 1,000 total correct keystrokes on lessons', reward: '150 Coins', icon: '✒️', iconBg: 'bg-sky-500/10 border-sky-500/20 text-sky-400' },
  { id: 'bangla-warrior', title: 'মাতৃভাষা গৌরব (Mother Language Pioneer)', desc: 'Complete 3 advanced Bangla tests', reward: 'Prestige star', icon: '🇧🇩', iconBg: 'bg-[#006a4e]/10 border-[#006a4e]/20 text-[#f42a41]' }
];

// Profile Avatars catalog
const PRESET_AVATARS = [
  { id: 'a1', label: 'Keystroke Blitz', emoji: '⚡', cost: 0 },
  { id: 'a2', label: 'Sanskrit Scribe', emoji: '🐯', cost: 100 },
  { id: 'a3', label: 'Cosmo Navigator', emoji: '👽', cost: 200 },
  { id: 'a4', label: 'Cyber Ninja', emoji: '🌸', cost: 250 },
  { id: 'a5', label: 'Vortex Overdrive', emoji: '🌀', cost: 350 },
  { id: 'a6', label: 'Keystroke Monastic', emoji: '🐱', cost: 500 }
];

// Titles mapping by XP thresholds
export const getTitleFromXp = (xp: number) => {
  if (xp < 100) return { title: 'Beginner', stars: 1, color: 'text-neutral-400 border-neutral-700 bg-neutral-900/60' };
  if (xp < 300) return { title: 'Skilled', stars: 1, color: 'text-neutral-200 border-neutral-800 bg-neutral-850' };
  if (xp < 600) return { title: 'Expert', stars: 2, color: 'text-[#4CAF82] border-[#4CAF82]/20 bg-[#4CAF82]/5' };
  if (xp < 1000) return { title: 'Elite', stars: 2, color: 'text-sky-400 border-sky-400/20 bg-sky-400/5 shadow-[0_0_8px_rgba(56,189,248,0.1)]' };
  if (xp < 1500) return { title: 'Pro', stars: 3, color: 'text-indigo-400 border-indigo-400/20 bg-indigo-400/5' };
  if (xp < 2200) return { title: 'Master', stars: 3, color: 'text-purple-400 border-purple-400/20 bg-purple-400/5 shadow-md' };
  if (xp < 3000) return { title: 'Grand Master', stars: 4, color: 'text-emerald-400 border-emerald-400/20 bg-emerald-400/5' };
  if (xp < 4200) return { title: 'Typing Lord', stars: 4, color: 'text-teal-400 border-teal-400/20 bg-teal-400/5' };
  if (xp < 5500) return { title: 'Typing Titan', stars: 5, color: 'text-red-400 border-red-500/20 bg-red-400/5 font-extrabold' };
  if (xp < 7500) return { title: 'Legendary', stars: 5, color: 'text-rose-400 border-rose-500/30 bg-rose-400/5 font-black uppercase' };
  if (xp < 10000) return { title: 'Mythic', stars: 5, color: 'text-fuchsia-400 border-fuchsia-500/30 bg-fuchsia-400/5 shadow-[0_0_12px_rgba(232,121,249,0.15)] font-black uppercase' };
  return { title: 'Immortal', stars: 5, color: 'text-amber-400 border-amber-500/35 bg-amber-400/5 shadow-[0_0_15px_rgba(251,191,36,0.25)] font-black uppercase tracking-wider' };
};

export default function Dashboard({ user, settings, sessions, onGenerateCustomAIText, onUpdateUser }: DashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<'telemetry' | 'prestige' | 'tasks'>('telemetry');
  
  // Profile editor states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editedUsername, setEditedUsername] = useState(user.username || '');
  const [editedCountry, setEditedCountry] = useState(user.countryCode || 'BD');
  const [editedBio, setEditedBio] = useState(user.bio || '');
  const [editedAvatar, setEditedAvatar] = useState(user.avatarId || 'a1');

  // AI advisor state
  const [analyzing, setAnalyzing] = useState(false);
  const [generatingPractice, setGeneratingPractice] = useState(false);
  const [aiInsight, setAiInsight] = useState<AIInsight | null>(() => {
    try {
      const saved = localStorage.getItem('typing_master_last_ai_insight');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Weekly Report States
  const [weeklyReport, setWeeklyReport] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('typing_master_weekly_report');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [compilingWeekly, setCompilingWeekly] = useState(false);

  // Calculate statistics metrics
  const totals = sessions.length;
  const avgWpm = totals > 0 ? Math.round(sessions.reduce((acc, s) => acc + s.wpm, 0) / totals) : 0;
  const avgAccuracy = totals > 0 ? Math.round(sessions.reduce((acc, s) => acc + s.accuracy, 0) * 10 / totals) / 10 : 100;
  const peakWpm = totals > 0 ? Math.max(...sessions.map(s => s.wpm)) : 0;
  const avgConsistency = totals > 0 ? Math.round(sessions.reduce((acc, s) => acc + (s.consistency || 85), 0) / totals) : 85;

  // Streak tracker
  const currentStreak = user.streakDays || 1;

  // Set up gamified missions dictionary mapping
  const activeMissions: Mission[] = [
    {
      id: 'm1',
      category: 'daily',
      title: 'Precision Architect',
      description: 'Achieve WPM lesson speeds of at least 15 WPM with 95%+ accuracy',
      target: 1,
      current: sessions.filter(s => s.wpm >= 15 && s.accuracy >= 95).length,
      unit: 'lesson',
      xpReward: 30,
      coinReward: 40,
      isUnlocked: true,
      completionRule: (st) => st.sessions.some(s => s.wpm >= 15 && s.accuracy >= 95)
    },
    {
      id: 'm2',
      category: 'daily',
      title: 'Bengali Symphony (বাংলা)',
      description: 'Practice 2 Bangla drills to refine phonetic character mapping grids',
      target: 2,
      current: sessions.filter(s => s.language === 'bangla').length,
      unit: 'drills',
      xpReward: 50,
      coinReward: 60,
      isUnlocked: true,
      completionRule: (st) => st.sessions.filter(s => s.language === 'bangla').length >= 2
    },
    {
      id: 'm3',
      category: 'weekly',
      title: 'Consistent Cadence',
      description: 'Sustain over 88% overall consistency rating metrics across 3 trials',
      target: 3,
      current: sessions.filter(s => (s.consistency || 85) >= 88).length,
      unit: 'sessions',
      xpReward: 100,
      coinReward: 150,
      isUnlocked: user.xp >= 150,
      completionRule: (st) => st.sessions.filter(s => (s.consistency || 85) >= 88).length >= 3
    },
    {
      id: 'm4',
      category: 'challenge',
      title: 'Flawless Scribe',
      description: 'Complete a strict difficulty lesson typing test with zero errors',
      target: 1,
      current: sessions.filter(s => s.difficulty === 'strict' && s.incorrectChars === 0).length,
      unit: 'perfect run',
      xpReward: 150,
      coinReward: 200,
      isUnlocked: user.xp >= 300,
      completionRule: (st) => st.sessions.some(s => s.difficulty === 'strict' && s.incorrectChars === 0)
    }
  ];

  // Claims and completions rewards mechanisms
  const handleClaimMissionReward = (mission: Mission) => {
    if (user.completedMissions.includes(mission.id)) return;

    // Trigger triumphant sound clicks
    playSuccessSound(settings.soundVolume);

    const updatedUser: UserProfile = {
      ...user,
      xp: user.xp + mission.xpReward,
      coins: (user.coins || 0) + mission.coinReward,
      completedMissions: [...(user.completedMissions || []), mission.id]
    };

    // Evaluate titles on the fly
    const rankSpecs = getTitleFromXp(updatedUser.xp);
    if (rankSpecs.title !== user.title) {
      updatedUser.title = rankSpecs.title;
      updatedUser.stars = rankSpecs.stars;
      // Triggers celebratory arpeggio chime!
      setTimeout(() => playLevelUpSound(settings.soundVolume), 100);
    }

    onUpdateUser(updatedUser);
  };

  // Avatar choosing mechanisms
  const handlePurchaseAvatar = (avatar: typeof PRESET_AVATARS[0]) => {
    // If already chosen or sufficient balance
    const userCoins = user.coins || 0;
    if (user.avatarId === avatar.id) return; // already equipped

    if (avatar.cost > 0 && userCoins < avatar.cost) {
      // insufficient funds
      return;
    }

    playAchievementSound(settings.soundVolume);

    const updatedUser: UserProfile = {
      ...user,
      coins: userCoins - avatar.cost,
      avatarId: avatar.id
    };

    onUpdateUser(updatedUser);
  };

  // Submit Profile changes
  const handleSubmitProfile = async () => {
    setIsEditingProfile(false);
    
    try {
      const response = await fetch('/api/auth/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: user.id,
          username: editedUsername,
          countryCode: editedCountry,
          avatarId: editedAvatar,
          bio: editedBio,
          xp: user.xp,
          stars: user.stars,
          title: user.title,
          coins: user.coins
        })
      });
      const data = await response.json();
      if (data && data.success) {
        onUpdateUser(data.user);
      } else {
        const updated: UserProfile = {
          ...user,
          username: editedUsername,
          countryCode: editedCountry,
          avatarId: editedAvatar,
          bio: editedBio
        };
        onUpdateUser(updated);
      }
    } catch {
      const updated: UserProfile = {
        ...user,
        username: editedUsername,
        countryCode: editedCountry,
        avatarId: editedAvatar,
        bio: editedBio
      };
      onUpdateUser(updated);
    }
  };

  // Extract error characters
  const errorCharAggregate: Record<string, number> = {};
  sessions.forEach((s) => {
    if (s.errorChars) {
      Object.keys(s.errorChars).forEach((letter) => {
        errorCharAggregate[letter] = (errorCharAggregate[letter] || 0) + s.errorChars[letter];
      });
    }
  });

  const sortedErrors = Object.keys(errorCharAggregate)
    .sort((a, b) => errorCharAggregate[b] - errorCharAggregate[a])
    .slice(0, 5)
    .map((char) => ({ char, count: errorCharAggregate[char] }));

  // Historical points for Recharts
  const historicalPoints = sessions
    .slice(-10)
    .map((s, idx) => ({
      time: idx + 1,
      wpm: s.wpm,
      rawWpm: s.rawWpm,
      errors: s.incorrectChars
    }));

  // Trigger AI advisor
  const handleTriggerAIDiagnostic = async () => {
    if (sessions.length === 0) return;
    setAnalyzing(true);
    
    try {
      const lastSession = sessions[sessions.length - 1];
      const stats = {
        wpm: avgWpm || lastSession.wpm,
        accuracy: avgAccuracy || lastSession.accuracy,
        consistency: lastSession.consistency || 85
      };

      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stats,
          errorByChar: lastSession.errorChars || errorCharAggregate,
          slowKeys: lastSession.slowKeys || {}
        })
      });

      const data = await response.json();
      
      if (data && !data.error) {
        const result: AIInsight = {
          id: Math.random().toString(),
          sessionId: lastSession.id,
          weakLetters: data.weakLetters || ['e', 'r'],
          weakPatterns: data.weakPatterns || ['er'],
          primaryIssue: data.primaryIssue || 'accuracy',
          insight: data.insight || 'Maintain steady rhythm intervals to buffer error peaks.',
          nextFocus: data.nextFocus || 'Re-execute home rows combos under focused pacing.',
          createdAt: new Date().toISOString()
        };
        setAiInsight(result);
        localStorage.setItem('typing_master_last_ai_insight', JSON.stringify(result));
      }
    } catch {
      // safe fallback
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateTargetPractice = async () => {
    if (!aiInsight) return;
    setGeneratingPractice(true);

    try {
      const response = await fetch('/api/gemini/generate-practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: settings.language,
          level: user.level,
          weakLetters: aiInsight.weakLetters,
          weakPatterns: aiInsight.weakPatterns
        })
      });

      const data = await response.json();
      if (data && data.text) {
        onGenerateCustomAIText(data.text);
      }
    } catch {
      // safe fallback
    } finally {
      setGeneratingPractice(false);
    }
  };

  const handleCompileWeeklyReport = async () => {
    setCompilingWeekly(true);
    try {
      const weakKeysStr = Object.keys(errorCharAggregate).slice(0, 3).join(', ') || 'f, j';
      const prevWeekVal = Math.max(10, avgWpm - 4);

      const response = await fetch('/api/gemini/weekly-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionCount: totals,
          avgWpm,
          prevWeekWpm: prevWeekVal,
          avgAccuracy,
          totalMinutes: Math.round(totals * 0.75),
          mostImproved: 'Space timing stability',
          weakKeys: weakKeysStr
        })
      });

      const data = await response.json();
      if (data && !data.error) {
        setWeeklyReport(data);
        localStorage.setItem('typing_master_weekly_report', JSON.stringify(data));
      }
    } catch (err) {
      console.error('Failed to compile report:', err);
    } finally {
      setCompilingWeekly(false);
    }
  };

  const getContributionGrid = () => {
    const days = 91; // 13 weeks
    const gridPoints = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dStr = d.toDateString();
      const count = sessions.filter(s => new Date(s.createdAt).toDateString() === dStr).length;
      gridPoints.push({ date: d, count });
    }
    return gridPoints;
  };

  const contributions = getContributionGrid();

  const activeAvatar = PRESET_AVATARS.find(a => a.id === user.avatarId) || PRESET_AVATARS[0];
  const userRankMeta = getTitleFromXp(user.xp);

  return (
    <div id="premium-dashboard-cabinet" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 animate-fade-in space-y-6 select-none">
      
      {/* A. PLATNIUM PROFILE HEADER */}
      <div className="rounded-2xl border border-neutral-900 bg-gradient-to-r from-neutral-950 via-neutral-950 to-[#121212] p-5 md:p-6 shadow-xl relative overflow-hidden">
        {/* Glow vector backdrops */}
        <div className="absolute top-0 right-0 -mr-12 -mt-12 h-36 w-36 bg-[#E2B714]/10 rounded-full blur-[80px]" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex-1">
            {isEditingProfile ? (
              <div className="bg-[#070707]/90 border border-neutral-900 rounded-xl p-4 space-y-4 text-left font-mono">
                <h4 className="text-[#E2B714] text-xs font-bold uppercase tracking-wider">Enhance Profile Settings</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Username editing block */}
                  <div className="space-y-1">
                    <label className="text-neutral-500 text-[10px] uppercase font-bold">Display Profile Name</label>
                    <input
                      type="text"
                      value={editedUsername}
                      onChange={(e) => setEditedUsername(e.target.value.replace(/\s+/g, ''))}
                      maxLength={15}
                      className="w-full bg-[#111] border border-neutral-800 text-white rounded p-2 text-xs outline-none focus:border-[#E2B714]"
                    />
                  </div>

                  {/* Country Flag selection */}
                  <div className="space-y-1">
                    <label className="text-neutral-500 text-[10px] uppercase font-bold">Nationality Flag</label>
                    <select
                      value={editedCountry}
                      onChange={(e) => setEditedCountry(e.target.value)}
                      className="w-full bg-[#111] border border-neutral-800 text-white rounded p-2 text-xs outline-none focus:border-[#E2B714]"
                    >
                      <option value="BD">🇧🇩 Bangladesh</option>
                      <option value="US">🇺🇸 United States</option>
                      <option value="CA">🇨🇦 Canada</option>
                      <option value="JP">🇯🇵 Japan</option>
                      <option value="DE">🇩🇪 Germany</option>
                      <option value="GB">🇬🇧 United Kingdom</option>
                      <option value="FR">🇫🇷 France</option>
                      <option value="IN">🇮🇳 India</option>
                      <option value="AU">🇦🇺 Australia</option>
                    </select>
                  </div>
                </div>

                {/* Avatar select row */}
                <div className="space-y-1">
                  <label className="text-neutral-500 text-[10px] uppercase font-bold block">Select Custom Active Avatar</label>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {PRESET_AVATARS.map((av) => (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setEditedAvatar(av.id)}
                        className={`h-8 w-8 rounded flex items-center justify-center text-md border transition ${
                          editedAvatar === av.id 
                            ? 'bg-[#E2B714]/15 border-[#E2B714] text-white scale-105' 
                            : 'bg-black border-neutral-800 hover:border-neutral-700'
                        }`}
                      >
                        {av.emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bio text block */}
                <div className="space-y-1">
                  <label className="text-neutral-500 text-[10px] uppercase font-bold">Personal Bio</label>
                  <input
                    type="text"
                    value={editedBio}
                    onChange={(e) => setEditedBio(e.target.value)}
                    maxLength={100}
                    placeholder="Describe your typing passion..."
                    className="w-full bg-[#111] border border-neutral-800 text-white rounded p-2 text-xs outline-none focus:border-[#E2B714]"
                  />
                </div>

                {/* Submit / Cancel operations */}
                <div className="flex space-x-2 pt-2">
                  <button
                    onClick={handleSubmitProfile}
                    className="bg-[#E2B714] text-black hover:bg-[#c9a111] font-bold text-[10px] uppercase tracking-wider px-4 py-1.5 rounded transition"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => setIsEditingProfile(false)}
                    className="border border-neutral-800 text-neutral-400 hover:text-white px-4 py-1.5 rounded text-[10px] uppercase transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                {/* Animated avatar shield */}
                <div className="h-16 w-16 md:h-20 md:w-20 rounded-2xl bg-gradient-to-br from-[#E2B714] to-[#7C5CFC] p-0.5 flex-shrink-0 shadow-lg relative">
                  <div className="h-full w-full bg-[#0F0F0F] rounded-[14px] flex items-center justify-center text-3xl filter drop-shadow">
                    {activeAvatar.emoji}
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-neutral-950 border border-neutral-800 text-[#E2B714] rounded-full px-1.5 py-0.2 text-[8px] font-black uppercase shadow-md flex items-center space-x-0.5">
                    <Star size={7} className="fill-current" />
                    <span>Lv.{Math.floor(user.xp / 400) + 1}</span>
                  </div>
                </div>

                {/* Title / Stars / name columns */}
                <div className="space-y-1.5 text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-sans text-xl font-bold tracking-tight text-white md:text-2xl">{user.username}</h2>
                    <span title={user.countryCode === 'BD' ? 'Bangladesh Region' : 'US Region'}>
                      {user.countryCode === 'BD' ? '🇧🇩' : user.countryCode === 'US' ? '🇺🇸' : 
                       user.countryCode === 'JP' ? '🇯🇵' : user.countryCode === 'CA' ? '🇨🇦' : 
                       user.countryCode === 'DE' ? '🇩🇪' : user.countryCode === 'GB' ? '🇬🇧' : 
                       user.countryCode === 'FR' ? '🇫🇷' : user.countryCode === 'IN' ? '🇮🇳' : '🌏'}
                    </span>
                    <span className={`border px-2 py-0.2 rounded-full text-[8.5px] uppercase tracking-wider font-extrabold shadow-sm ${userRankMeta.color}`}>
                      {userRankMeta.title}
                    </span>
                    <button
                      onClick={() => {
                        setEditedUsername(user.username);
                        setEditedCountry(user.countryCode || 'BD');
                        setEditedAvatar(user.avatarId || 'a1');
                        setEditedBio(user.bio || '');
                        setIsEditingProfile(true);
                      }}
                      className="text-[9px] text-[#E2B714] hover:underline bg-[#E2B714]/10 hover:bg-[#E2B714]/20 border border-[#E2B714]/20 rounded px-1.5 py-0.5 transition font-mono uppercase font-bold"
                    >
                      Edit Profile
                    </button>
                  </div>

                  {/* Stars display */}
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star 
                        key={idx} 
                        size={11} 
                        className={idx < userRankMeta.stars ? "text-amber-400 fill-amber-400" : "text-neutral-700"} 
                      />
                    ))}
                    <span className="text-[10px] text-neutral-500 font-mono ml-2">({user.xp} Total XP)</span>
                  </div>

                  {/* Bio segment */}
                  <p className="text-xs text-neutral-400 leading-normal max-w-xl">
                    {user.bio || "Crafting finger placements systematic rhythms. Multi-user custom room competition enabled."}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Coins balance and Streak indexes */}
          <div className="flex items-center space-x-4 shrink-0 bg-[#070707]/60 p-4 border border-neutral-900 rounded-xl">
            {/* Real coin economy */}
            <div className="text-center space-y-0.5 pr-4 border-r border-neutral-900">
              <div className="flex items-center justify-center space-x-1.5 text-amber-500">
                <Coins size={14} className="animate-spin" style={{ animationDuration: '6s' }} />
                <span className="font-mono font-bold text-base text-[#E2B714]">{user.coins || 0}</span>
              </div>
              <p className="text-[9px] text-neutral-500 uppercase tracking-widest">Coin Vault</p>
            </div>

            {/* Streak count */}
            <div className="text-center space-y-0.5 pl-1.5">
              <div className="flex items-center justify-center space-x-1 text-orange-500 font-extrabold text-base">
                <Flame size={14} className="fill-current" />
                <span className="font-mono">{currentStreak} Day</span>
              </div>
              <p className="text-[9px] text-neutral-500 uppercase tracking-widest">Practice Streak</p>
            </div>
          </div>
        </div>

        {/* Dynamic XP Progression Bar */}
        <div className="mt-6 pt-5 border-t border-neutral-900/40">
          <div className="flex justify-between items-center text-[10px] font-mono text-neutral-400 mb-1.5">
            <span>XP LEVEL RANGE PROGRESSION</span>
            <span className="text-[#E2B714] font-bold">
              {user.xp % 400} / 400 XP FOR CLASS ADVANCE
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-neutral-900 overflow-hidden border border-neutral-950">
            <div 
              className="h-full bg-gradient-to-r from-[#E2B714] to-[#7C5CFC] transition-all duration-500"
              style={{ width: `${Math.min(100, ((user.xp % 400) / 400) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* B. MULTI-TAB WORKSPACE PANEL SELECTORS */}
      <div className="flex border-b border-neutral-900 pb-0.5">
        <button
          onClick={() => setActiveSubTab('telemetry')}
          className={`font-sans text-xs font-semibold pb-3 px-5 transition-all relative ${
            activeSubTab === 'telemetry' ? 'text-[#E2B714]' : 'text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <div className="flex items-center space-x-1.5">
            <BarChart2 size={13} />
            <span>Telemetry & Analytics</span>
          </div>
          {activeSubTab === 'telemetry' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E2B714]" />
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('prestige')}
          className={`font-sans text-xs font-semibold pb-3 px-5 transition-all relative ${
            activeSubTab === 'prestige' ? 'text-[#E2B714]' : 'text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <div className="flex items-center space-x-1.5">
            <Award size={13} />
            <span>Prestige & Customization</span>
          </div>
          {activeSubTab === 'prestige' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E2B714]" />
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('tasks')}
          className={`font-sans text-xs font-semibold pb-3 px-5 relative transition-all ${
            activeSubTab === 'tasks' ? 'text-[#E2B714]' : 'text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <div className="flex items-center space-x-1.5">
            <Briefcase size={12} />
            <span>Mission Board</span>
            {activeMissions.some(m => m.completionRule({ sessions, avgWpm, avgAccuracy, streak: currentStreak }) && !user.completedMissions.includes(m.id)) && (
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-ping absolute right-2 top-0" />
            )}
          </div>
          {activeSubTab === 'tasks' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E2B714]" />
          )}
        </button>
      </div>

      {/* C. ACTIVE VIEW RENDERING */}

      {/* VIEW 1: TELEMETRY & ANALYTICS */}
      {activeSubTab === 'telemetry' && (
        <div id="telemetry-view-panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          
          {/* aggregate metrics row */}
          <div className="lg:col-span-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-neutral-900 bg-[#0F0F0F] p-4 flex items-center space-x-3.5 hover:border-neutral-800 transition">
              <div className="p-2 rounded-lg bg-[#E2B714]/10 text-[#E2B714]">
                <TrendingUp size={16} />
              </div>
              <div className="text-left">
                <p className="font-mono text-[9px] text-neutral-500 uppercase tracking-widest">Avg Velocity</p>
                <p className="font-sans text-base font-bold text-[#E2B714]">{avgWpm} <span className="text-[10px] text-neutral-500 font-normal">WPM</span></p>
              </div>
            </div>

            <div className="rounded-xl border border-neutral-900 bg-[#0F0F0F] p-4 flex items-center space-x-3.5 hover:border-neutral-800 transition">
              <div className="p-2 rounded-lg bg-orange-500/10 text-orange-400">
                <Target size={16} />
              </div>
              <div className="text-left">
                <p className="font-mono text-[9px] text-neutral-500 uppercase tracking-widest">Avg Precision</p>
                <p className="font-sans text-base font-bold text-white">{avgAccuracy}%</p>
              </div>
            </div>

            <div className="rounded-xl border border-neutral-900 bg-[#0F0F0F] p-4 flex items-center space-x-3.5 hover:border-neutral-800 transition">
              <div className="p-2 rounded-lg bg-[#7C5CFC]/10 text-[#7C5CFC]">
                <Zap size={16} />
              </div>
              <div className="text-left">
                <p className="font-mono text-[9px] text-neutral-500 uppercase tracking-widest">Record WPM</p>
                <p className="font-sans text-base font-bold text-white">{peakWpm} <span className="text-[10px] text-neutral-500 font-normal">WPM</span></p>
              </div>
            </div>

            <div className="rounded-xl border border-neutral-900 bg-[#0F0F0F] p-4 flex items-center space-x-3.5 hover:border-neutral-800 transition">
              <div className="p-2 rounded-lg bg-[#4CAF82]/10 text-[#4CAF82]">
                <Calendar size={16} />
              </div>
              <div className="text-left">
                <p className="font-mono text-[9px] text-neutral-500 uppercase tracking-widest">Total Practics</p>
                <p className="font-sans text-base font-bold text-white">{totals} runs</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            
            {/* Speed trends */}
            <div className="rounded-xl border border-neutral-900 bg-[#0C0C0C] p-5">
              <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-neutral-900">
                <BarChart2 size={15} className="text-[#E2B714]" />
                <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-white">Chronological Speed Delta (Last 10 Runs)</h3>
              </div>
              <WpmChart data={historicalPoints} />
            </div>

            {/* Session Registry list */}
            <div className="rounded-xl border border-neutral-900 bg-[#0C0C0C] p-5">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-900">
                <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-white">Typing History Registry</h3>
                <span className="font-mono bg-neutral-900 border border-neutral-800 text-neutral-400 text-[10px] px-2 py-0.5 rounded-full">{sessions.length} recorded</span>
              </div>

              {sessions.length === 0 ? (
                <p className="text-center py-6 text-xs text-[#555] font-mono">No telemetry files parsed. Launch a typing lesson.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="text-neutral-500 border-b border-neutral-900 pb-2">
                        <th className="py-2.5 font-medium lowercase">Timestamp</th>
                        <th className="py-2.5 font-medium lowercase">Vocabulary scope</th>
                        <th className="py-2.5 font-medium lowercase text-right">Net WPM</th>
                        <th className="py-2.5 font-medium lowercase text-right">Precision</th>
                        <th className="py-2.5 font-medium lowercase text-right">Consistency</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-900/30 text-white">
                      {sessions.slice(-6).reverse().map((s) => (
                        <tr key={s.id} className="hover:bg-neutral-900/20">
                          <td className="py-3 text-neutral-400">{new Date(s.createdAt).toLocaleDateString()}</td>
                          <td className="py-1">
                            <span className="bg-[#7C5CFC]/10 border border-[#7C5CFC]/15 text-[#7C5CFC]/90 text-[8.5px] uppercase font-black px-1.5 py-0.2 rounded inline-block">
                              {s.mode} · {s.language}
                            </span>
                          </td>
                          <td className="py-3 text-right text-[#E2B714] font-bold">{s.wpm}</td>
                          <td className="py-3 text-right text-gray-300">{s.accuracy}%</td>
                          <td className="py-3 text-right text-neutral-400">{s.consistency || 85}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>

          <div className="space-y-6">
            
            {/* AI Advisor Panel */}
            <div className="rounded-xl border border-neutral-900 bg-[#0C0C0C] p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-6 -mt-6 h-12 w-12 bg-[#7C5CFC]/10 rounded-full blur-xl pointer-events-none" />
              <div className="flex items-center space-x-2 border-b border-neutral-900 pb-3 mb-4">
                <Sparkles size={14} className="text-[#7C5CFC] animate-pulse" />
                <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-white">AI Coach Insights</h4>
              </div>

              {totals === 0 ? (
                <div className="text-center py-6">
                  <p className="text-xs text-neutral-500 leading-normal">
                    AI needs at least one metric file to compute finger placement weakness and keystroke consistency curves.
                  </p>
                </div>
              ) : !aiInsight ? (
                <div className="text-center py-4">
                  <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                    Analyze the velocity slopes, micro-delays between combinations, and spelling mistake trends.
                  </p>
                  <button
                    onClick={handleTriggerAIDiagnostic}
                    disabled={analyzing}
                    className="w-full flex items-center justify-center space-x-2 rounded-lg bg-[#7C5CFC] hover:bg-[#6345d3] text-white font-semibold py-2.5 text-xs transition disabled:opacity-40"
                  >
                    {analyzing ? <Loader2 size={13} className="animate-spin" /> : <span>Execute Diagnostic scan</span>}
                  </button>
                </div>
              ) : (
                <div className="space-y-4 text-xs">
                  <div className="flex items-center justify-between border-b border-neutral-900/60 pb-2.5">
                    <span className="text-neutral-400">Bottleneck:</span>
                    <span className="bg-[#CA4754]/10 border border-[#CA4754]/20 text-[#CA4754] text-[8px] font-black px-1.5 py-0.2 rounded uppercase">{aiInsight.primaryIssue}</span>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-neutral-400">Weak keys targeted:</span>
                    <div className="flex flex-wrap gap-1">
                      {aiInsight.weakLetters.map((l) => (
                        <span key={l} className="bg-neutral-950 border border-neutral-800 text-[#E2B714] font-bold py-0.2 px-1.5 rounded">{l.toUpperCase()}</span>
                      ))}
                    </div>
                  </div>

                  <div className="bg-black/40 border border-neutral-900 p-3 rounded-lg text-neutral-300 leading-relaxed italic">
                    "{aiInsight.insight}"
                  </div>

                  <button
                    onClick={handleGenerateTargetPractice}
                    disabled={generatingPractice}
                    className="w-full flex items-center justify-center space-x-2 rounded-lg bg-[#E2B714] hover:bg-[#c9a111] text-black font-semibold py-2.5 text-xs"
                  >
                    {generatingPractice ? <Loader2 size={12} className="animate-spin" /> : <span>Launch Aligned AI Drill</span>}
                  </button>
                </div>
              )}
            </div>

            {/* 1. Interactive QWERTY Heatmap */}
            <div className="rounded-xl border border-neutral-900 bg-[#0C0C0C] p-5">
              <div className="flex items-center space-x-2 border-b border-neutral-900 pb-3 mb-4">
                <ShieldAlert className="text-rose-500 animate-pulse" size={15} />
                <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-white">QWERTY Error Heatmap</h4>
              </div>
              <div className="space-y-1.5 py-1.5">
                {[
                  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
                  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
                  ['z', 'x', 'c', 'v', 'b', 'n', 'm']
                ].map((row, rIdx) => (
                  <div key={rIdx} className="flex justify-center gap-1">
                    {row.map((char) => {
                      const errCount = errorCharAggregate[char] || 0;
                      let capColor = "bg-neutral-900/60 text-neutral-400 border-neutral-850";
                      if (errCount > 0 && errCount < 3) {
                        capColor = "bg-blue-950/40 text-blue-300 border-blue-900/50 shadow-[0_0_8px_rgba(59,130,246,0.1)]";
                      } else if (errCount >= 3 && errCount < 8) {
                        capColor = "bg-amber-955/40 text-amber-300 border-amber-900/50 shadow-[0_0_8px_rgba(245,158,11,0.1)]";
                      } else if (errCount >= 8) {
                        capColor = "bg-rose-955/40 text-rose-300 border-rose-900/50 shadow-[0_0_12px_rgba(244,63,94,0.2)]";
                      }
                      return (
                        <div 
                          key={char} 
                          title={`${char.toUpperCase()}: ${errCount} lifetime errors`}
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded flex items-center justify-center text-xs font-mono font-bold uppercase border cursor-default transition-all duration-300 hover:scale-105 ${capColor}`}
                        >
                          {char}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center text-[9px] font-mono text-neutral-600 mt-3 pt-2.5 border-t border-neutral-950">
                <span>Touch coordinate accuracy</span>
                <div className="flex gap-1.5 items-center">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-neutral-900 rounded-full" /> Cold
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-blue-900 rounded-full" /> Mild
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-amber-900 rounded-full" /> Mid
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-rose-900 rounded-full" /> Hot
                  </span>
                </div>
              </div>
            </div>

            {/* 2. GitHub-Style Practice Grid */}
            <div className="rounded-xl border border-neutral-900 bg-[#0C0C0C] p-5">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-900">
                <div className="flex items-center space-x-2">
                  <Calendar className="text-emerald-500" size={15} />
                  <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-white">90-Day Contribution Heatmap</h4>
                </div>
                <span className="text-[10px] text-neutral-500 font-mono">{contributions.filter(c => c.count > 0).length} active days</span>
              </div>
              
              <div className="flex flex-wrap gap-[3px] justify-center max-w-full overflow-hidden py-1">
                {contributions.map((day, idx) => {
                  let cellBg = "bg-neutral-900 border-[#1c1c1c]/40";
                  if (day.count === 1) cellBg = "bg-[#004d26]/60 border-[#004d26]/40 shadow-sm";
                  else if (day.count === 2) cellBg = "bg-[#00803f]/60 border-[#00803f]/40";
                  else if (day.count >= 3) cellBg = "bg-[#00e371]/80 border-[#00e371]/40 shadow-[0_0_8px_rgba(16,185,129,0.2)]";

                  return (
                    <div 
                      key={idx}
                      title={`${day.date.toLocaleDateString()}: ${day.count} sessions completed`}
                      className={`w-[11px] h-[11px] rounded-[2px] border ${cellBg} transition`}
                    />
                  );
                })}
              </div>
              <p className="text-[9.5px] font-mono text-[#444] text-center mt-2.5">
                Each tile reports execution ticks over the preceding quarter fiscal.
              </p>
            </div>

            {/* 3. AI Weekly Progress Report Card */}
            <div className="rounded-xl border border-neutral-900 bg-[#0C0C0C] p-5">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-900">
                <div className="flex items-center space-x-2">
                  <Brain className="text-[#E2B714]" size={15} />
                  <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-white">AI Weekly Progress Report</h4>
                </div>
                {weeklyReport && (
                  <button 
                    onClick={handleCompileWeeklyReport}
                    className="text-[9px] text-[#E2B714] font-bold hover:underline"
                  >
                    Recalculate
                  </button>
                )}
              </div>

              {!weeklyReport ? (
                <div className="text-center py-4 space-y-3">
                  <p className="text-xs text-neutral-400 leading-normal">
                    Aggregate training runs over the preceding 7 days to compile a deep productivity report from your AI Coach.
                  </p>
                  <button
                    onClick={handleCompileWeeklyReport}
                    disabled={compilingWeekly}
                    className="w-full flex items-center justify-center space-x-2 rounded-lg bg-neutral-950 border border-neutral-850 hover:bg-[#111] text-white font-bold py-2.5 text-xs transition disabled:opacity-40"
                  >
                    {compilingWeekly ? (
                      <>
                        <Loader2 size={13} className="animate-spin text-[#E2B714]" />
                        <span>Generating report forecasts...</span>
                      </>
                    ) : (
                      <span>Request AI Weekly Report</span>
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-4 text-xs">
                  <div className="bg-neutral-950/80 border border-neutral-900/60 p-3 rounded-lg leading-relaxed relative">
                    <span className="text-[8px] bg-amber-500/15 text-[#E2B714] font-black border border-amber-500/20 px-1 py-0.2 rounded absolute -top-2 right-2.5 uppercase font-[#955] tracking-widest">Headline</span>
                    <p className="text-neutral-200 mt-1 font-sans italic font-medium">"{weeklyReport.headline}"</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-neutral-950/80 border border-neutral-900/60 p-2.5 rounded-lg text-center space-y-0.5">
                      <span className="text-[9.2px] text-neutral-500 font-bold uppercase tracking-wider block">WPM Delta</span>
                      <span className="text-emerald-400 font-mono font-bold text-xs">{weeklyReport.wpmChange}</span>
                    </div>

                    <div className="bg-neutral-950/80 border border-neutral-900/60 p-2.5 rounded-lg text-center space-y-0.5">
                      <span className="text-[9.2px] text-neutral-500 font-bold uppercase tracking-wider block">Forecast 30D</span>
                      <span className="text-indigo-400 font-mono font-bold text-xs">{weeklyReport.predictedWpm30d} WPM</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex justify-between items-start">
                      <span className="text-neutral-500">Weekly Achievement:</span>
                      <span className="text-neutral-300 text-right font-medium max-w-[130px]">{weeklyReport.topWin}</span>
                    </div>
                    <div className="flex justify-between items-start">
                      <span className="text-neutral-500">Struggling Spot:</span>
                      <span className="text-neutral-300 text-right font-medium max-w-[130px]">{weeklyReport.focusNext}</span>
                    </div>
                    <div className="flex justify-between items-start">
                      <span className="text-neutral-500">Practice Goal:</span>
                      <span className="text-[#E2B714] text-right font-bold max-w-[130px]">{weeklyReport.practiceGoal}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* VIEW 2: PRESTIGE & CUSTOMIZATION */}
      {activeSubTab === 'prestige' && (
        <div id="prestige-view-panel" className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
          
          {/* Avatar Equipment list */}
          <div className="md:col-span-2 rounded-xl border border-neutral-900 bg-[#0C0C0C] p-5 space-y-4">
            <div className="border-b border-neutral-900 pb-3">
              <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-white flex items-center space-x-2">
                <Coins size={14} className="text-amber-500" />
                <span>Prestige Avatar Locker</span>
              </h3>
              <p className="text-[10px] text-neutral-500 mt-1">Unlock custom typist identities using accumulated mission points.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {PRESET_AVATARS.map((avatar) => {
                const isSelected = user.avatarId === avatar.id || (!user.avatarId && avatar.id === 'a1');
                const canAfford = (user.coins || 0) >= avatar.cost;

                return (
                  <div 
                    key={avatar.id}
                    onClick={() => (isSelected ? null : handlePurchaseAvatar(avatar))}
                    className={`p-3.5 rounded-xl border flex flex-col items-center justify-between transition-all relative cursor-pointer ${
                      isSelected 
                        ? 'bg-[#E2B714]/5 border-[#E2B714] shadow-sm shadow-[#E2B714]/5' 
                        : 'bg-black/30 border-neutral-900 hover:border-neutral-800'
                    }`}
                  >
                    <span className="text-3xl filter drop-shadow my-2">{avatar.emoji}</span>
                    <div className="text-center space-y-1">
                      <p className="font-sans text-[11px] font-bold text-white">{avatar.label}</p>
                      {isSelected ? (
                        <span className="text-[9px] font-mono text-[#E2B714] font-black uppercase">EQUIPPED</span>
                      ) : avatar.cost === 0 ? (
                        <span className="text-[9px] text-[#4CAF82] font-mono font-bold">FREE</span>
                      ) : (
                        <div className="flex items-center justify-center space-x-1 font-mono text-[9px]">
                          <Coins size={9} className="text-amber-500" />
                          <span className={canAfford ? "text-neutral-400 font-bold" : "text-rose-400 font-medium"}>
                            {avatar.cost}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Unlocked badges / titles progression guide */}
          <div className="rounded-xl border border-neutral-900 bg-[#0C0C0C] p-5 space-y-5">
            <div className="border-b border-neutral-900 pb-3">
              <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-white">Honors Showcase</h4>
              <p className="text-[10px] text-neutral-500 mt-1">Special badges unlocked permanently upon reaching milestone XP brackets.</p>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto no-scrollbar scroll-smooth pr-1">
              {[
                { title: 'Immortal', xp: '10,000 XP', badge: '🏅', unlocked: user.xp >= 10000, color: 'text-amber-400 border-amber-500/20' },
                { title: 'Legendary', xp: '7,500 XP', badge: '📜', unlocked: user.xp >= 7500, color: 'text-rose-400 border-rose-500/20' },
                { title: 'Typing Titan', xp: '4,200 XP', badge: '🌟', unlocked: user.xp >= 4200, color: 'text-red-400 border-red-500/20' },
                { title: 'Grand Master', xp: '2,200 XP', badge: '🔮', unlocked: user.xp >= 2200, color: 'text-emerald-400 border-emerald-400/20' },
                { title: 'Master', xp: '1,500 XP', badge: '🛡️', unlocked: user.xp >= 1500, color: 'text-purple-400 border-purple-400/20' },
                { title: 'Expert', xp: '300 XP', badge: '🎯', unlocked: user.xp >= 300, color: 'text-[#4CAF82] border-[#4CAF82]/20' }
              ].map((b) => (
                <div 
                  key={b.title}
                  className={`flex items-center justify-between p-2.5 rounded-lg border text-xs font-mono transition-all ${
                    b.unlocked 
                      ? 'bg-neutral-900/60 border-neutral-900 opacity-100' 
                      : 'bg-black/40 border-neutral-950 opacity-40'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <span className="text-lg">{b.badge}</span>
                    <div>
                      <p className={`font-sans font-bold leading-none ${b.unlocked ? 'text-white' : 'text-neutral-500'}`}>{b.title}</p>
                      <p className="text-[9px] text-neutral-600 font-medium mt-1">Requires {b.xp}</p>
                    </div>
                  </div>
                  <div>
                    {b.unlocked ? (
                      <span className="text-[8px] bg-neutral-950 text-[#E2B714] font-black border border-neutral-800 px-1.5 py-0.2 rounded uppercase">UNLOCKED</span>
                    ) : (
                      <Lock size={11} className="text-neutral-700" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Unlocked Achievements banner */}
          <div className="md:col-span-3 rounded-xl border border-neutral-900 bg-[#0C0C0C] p-5">
            <div className="border-b border-neutral-900 pb-3 mb-4">
              <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-white">Your Achievements (Trophy Vault)</h4>
              <p className="text-[10px] text-neutral-500 mt-1">Track long-term target milestones across multiple typing categories.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {ALL_ACHIEVEMENTS.map((ach) => {
                const isCleared = (ach.id === 'streak-3' && currentStreak >= 3) ||
                                  (ach.id === 'wpm-60' && peakWpm >= 60) ||
                                  (ach.id === 'acc-98' && sessions.some(s => s.accuracy >= 98)) ||
                                  (ach.id === 'char-1000' && sessions.reduce((acc, s) => acc + s.correctChars, 0) >= 1000) ||
                                  (ach.id === 'bangla-warrior' && sessions.filter(s => s.language === 'bangla' && s.difficulty === 'strict').length >= 1);

                return (
                  <div 
                    key={ach.id}
                    className={`p-4 rounded-xl border flex items-start space-x-3.5 transition-all ${
                      isCleared 
                        ? 'bg-[#111111]/90 border-neutral-800' 
                        : 'bg-black/30 border-neutral-950 opacity-40'
                    }`}
                  >
                    <div className={`p-2.5 rounded-lg border text-lg flex-shrink-0 ${ach.iconBg}`}>
                      {ach.icon}
                    </div>
                    <div className="space-y-0.5 text-left">
                      <p className="font-sans font-bold text-xs text-white">{ach.title}</p>
                      <p className="text-[10px] text-neutral-400 font-sans leading-relaxed">{ach.desc}</p>
                      <div className="flex items-center space-x-1.5 pt-1.5 font-mono text-[9px] text-neutral-500">
                        <Coins size={9} className="text-amber-500" />
                        <span>Reward: {ach.reward}</span>
                        {isCleared && <span className="text-[#4CAF82] font-black border border-[#4CAF82]/10 bg-[#4CAF82]/5 px-1 py-0.2 rounded text-[8px] uppercase">EARNED</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* VIEW 3: MISSIONS TASK BOARD */}
      {activeSubTab === 'tasks' && (
        <div id="missions-view-panel" className="space-y-6 animate-fade-in text-left">
          <div className="rounded-xl border border-neutral-950 bg-gradient-to-r from-[#111] to-[#0A0A0A] p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-lg bg-[#E2B714]/10 text-[#E2B714]">
                <Briefcase size={18} />
              </div>
              <div>
                <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-white">Daily and Weekly Assignments</h4>
                <p className="text-[10px] text-neutral-500">Complete challenges below to immediately earn coins and boost progression XP.</p>
              </div>
            </div>

            <div className="flex items-center space-x-2 bg-neutral-950 px-3 py-1.5 border border-neutral-900 rounded-lg">
              <span className="text-[9px] text-neutral-500 font-mono uppercase tracking-widest">Active Coin Purse:</span>
              <div className="flex items-center space-x-1 text-[#E2B714] font-mono font-bold text-xs uppercase">
                <Coins size={12} />
                <span>{user.coins || 0}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeMissions.map((mission) => {
              const ruleSatisfied = mission.completionRule({ sessions, avgWpm, avgAccuracy, streak: currentStreak });
              const isClaimed = user.completedMissions?.includes(mission.id);

              return (
                <div 
                  key={mission.id}
                  className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                    isClaimed 
                      ? 'bg-neutral-950/40 border-neutral-950 opacity-55' 
                      : ruleSatisfied
                        ? 'bg-[#111] border-neutral-800 shadow-md ring-1 ring-[#E2B714]/10'
                        : 'bg-[#0D0D0D]/90 border-neutral-900'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <span className={`px-2 py-0.2 rounded-full font-mono text-[8px] uppercase tracking-wider font-extrabold border ${
                        mission.category === 'daily' 
                          ? 'bg-orange-500/5 text-orange-400 border-orange-500/10' 
                          : mission.category === 'weekly'
                            ? 'bg-indigo-500/5 text-indigo-400 border-indigo-500/10'
                            : 'bg-rose-500/5 text-rose-400 border-rose-500/10 shadow-[0_0_8px_rgba(244,63,94,0.1)]'
                      }`}>
                        {mission.category} mission
                      </span>

                      {/* Display Progress bar or Cleared checkbox state */}
                      <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase">
                        Progress: {Math.min(mission.target, mission.current)} / {mission.target}
                      </span>
                    </div>

                    <h5 className="font-sans font-bold text-xs text-white tracking-tight">{mission.title}</h5>
                    <p className="text-[11px] text-neutral-400 font-sans leading-relaxed">{mission.description}</p>
                  </div>

                  {/* Rewards Footer and execution controls */}
                  <div className="mt-4 pt-3.5 border-t border-neutral-900/60 flex items-center justify-between">
                    <div className="flex items-center space-x-2.5 font-mono text-[9px] text-neutral-500 uppercase">
                      <span>Rewards:</span>
                      <div className="flex items-center text-[#E2B714] font-bold">
                        <Coins size={10} className="mr-0.5" />
                        <span>+{mission.coinReward}</span>
                      </div>
                      <div className="flex items-center text-indigo-400 font-bold">
                        <Award size={10} className="mr-0.5" />
                        <span>+{mission.xpReward} XP</span>
                      </div>
                    </div>

                    <div>
                      {isClaimed ? (
                        <div className="flex items-center space-x-1.5 text-neutral-600 font-mono text-[9.5px] uppercase font-bold py-1 px-1.5 border border-dashed border-neutral-950 rounded bg-[#090909]">
                          <CheckCircle2 size={11} className="text-neutral-700" />
                          <span>CLAIMED</span>
                        </div>
                      ) : ruleSatisfied ? (
                        <button
                          onClick={() => handleClaimMissionReward(mission)}
                          className="font-sans font-bold text-[10px] bg-[#E2B714] hover:bg-[#c9a111] text-black px-3 py-1.5 rounded-lg transition-all shadow-md active:scale-95 flex items-center space-x-1"
                        >
                          <Zap size={9} className="fill-current" />
                          <span>CLAIM REWARD</span>
                        </button>
                      ) : !mission.isUnlocked ? (
                        <div className="flex items-center space-x-1 text-[9px] font-mono text-neutral-600">
                          <Lock size={10} />
                          <span>LOCKED</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-1 text-[9.5px] font-mono text-neutral-600">
                          <Clock size={10} />
                          <span>IN PROGRESS</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Muscle tip cards */}
          <div className="bg-[#050505] border border-neutral-900 p-4 rounded-xl text-neutral-500 font-sans text-xs leading-relaxed max-w-2xl">
            <span className="text-white font-bold block mb-1">Missions Resets Cycle</span>
            Daily goals automatically reset every 24 hours relative to your local browser clock stamps. Weekly assignments recycle on Mondays. Complete them regularly to fund top-tier user titles like "Legendary" or "Immortal".
          </div>
        </div>
      )}

    </div>
  );
}
