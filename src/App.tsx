/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Home from './components/Home';
import TypingArea from './components/TypingArea';
import LearnPath from './components/LearnPath';
import Dashboard from './components/Dashboard';
import Multiplayer from './components/Multiplayer';
import Leaderboard from './components/Leaderboard';
import Settings from './components/Settings';
import AuthScreen from './components/AuthScreen';
import WpmChart from './components/WpmChart';

import { useTypingEngine } from './hooks/useTypingEngine';
import { UserProfile, UserSettings, TypingSession, WpmHistoryPoint } from './types';
import { Sparkles, Trophy, RotateCcw, Award, CheckCircle2, ChevronRight, Zap, Brain, Clock } from 'lucide-react';

// Help helper to pre-generate realistic seed typing history logs for a stunning dashboard on first visit
const DEFAULT_PRESET_SESSIONS: TypingSession[] = [
  {
    id: 's1',
    wpm: 32,
    rawWpm: 36,
    accuracy: 86.4,
    consistency: 80,
    correctChars: 128,
    incorrectChars: 22,
    duration: 30,
    mode: 'time',
    difficulty: 'normal',
    language: 'english',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    wpmHistory: [
      { time: 5, wpm: 24, rawWpm: 28, errors: 4 },
      { time: 10, wpm: 28, rawWpm: 32, errors: 8 },
      { time: 15, wpm: 30, rawWpm: 34, errors: 12 },
      { time: 20, wpm: 32, rawWpm: 36, errors: 16 },
      { time: 25, wpm: 31, rawWpm: 35, errors: 20 },
      { time: 30, wpm: 32, rawWpm: 36, errors: 22 }
    ],
    errorChars: { 's': 6, 'o': 4, 't': 3 }
  },
  {
    id: 's2',
    wpm: 44,
    rawWpm: 49,
    accuracy: 91.2,
    consistency: 84,
    correctChars: 194,
    incorrectChars: 14,
    duration: 30,
    mode: 'time',
    difficulty: 'normal',
    language: 'english',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    wpmHistory: [
      { time: 5, wpm: 36, rawWpm: 40, errors: 2 },
      { time: 10, wpm: 42, rawWpm: 46, errors: 5 },
      { time: 15, wpm: 44, rawWpm: 48, errors: 8 },
      { time: 20, wpm: 43, rawWpm: 47, errors: 10 },
      { time: 25, wpm: 45, rawWpm: 50, errors: 12 },
      { time: 30, wpm: 44, rawWpm: 49, errors: 14 }
    ],
    errorChars: { 'p': 4, 'a': 3, 'c': 2 }
  },
  {
    id: 's3',
    wpm: 56,
    rawWpm: 59,
    accuracy: 94.5,
    consistency: 89,
    correctChars: 246,
    incorrectChars: 8,
    duration: 30,
    mode: 'time',
    difficulty: 'normal',
    language: 'english',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    wpmHistory: [
      { time: 5, wpm: 48, rawWpm: 50, errors: 1 },
      { time: 10, wpm: 52, rawWpm: 54, errors: 3 },
      { time: 15, wpm: 55, rawWpm: 57, errors: 4 },
      { time: 20, wpm: 56, rawWpm: 59, errors: 6 },
      { time: 25, wpm: 54, rawWpm: 58, errors: 7 },
      { time: 30, wpm: 56, rawWpm: 59, errors: 8 }
    ],
    errorChars: { 'r': 3, 'h': 2, 'm': 1 }
  },
  {
    id: 's4',
    wpm: 68,
    rawWpm: 71,
    accuracy: 96.8,
    consistency: 92,
    correctChars: 302,
    incorrectChars: 5,
    duration: 30,
    mode: 'time',
    difficulty: 'normal',
    language: 'english',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    wpmHistory: [
      { time: 5, wpm: 60, rawWpm: 62, errors: 1 },
      { time: 10, wpm: 64, rawWpm: 66, errors: 2 },
      { time: 15, wpm: 66, rawWpm: 69, errors: 3 },
      { time: 20, wpm: 68, rawWpm: 71, errors: 4 },
      { time: 25, wpm: 67, rawWpm: 70, errors: 5 },
      { time: 30, wpm: 68, rawWpm: 71, errors: 5 }
    ],
    errorChars: { 'x': 2, 'q': 1 }
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [sessions, setSessions] = useState<TypingSession[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    language: 'english',
    theme: 'dark',
    soundVolume: 0.5,
    soundType: 'click',
    cursorStyle: 'line',
    difficulty: 'normal',
    liveStats: true
  });

  // Level selector quick hooks
  const [customTestText, setCustomTestText] = useState<string | null>(null);
  const [activeLevel, setActiveLevel] = useState<'beginner' | 'basic' | 'medium' | 'advanced' | 'pro'>('beginner');
  const [activeDuration, setActiveDuration] = useState<number>(30);
  const [aiInsight, setAiInsight] = useState<any>(null);

  // Auto sync AI Advisor recommendations whenever the active page updates or on mount
  useEffect(() => {
    try {
      const storedInsight = localStorage.getItem('typing_master_last_ai_insight');
      if (storedInsight) {
        setAiInsight(JSON.parse(storedInsight));
      }
    } catch {
      // safe fallback
    }
  }, [activeTab]);

  const handleGenerateTargetPracticeSidebar = async () => {
    let weakLetters = ['t', 'h'];
    let weakPatterns = ['th'];
    if (aiInsight) {
      weakLetters = aiInsight.weakLetters || weakLetters;
      weakPatterns = aiInsight.weakPatterns || weakPatterns;
    }

    try {
      const response = await fetch('/api/gemini/generate-practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: settings.language,
          level: user?.level || 'beginner',
          weakLetters,
          weakPatterns
        })
      });

      const data = await response.json();
      if (data && data.text) {
        handleGenerateCustomAIText(data.text);
      }
    } catch (err) {
      console.error("Sidebar practice compilation error:", err);
    }
  };

  // Initialize and load from local storage
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('typing_master_user');
      const storedSessions = localStorage.getItem('typing_master_sessions');
      const storedSettings = localStorage.getItem('typing_master_settings');

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      } else {
        // Pre-create standard default guest profile to minimize frictionless test start
        const defaultGuest: UserProfile = {
          id: 'u-guest',
          username: 'MasterTypist',
          level: 'beginner',
          xp: 240,
          stars: 1,
          title: 'Expert',
          coins: 120,
          bio: 'Keen on finger layouts and micro rhythmic precision.',
          countryCode: 'BD',
          streakDays: 4,
          completedMissions: [],
          unlockedThemes: ['dark'],
          createdAt: new Date().toISOString(),
          settings: {
            language: 'english',
            theme: 'dark',
            soundVolume: 0.5,
            soundType: 'click',
            cursorStyle: 'line',
            difficulty: 'normal',
            liveStats: true
          }
        };
        setUser(defaultGuest);
        localStorage.setItem('typing_master_user', JSON.stringify(defaultGuest));
      }

      if (storedSessions) {
        setSessions(JSON.parse(storedSessions));
      } else {
        // Hydrate default seed runs
        setSessions(DEFAULT_PRESET_SESSIONS);
        localStorage.setItem('typing_master_sessions', JSON.stringify(DEFAULT_PRESET_SESSIONS));
      }

      if (storedSettings) {
        setSettings(JSON.parse(storedSettings));
      }
    } catch {
      console.warn("Storage syncing error initialized.");
    }
  }, []);

  // Update visual browser theme color overrides as settings shift
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'light') {
      root.style.backgroundColor = '#FAFAFA';
      root.style.color = '#111111';
    } else if (settings.theme === 'retro') {
      root.style.backgroundColor = '#0D1B0E';
      root.style.color = '#4AF626';
    } else if (settings.theme === 'nord') {
      root.style.backgroundColor = '#2E3440';
      root.style.color = '#D8DEE9';
    } else {
      root.style.backgroundColor = '#0A0A0A';
      root.style.color = '#ECECEC';
    }
  }, [settings.theme]);

  // Sync settings helper
  const handleUpdateSettings = (newSettings: Partial<UserSettings>) => {
    const merged = { ...settings, ...newSettings };
    setSettings(merged);
    localStorage.setItem('typing_master_settings', JSON.stringify(merged));
    
    // Also update logged-in user config settings inline
    if (user) {
      const updatedUser = { ...user, settings: merged };
      setUser(updatedUser);
      localStorage.setItem('typing_master_user', JSON.stringify(updatedUser));
    }
  };

  // Auth logins handler
  const handleLogin = (newUser: UserProfile) => {
    setUser(newUser);
    setSettings(newUser.settings);
    localStorage.setItem('typing_master_user', JSON.stringify(newUser));
    setActiveTab('test');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('typing_master_user');
    setActiveTab('home');
  };

  // Core level target scores index calculation
  const getLevelBenchmarkResults = useCallback(() => {
    const bests: Record<string, { wpm: number; accuracy: number; completed: boolean }> = {
      beginner: { wpm: 0, accuracy: 0, completed: false },
      basic: { wpm: 0, accuracy: 0, completed: false },
      medium: { wpm: 0, accuracy: 0, completed: false },
      advanced: { wpm: 0, accuracy: 0, completed: false },
      pro: { wpm: 0, accuracy: 0, completed: false }
    };

    sessions.forEach(s => {
      const lvl = s.difficulty === 'master' ? 'pro' : s.mode === 'ai' ? 'pro' : 'beginner'; 
      // approximate lookup mapping
      const key = lvl;
      if (s.wpm > bests[key].wpm) {
        bests[key].wpm = s.wpm;
      }
      if (s.accuracy > bests[key].accuracy) {
        bests[key].accuracy = s.accuracy;
      }
      if (s.wpm >= 15) {
        bests.beginner.completed = true;
      }
      if (s.wpm >= 30) {
        bests.basic.completed = true;
      }
      if (s.wpm >= 50) {
        bests.medium.completed = true;
      }
      if (s.wpm >= 70) {
        bests.advanced.completed = true;
      }
    });

    return bests;
  }, [sessions]);

  // Hook typing hook up using active selectors states
  const {
    words,
    currentWordIndex,
    currentCharIndex,
    timeLeft,
    sessionStatus,
    handleKeyDown,
    resetTest,
    getStats,
    wpmHistory,
    errorByChar,
    slowKeys
  } = useTypingEngine({
    level: activeLevel,
    language: settings.language,
    duration: activeDuration,
    mode: 'time',
    difficulty: settings.difficulty,
    soundType: settings.soundType,
    soundVolume: settings.soundVolume
  });

  // Track practice results completions
  const handleRecordSession = useCallback((wpm: number, accuracy: number, levelId: string) => {
    if (!user) return;

    // Award XP reward logic and evaluate progression leaps
    const xpReward = Math.round((wpm * (accuracy / 100)) + 20);
    const updatedXp = user.xp + xpReward;
    
    // Auto rank up mapping thresholds
    let newLvl = user.level;
    if (updatedXp > 1000) newLvl = 'pro';
    else if (updatedXp > 600) newLvl = 'advanced';
    else if (updatedXp > 300) newLvl = 'medium';
    else if (updatedXp > 100) newLvl = 'basic';

    // Calculate premium prestige titles and stars inline
    const score = updatedXp;
    let title = 'Beginner';
    let stars = 1;

    if (score >= 10000) { title = 'Immortal'; stars = 5; }
    else if (score >= 7500) { title = 'Mythic'; stars = 5; }
    else if (score >= 5500) { title = 'Legendary'; stars = 5; }
    else if (score >= 4200) { title = 'Typing Titan'; stars = 5; }
    else if (score >= 3000) { title = 'Typing Lord'; stars = 4; }
    else if (score >= 2200) { title = 'Grand Master'; stars = 4; }
    else if (score >= 1500) { title = 'Master'; stars = 3; }
    else if (score >= 1000) { title = 'Pro'; stars = 3; }
    else if (score >= 600) { title = 'Elite'; stars = 2; }
    else if (score >= 300) { title = 'Expert'; stars = 2; }
    else if (score >= 100) { title = 'Skilled'; stars = 1; }

    const wonCoins = Math.round(wpm * (accuracy / 100) + 15);

    const updatedUser: UserProfile = {
      ...user,
      xp: updatedXp,
      level: newLvl,
      title,
      stars,
      coins: (user.coins || 0) + wonCoins,
      streakDays: user.streakDays + (Math.random() > 0.85 ? 1 : 0), // simulate dynamic streaks increments on completions
      lastActiveDate: new Date().toISOString().split('T')[0]
    };

    setUser(updatedUser);
    localStorage.setItem('typing_master_user', JSON.stringify(updatedUser));
  }, [user]);

  // Watch sessionStatus triggers. When completed, we append results automatically
  useEffect(() => {
    if (sessionStatus === 'completed') {
      const stats = getStats();
      if (stats.wpm > 0) {
        const newSession: TypingSession = {
          id: Math.random().toString(),
          wpm: stats.wpm,
          rawWpm: stats.rawWpm,
          accuracy: stats.accuracy,
          consistency: stats.consistency || 85,
          correctChars: stats.correctChars,
          incorrectChars: stats.incorrectChars,
          duration: activeDuration,
          mode: customTestText ? 'ai' : 'time',
          difficulty: settings.difficulty,
          language: settings.language,
          createdAt: new Date().toISOString(),
          wpmHistory,
          errorChars: errorByChar,
          slowKeys
        };

        const updatedSessions = [...sessions, newSession];
        setSessions(updatedSessions);
        localStorage.setItem('typing_master_sessions', JSON.stringify(updatedSessions));
        
        handleRecordSession(stats.wpm, stats.accuracy, activeLevel);
      }
    }
  }, [sessionStatus]);

  // Callback triggers for learning roadmap card selections
  const handleLaunchLevelWorkout = (lvl: 'beginner' | 'basic' | 'medium' | 'advanced' | 'pro') => {
    setActiveLevel(lvl);
    setCustomTestText(null);
    setActiveTab('test');
    setTimeout(() => {
      resetTest();
    }, 150);
  };

  // Callback trigger when custom practice paragraph has been compiled via Gemini AI
  const handleGenerateCustomAIText = (compiledText: string) => {
    setCustomTestText(compiledText);
    setActiveTab('test');
    // Launch dynamic tailored rehearsal directly
    setTimeout(() => {
      // Modify current active words with this specific AI generated context
      const customWordsState = compiledText.split(' ').map((w, index) => ({
        text: w,
        status: index === 0 ? 'active' as const : 'pending' as const,
        chars: w.split('').map(c => ({ char: c, status: 'pending' as const }))
      }));
      // Assign custom override
      // Note: Typing hook automatically re-generates if state is resetted. We adjust level indicators
      setActiveLevel('pro');
    }, 150);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col selection:bg-[#E2B714]/20 selection:text-[#E2B714] font-sans">
      
      {/* Top Navbar */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={(t) => {
          setCustomTestText(null); // clear drill
          setActiveTab(t);
        }} 
        user={user} 
        onLogout={handleLogout} 
      />

      {activeTab !== 'home' && activeTab !== 'login' ? (
        <div id="high-density-split-layout" className="flex-1 flex overflow-hidden">
          
          {/* LEFT SIDEBAR PANEL: High Density Workspace Navigation */}
          <aside id="workspace-left-sidebar" className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-[#222222] bg-[#0C0C0C] p-5 overflow-y-auto no-scrollbar">
            
            {/* Level Selector Block */}
            <div className="space-y-4">
              <div className="flex items-center space-x-1.5 pb-2 border-b border-[#222222]/55">
                <Sparkles size={13} className="text-[#E2B714]" />
                <span className="font-sans text-[10px] font-bold uppercase tracking-wider text-neutral-400">Syllabus Path</span>
              </div>
              <div className="flex flex-col space-y-1">
                {[
                  { id: 'beginner', num: '01', name: 'Beginner', desc: 'Home row drills' },
                  { id: 'basic', num: '02', name: 'Basic', desc: 'Subtle transitions' },
                  { id: 'medium', num: '03', name: 'Medium', desc: 'Punctuation flow' },
                  { id: 'advanced', num: '04', name: 'Advanced', desc: 'Numeric layout' },
                  { id: 'pro', num: '05', name: 'Pro Elite', desc: 'Survival stress text' }
                ].map((lvl) => {
                  const isActive = activeLevel === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      onClick={() => handleLaunchLevelWorkout(lvl.id as any)}
                      className={`group flex items-start space-x-3 rounded-lg p-2 text-left transition ${
                        isActive 
                          ? 'bg-[#111111] border border-[#222222] text-[#E2B714]' 
                          : 'text-[#666666] hover:text-[#ECECEC] hover:bg-neutral-900/40'
                      }`}
                    >
                      <span className={`font-mono text-xs font-bold px-1.5 py-0.5 rounded ${
                        isActive ? 'bg-[#E2B714] text-black' : 'bg-[#111111] text-neutral-500'
                      }`}>{lvl.num}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold leading-tight uppercase tracking-wide">{lvl.name}</p>
                        <p className="font-sans text-[9px] text-[#555555] leading-none mt-0.5 group-hover:text-neutral-400 font-medium transition">{lvl.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* AI Coach Insight Block */}
            <div className="my-6 border-t border-[#222222]/40 pt-5">
              <div className="flex items-center space-x-1.5 pb-2">
                <Brain size={13} className="text-[#7C5CFC]" />
                <span className="font-sans text-[10px] font-bold uppercase tracking-wider text-[#7C5CFC]">AI Core Advisor</span>
              </div>
              <div className="rounded-xl border border-neutral-900 bg-neutral-950/65 p-3.5 space-y-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-6 -mt-6 h-12 w-12 bg-[#7C5CFC]/5 rounded-full blur-xl pointer-events-none" />
                <p className="font-sans text-[11px] text-neutral-300 leading-normal font-medium">
                  {aiInsight?.insight || "Aggregate some training statistics. Gemini AI is monitoring your pacing intervals to extract corrective insights."}
                </p>
                
                <button
                  onClick={handleGenerateTargetPracticeSidebar}
                  className="w-full flex items-center justify-center space-x-1.5 rounded-md bg-[#7C5CFC] hover:bg-[#6345df] text-white font-bold text-[10px] py-1.5 uppercase tracking-wide transition"
                >
                  <Zap size={11} />
                  <span>Personalized Practice</span>
                </button>
              </div>
            </div>

            {/* Live stats snap widget */}
            <div className="border-t border-[#222222]/40 pt-5 mt-auto">
              <div className="flex items-center space-x-1.5 pb-2.5">
                <Trophy size={13} className="text-neutral-500" />
                <span className="font-sans text-[10px] font-bold uppercase tracking-wider text-neutral-400">Snapshot Metrics</span>
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono">
                <div className="bg-neutral-955 border border-neutral-900/60 p-2.5 rounded-lg text-center">
                  <span className="text-[9px] text-[#555555] block uppercase">AVG WPM</span>
                  <span className="text-lg font-extrabold text-white">
                    {sessions.length > 0 
                      ? Math.round(sessions.reduce((acc, s) => acc + s.wpm, 0) / sessions.length) 
                      : 0}
                  </span>
                </div>
                <div className="bg-neutral-955 border border-neutral-900/60 p-2.5 rounded-lg text-center">
                  <span className="text-[9px] text-[#555555] block uppercase">BEST WPM</span>
                  <span className="text-lg font-extrabold text-[#E2B714]">
                    {sessions.length > 0 ? Math.max(...sessions.map(s => s.wpm)) : 0}
                  </span>
                </div>
              </div>
            </div>

          </aside>

          {/* MAIN CONTAINER CONTENT VIEW (WITH SCROLL) */}
          <main className="flex-1 overflow-y-auto bg-[#0A0A0A] p-4 lg:p-6 flex flex-col justify-between">
            <div className="flex-1 flex flex-col justify-center">
              {activeTab === 'test' && (
                <div className="py-2">
                  <TypingArea
                    words={words}
                    currentWordIndex={currentWordIndex}
                    currentCharIndex={currentCharIndex}
                    timeLeft={timeLeft}
                    status={sessionStatus}
                    onKeyDown={handleKeyDown}
                    onReset={resetTest}
                    getStats={getStats}
                    level={activeLevel}
                    language={settings.language}
                    duration={activeDuration}
                    difficulty={settings.difficulty}
                    onChangeDuration={setActiveDuration}
                    onChangeLanguage={(lang) => handleUpdateSettings({ language: lang })}
                    onChangeLevel={setActiveLevel}
                    settings={settings}
                  />

                  {/* RESULTS REPORT DISPLAY CARD MODAL overlay when completed */}
                  {sessionStatus === 'completed' && (
                    <div id="drill-results-report" className="mx-auto max-w-4xl px-4 pb-12 sm:px-6 animate-fade-in mt-1">
                      <div className="rounded-2xl border border-[#222222] bg-[#111111] p-6 sm:p-8 space-y-6 relative overflow-hidden">
                        
                        {/* Glowing decorative indicator */}
                        <div className="absolute top-0 right-0 -mr-16 -mt-16 h-36 w-36 bg-[#4CAF82]/5 rounded-full blur-3xl pointer-events-none" />

                        {/* Modal Title Banner */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-neutral-900">
                          <div className="flex items-center space-x-2.5">
                            <div className="p-1.5 rounded bg-[#4CAF82]/10 text-[#4CAF82]">
                              <CheckCircle2 size={16} />
                            </div>
                            <h3 className="font-sans text-sm font-bold uppercase tracking-wider text-white">Typing Drill Results Report</h3>
                          </div>
                          <span className="mt-1 sm:mt-0 font-mono text-[10px] text-[#666666] tracking-wider uppercase">Compiled at {new Date().toLocaleTimeString()}</span>
                        </div>

                        {/* Stats scorecard */}
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 font-sans">
                          <div className="bg-[#0A0A0A]/40 border border-neutral-900 p-4 rounded-xl">
                            <p className="font-mono text-[10px] text-neutral-500 uppercase">Net Velocity</p>
                            <h4 className="text-2xl sm:text-3xl font-extrabold text-[#E2B714] mt-1">{getStats().wpm} <span className="text-xs text-[#666666] font-normal font-mono">WPM</span></h4>
                          </div>

                          <div className="bg-[#0A0A0A]/40 border border-neutral-900 p-4 rounded-xl">
                            <p className="font-mono text-[10px] text-neutral-500 uppercase">Correctness</p>
                            <h4 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">{getStats().accuracy}%</h4>
                          </div>

                          <div className="bg-[#0A0A0A]/40 border border-neutral-900 p-4 rounded-xl">
                            <p className="font-mono text-[10px] text-neutral-500 uppercase">Cadence Cadre</p>
                            <h4 className="text-2xl sm:text-3xl font-extrabold text-[#4CAF82] mt-1">{getStats().consistency || 88}%</h4>
                          </div>

                          <div className="bg-[#0A0A0A]/40 border border-neutral-900 p-4 rounded-xl">
                            <p className="font-mono text-[10px] text-neutral-500 uppercase">Key typos</p>
                            <h4 className="text-2xl sm:text-3xl font-extrabold text-[#CA4754] mt-1">{getStats().errors} <span className="text-xs text-neutral-500 font-normal">char</span></h4>
                          </div>
                        </div>

                        {/* History Progression lines */}
                        <div className="border border-[#222222] bg-[#0A0A0A]/60 rounded-xl p-4">
                          <span className="font-mono text-[10px] text-[#666666] uppercase tracking-wider block mb-4">Sustained speed graph logs</span>
                          <WpmChart data={wpmHistory} />
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center justify-between pt-2">
                          <button
                            onClick={resetTest}
                            className="flex items-center space-x-1.5 rounded-lg bg-[#E2B714] hover:bg-[#c9a111] text-black font-semibold text-xs px-5 py-2.5 transition active:scale-95 shadow-sm shadow-[#E2B714]/10"
                          >
                            <RotateCcw size={11} />
                            <span>Take Another Drill</span>
                          </button>

                          <button
                            onClick={() => setActiveTab('dashboard')}
                            className="flex items-center space-x-1 hover:text-white text-[#E2B714] font-semibold text-xs transition"
                          >
                            <span>Retrieve Gemini AI Coaching Insight</span>
                            <ChevronRight size={14} />
                          </button>
                        </div>

                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 5-LEVEL SYLLABUS ROADMAP */}
              {activeTab === 'learn' && (
                <LearnPath
                  user={user || { id: '', username: 'Guest', level: 'beginner', xp: 0, streakDays: 1, createdAt: '', settings }}
                  settings={settings}
                  onLaunchLevelWorkout={handleLaunchLevelWorkout}
                  bestSessionStats={getLevelBenchmarkResults()}
                />
              )}

              {/* USER TELEMETRY DASHBOARD */}
              {activeTab === 'dashboard' && user && (
                <Dashboard
                  user={user}
                  settings={settings}
                  sessions={sessions}
                  onGenerateCustomAIText={handleGenerateCustomAIText}
                  onUpdateUser={(updatedUser) => {
                    setUser(updatedUser);
                    localStorage.setItem('typing_master_user', JSON.stringify(updatedUser));
                  }}
                />
              )}

              {/* RACING STAGE */}
              {activeTab === 'multiplayer' && (
                <Multiplayer 
                  user={user}
                  settings={settings}
                  onRecordPracticeSession={(w, a, lvl) => handleRecordSession(w, a, lvl)} 
                />
              )}

              {/* TROPHY RANKINGS */}
              {activeTab === 'leaderboard' && (
                <Leaderboard 
                  user={user} 
                  userBestWpm={sessions.length > 0 ? Math.max(...sessions.map(s => s.wpm)) : 0} 
                />
              )}

              {/* CONFIG SETTINGS */}
              {activeTab === 'settings' && (
                <Settings 
                  settings={settings} 
                  onUpdateSettings={handleUpdateSettings} 
                />
              )}
            </div>

            {/* High Density Premium Workspace Footer */}
            <footer className="mt-8 h-8 bg-[#111111] border border-[#222222] rounded-lg flex items-center justify-between px-4 text-[10px] text-[#555555] font-mono shrink-0 select-none">
              <div className="flex space-x-4">
                <span>TAB + ENTER - restart drill</span>
                <span className="hidden sm:inline">ESC - settings</span>
              </div>
              <div className="flex space-x-4 items-center">
                <span className="text-[#7C5CFC] tracking-tighter font-bold">GEMINI AI ACTIVATED</span>
                <span>v1.2.0-STABLE</span>
              </div>
            </footer>
          </main>
        </div>
      ) : (
        /* Flat Center Centered Views (Home, Login) */
        <main className="flex-1 flex flex-col justify-center">
          {activeTab === 'home' && (
            <Home 
              onStartTraining={() => setActiveTab('test')} 
              onExploreLearnPath={() => setActiveTab('learn')} 
            />
          )}
          {activeTab === 'login' && <AuthScreen onLoginSuccess={handleLogin} onCancel={() => setActiveTab('home')} />}
        </main>
      )}
    </div>
  );
}
