/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Trophy, 
  Search, 
  Zap, 
  MapPin, 
  Users, 
  Calendar, 
  Flame, 
  Award, 
  Crown, 
  TrendingUp, 
  Sparkles,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { UserProfile } from '../types';

interface LeaderboardProps {
  user: UserProfile | null;
  userBestWpm: number;
}

interface Competitor {
  rank: number;
  name: string;
  title: string;
  stars: number;
  wpm: number;
  accuracy: number;
  consistency: number;
  xp: number;
  streak: number;
  country: string;
  flag: string;
  avatar: string;
}

// Extensive competitive roster mapping to recreate a live elite community
const GLOBAL_ROSTER: Competitor[] = [
  { rank: 1, name: 'KeystrokeGod', title: 'Immortal', stars: 5, wpm: 142, accuracy: 99.6, consistency: 96, xp: 14500, streak: 42, country: 'BD', flag: '🇧🇩', avatar: '⚡' },
  { rank: 2, name: 'AeroFinger', title: 'Legendary', stars: 5, wpm: 121, accuracy: 98.9, consistency: 93, xp: 10420, streak: 28, country: 'US', flag: '🇺🇸', avatar: '🦅' },
  { rank: 3, name: 'BengaliSpeedster', title: 'Typing Titan', stars: 4, wpm: 114, accuracy: 98.4, consistency: 91, xp: 9530, streak: 19, country: 'BD', flag: '🇧🇩', avatar: '🐯' },
  { rank: 4, name: 'CyberClack', title: 'Mythic', stars: 4, wpm: 106, accuracy: 97.8, consistency: 89, xp: 8210, streak: 31, country: 'JP', flag: '🇯🇵', avatar: '🌸' },
  { rank: 5, name: 'NordShift', title: 'Grand Master', stars: 4, wpm: 98, accuracy: 96.5, consistency: 88, xp: 7120, streak: 15, country: 'DE', flag: '🇩🇪', avatar: '❄️' },
  { rank: 6, name: 'LaserKeystroke', title: 'Typing Lord', stars: 3, wpm: 88, accuracy: 95.8, consistency: 86, xp: 5850, streak: 8, country: 'GB', flag: '🇬🇧', avatar: '🎯' },
  { rank: 7, name: 'SovereignPro', title: 'Pro', stars: 3, wpm: 76, accuracy: 94.2, consistency: 85, xp: 4200, streak: 12, country: 'FR', flag: '🇫🇷', avatar: '🌟' }
];

const WEEKLY_ROSTER: Competitor[] = [
  { rank: 1, name: 'KeystrokeGod', title: 'Immortal', stars: 5, wpm: 139, accuracy: 99.4, consistency: 95, xp: 3200, streak: 42, country: 'BD', flag: '🇧🇩', avatar: '⚡' },
  { rank: 2, name: 'BengaliSpeedster', title: 'Typing Titan', stars: 4, wpm: 112, accuracy: 98.1, consistency: 90, xp: 2850, streak: 19, country: 'BD', flag: '🇧🇩', avatar: '🐯' },
  { rank: 3, name: 'CyberClack', title: 'Mythic', stars: 4, wpm: 105, accuracy: 97.6, consistency: 89, xp: 2410, streak: 31, country: 'JP', flag: '🇯🇵', avatar: '🌸' },
  { rank: 4, name: 'MatrixClaw', title: 'Expert', stars: 2, wpm: 84, accuracy: 94.0, consistency: 84, xp: 1950, streak: 6, country: 'CA', flag: '🇨🇦', avatar: '🍁' }
];

const FRIENDS_ROSTER: Competitor[] = [
  { rank: 1, name: 'BengaliSpeedster', title: 'Typing Titan', stars: 4, wpm: 114, accuracy: 98.4, consistency: 91, xp: 9530, streak: 19, country: 'BD', flag: '🇧🇩', avatar: '🐯' },
  { rank: 2, name: 'Co-Pilot_01', title: 'Expert', stars: 2, wpm: 64, accuracy: 93.5, consistency: 82, xp: 2100, streak: 5, country: 'US', flag: '🇺🇸', avatar: '👽' }
];

export default function Leaderboard({ user, userBestWpm }: LeaderboardProps) {
  // Tabs: global vs country vs friends
  const [boardType, setBoardType] = useState<'global' | 'bangladesh' | 'friends'>('global');
  // Filters: overall/alltime vs weekly/monthly
  const [timePeriod, setTimePeriod] = useState<'alltime' | 'weekly'>('alltime');
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Live Server Leaders state
  const [serverLeaders, setServerLeaders] = useState<Competitor[]>([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    let active = true;
    const fetchServerLeaders = async () => {
      try {
        const response = await fetch('/api/leaderboard');
        const data = await response.json();
        if (data && data.success && data.leaderboard && active) {
          setServerLeaders(data.leaderboard);
        }
      } catch {
        // dynamic fallback
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchServerLeaders();
    return () => { active = false; };
  }, [user]);
  
  // Get active raw list before injecting logged-in user
  const getRawRoster = (): Competitor[] => {
    // Merge real server leaders with static presets to make a highly active, realistic scoreboard
    let mergedList = [...serverLeaders];
    
    const fallbackBase = timePeriod === 'alltime' ? GLOBAL_ROSTER : WEEKLY_ROSTER;
    fallbackBase.forEach((fb) => {
      if (!mergedList.some(item => item.name.toLowerCase() === fb.name.toLowerCase())) {
        mergedList.push(fb);
      }
    });

    // Sort descending by xp
    mergedList.sort((a, b) => b.xp - a.xp);
    mergedList.forEach((competitor, idx) => {
      competitor.rank = idx + 1;
    });

    if (boardType === 'bangladesh') {
      return mergedList.filter(c => c.country === 'BD');
    }
    
    if (boardType === 'friends') {
      // Return Bangladesh and local competitors for realistic companion comparison
      return mergedList.filter(c => c.country === 'BD' || c.name.toLowerCase().includes('you'));
    }

    return mergedList;
  };

  const rawList = getRawRoster();

  // Inject current user live inside competitive index
  const formattedLeaders: Competitor[] = [...rawList];
  
  const currentUserWpm = userBestWpm || (user ? 35 : 0); // fallback or guest seed

  if (user && currentUserWpm > 0) {
    const isAlreadyPresent = formattedLeaders.some(c => c.name.toLowerCase() === user.username.toLowerCase());
    if (!isAlreadyPresent) {
      let emojiDisplay = '🐱';
      if (user.avatarId === 'a1' || user.avatarId === '⚡') emojiDisplay = '⚡';
      else if (user.avatarId === 'a2' || user.avatarId === '🐯') emojiDisplay = '🐯';
      else if (user.avatarId === 'a3' || user.avatarId === '👽') emojiDisplay = '👽';
      else if (user.avatarId === 'a4' || user.avatarId === '🌸') emojiDisplay = '🌸';
      else if (user.avatarId === 'a5' || user.avatarId === '🌀') emojiDisplay = '🌀';
      else if (user.avatarId === 'a6' || user.avatarId === '🐱') emojiDisplay = '🐱';

      formattedLeaders.push({
        rank: 99,
        name: `${user.username} (YOU)`,
        title: user.title || 'Skilled',
        stars: user.stars || 1,
        wpm: currentUserWpm,
        accuracy: user.xp > 500 ? 98.2 : 95.8,
        consistency: 89,
        xp: user.xp,
        streak: user.streakDays || 1,
        country: user.countryCode || 'BD',
        flag: user.countryCode === 'BD' ? '🇧🇩' : '🇺🇸',
        avatar: emojiDisplay
      });
    }

    // Re-Sort & rank cleanly
    formattedLeaders.sort((a, b) => b.xp - a.xp);
    formattedLeaders.forEach((competitor, idx) => {
      competitor.rank = idx + 1;
    });
  }

  // Filter leaderboard via search
  const filteredLeaders = formattedLeaders.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Elite podium calculations
  const podiumWinners = filteredLeaders.slice(0, 3);
  const tableEntries = filteredLeaders.slice(3);

  // Badge Color Mapper helper
  const getTitleBadgeStyle = (title: string) => {
    const lowercase = title.toLowerCase();
    if (lowercase.includes('immortal')) return 'bg-amber-400/10 text-amber-500 border-amber-500/20 shadow-[0_0_8px_rgba(245,158,11,0.2)] font-black';
    if (lowercase.includes('legendary')) return 'bg-rose-500/10 text-rose-400 border-rose-500/20 font-bold';
    if (lowercase.includes('titan')) return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    if (lowercase.includes('mythic')) return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    if (lowercase.includes('grand master')) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-semibold';
    if (lowercase.includes('lord')) return 'bg-teal-500/10 text-teal-400 border-teal-500/20';
    return 'bg-neutral-800 text-neutral-300 border-neutral-700';
  };

  return (
    <div id="premium-leaderboard-arena" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 animate-fade-in space-y-8 select-none">
      
      {/* 1. Header Hero section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-neutral-900 pb-6 gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Trophy className="text-[#E2B714] animate-pulse" size={24} />
            <h2 className="font-sans text-2xl font-bold tracking-tight text-white sm:text-3xl">Clash of Fingers</h2>
          </div>
          <p className="mt-1.5 text-xs text-[#a0a0a0] leading-relaxed max-w-xl">
            Live international rankings. Increase accuracy consistency and speed indexes to unlock prestige titles and secure legendary stars on the golden podium.
          </p>
        </div>

        {/* Live counter status tip */}
        <div className="flex items-center space-x-3 bg-[#111] border border-neutral-900 rounded-lg p-3">
          <TrendingUp className="text-emerald-400" size={16} />
          <div className="font-mono text-[10px]">
            <p className="text-white font-bold uppercase">Rank recalculations</p>
            <p className="text-[#a0a0a0]">Triggered instantly upon test completion</p>
          </div>
        </div>
      </div>

      {/* 2. Control Pill Columns: Scope selectors */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-neutral-950 p-2.5 rounded-xl border border-neutral-900">
        
        {/* Subdivision filters */}
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setBoardType('global')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              boardType === 'global' ? 'bg-[#E2B714] text-black shadow-md' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Users size={12} />
            <span>Global Board</span>
          </button>
          
          <button
            onClick={() => setBoardType('bangladesh')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              boardType === 'bangladesh' ? 'bg-[#E2B714] text-black shadow-md' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <MapPin size={12} />
            <span>Bangladesh (দেশ)</span>
          </button>

          <button
            onClick={() => setBoardType('friends')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              boardType === 'friends' ? 'bg-[#E2B714] text-black shadow-md' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Sparkles size={11} />
            <span>Friends</span>
          </button>
        </div>

        {/* Time Period Filter */}
        <div className="flex items-center space-x-1 bg-black/40 border border-neutral-900 rounded-lg p-1">
          <button
            onClick={() => setTimePeriod('alltime')}
            className={`flex items-center space-x-1 px-3 py-1 rounded text-[10px] font-mono tracking-wider uppercase transition-all ${
              timePeriod === 'alltime' ? 'bg-neutral-900 text-white font-bold' : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <Crown size={10} />
            <span>All-Time</span>
          </button>
          <button
            onClick={() => setTimePeriod('weekly')}
            className={`flex items-center space-x-1 px-3 py-1 rounded text-[10px] font-mono tracking-wider uppercase transition-all ${
              timePeriod === 'weekly' ? 'bg-neutral-900 text-white font-bold' : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <Calendar size={10} />
            <span>Weekly Rush</span>
          </button>
        </div>

        {/* Searching filter input */}
        <div className="relative flex items-center w-full sm:w-48">
          <input
            type="text"
            placeholder="Search typist..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#111] border border-neutral-900 rounded-lg py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#E2B714] text-white font-mono placeholder:text-neutral-600"
          />
          <Search size={11} className="absolute left-2.5 text-neutral-600" />
        </div>
      </div>

      {/* 3. PODIUM LAYOUT FOR TOP 3 WINNERS */}
      {filteredLeaders.length > 0 && searchQuery === '' && (
        <div id="leaderboard-podium" className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-12 pb-4 px-4 bg-gradient-to-t from-black/60 to-transparent rounded-2xl border border-neutral-950">
          
          {/* SILVER PODIUM (2ND PLACE) */}
          {podiumWinners[1] && (
            <div className="order-2 md:order-1 flex flex-col items-center">
              <div className="relative group flex flex-col items-center">
                <div className="absolute inset-0 bg-gray-400/5 rounded-full blur-2xl group-hover:scale-110 transition duration-300" />
                <span className="text-3xl filter drop-shadow mb-2">{podiumWinners[1].avatar}</span>
                <span className="absolute -top-3 -right-2 bg-gray-500/20 text-gray-400 font-mono text-[8px] font-black tracking-wider border border-gray-500/20 px-1 py-0.2 rounded uppercase">
                  Silver
                </span>
                <p className="font-sans font-bold text-sm tracking-tight text-white">{podiumWinners[1].name}</p>
                <div className={`mt-1.5 border px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-bold ${getTitleBadgeStyle(podiumWinners[1].title)}`}>
                  {podiumWinners[1].title}
                </div>
              </div>

              {/* The pedestal Block */}
              <div className="mt-4 w-full max-w-[160px] h-24 bg-gradient-to-t from-neutral-950 to-neutral-900 border border-neutral-800 rounded-t-xl flex flex-col justify-between p-3 flex-shrink-0 text-center font-mono">
                <span className="text-2xl font-black text-gray-400">2</span>
                <div className="space-y-0.5">
                  <p className="text-white text-md font-bold">{podiumWinners[1].wpm} <span className="text-[10px] text-neutral-500 font-normal">WPM</span></p>
                  <p className="text-[9px] text-neutral-500">Acc: {podiumWinners[1].accuracy}%</p>
                </div>
              </div>
            </div>
          )}

          {/* GOLD PODIUM (1ST PLACE) */}
          {podiumWinners[0] && (
            <div className="order-1 md:order-2 flex flex-col items-center scale-105 select-none relative z-10">
              <div className="relative group flex flex-col items-center">
                <div className="absolute inset-0 bg-[#E2B714]/10 rounded-full blur-3xl group-hover:scale-120 transition duration-300" />
                <div className="absolute -top-7 text-yellow-500 animate-bounce">
                  <Crown size={22} className="fill-current" />
                </div>
                <span className="text-4xl filter drop-shadow mb-2">{podiumWinners[0].avatar}</span>
                <span className="absolute -top-3 -right-2 bg-[#E2B714]/20 text-[#E2B714] font-mono text-[8px] font-black tracking-wider border border-[#E2B714]/20 px-1.5 py-0.2 rounded uppercase">
                  Chamber Major
                </span>
                <p className="font-sans font-bold text-base tracking-tight text-white flex items-center space-x-1">
                  <span>{podiumWinners[0].name}</span>
                  <span className="text-[10px]">{podiumWinners[0].flag}</span>
                </p>
                <div className={`mt-1.5 border px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-bold ${getTitleBadgeStyle(podiumWinners[0].title)}`}>
                  {podiumWinners[0].title}
                </div>
              </div>

              {/* Pedestal block */}
              <div className="mt-4 w-full max-w-[180px] h-32 bg-gradient-to-t from-neutral-950 to-[#221c05] border border-[#E2B714]/20 rounded-t-2xl flex flex-col justify-between p-4 flex-shrink-0 text-center font-mono relative shadow-[0_0_15px_rgba(226,183,20,0.05)]">
                <span className="text-3xl font-black text-[#E2B714]">1</span>
                <div className="space-y-0.5">
                  <p className="text-[#E2B714] text-lg font-black">{podiumWinners[0].wpm} <span className="text-[10px] font-normal">WPM</span></p>
                  <p className="text-[10px] text-white/80">Acc: {podiumWinners[0].accuracy}% • {podiumWinners[0].consistency}%</p>
                </div>
              </div>
            </div>
          )}

          {/* BRONZE PODIUM (3RD PLACE) */}
          {podiumWinners[2] && (
            <div className="order-3 flex flex-col items-center">
              <div className="relative group flex flex-col items-center">
                <div className="absolute inset-0 bg-amber-700/5 rounded-full blur-2xl group-hover:scale-110 transition duration-300" />
                <span className="text-3xl filter drop-shadow mb-2">{podiumWinners[2].avatar}</span>
                <p className="font-sans font-bold text-sm tracking-tight text-white">{podiumWinners[2].name}</p>
                <div className={`mt-1.5 border px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-bold ${getTitleBadgeStyle(podiumWinners[2].title)}`}>
                  {podiumWinners[2].title}
                </div>
              </div>

              {/* Pedestal block */}
              <div className="mt-4 w-full max-w-[160px] h-20 bg-gradient-to-t from-neutral-950 to-neutral-900 border border-neutral-800 rounded-t-xl flex flex-col justify-between p-3 flex-shrink-0 text-center font-mono">
                <span className="text-2xl font-black text-amber-700">3</span>
                <div className="space-y-0.5">
                  <p className="text-white text-sm font-bold">{podiumWinners[2].wpm} <span className="text-[10px] text-neutral-500 font-normal">WPM</span></p>
                  <p className="text-[9px] text-neutral-500">Acc: {podiumWinners[2].accuracy}%</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. MAIN RANKS FILTERABLE TABLE LIST */}
      <div className="rounded-xl border border-neutral-900 bg-[#111111]/30 overflow-hidden">
        
        {/* Row headers wrapper */}
        <div className="grid grid-cols-12 bg-neutral-950/80 font-mono text-[9px] text-neutral-500 px-4 py-3 uppercase tracking-wider border-b border-neutral-900 select-none">
          <div className="col-span-1 text-center">Rank</div>
          <div className="col-span-4 sm:col-span-5">Typist & Prestige Class</div>
          <div className="col-span-2 text-right sm:text-center">Speed (WPM)</div>
          <div className="col-span-2 text-right">Accuracy</div>
          <div className="col-span-1 hidden sm:block text-center">Streak</div>
          <div className="col-span-2 sm:col-span-1 text-right">Total XP</div>
        </div>

        {/* Competitor lists */}
        {filteredLeaders.length > 0 ? (
          <div className="divide-y divide-neutral-900/40">
            {filteredLeaders.map((lead) => {
              const isMe = lead.name.includes('(YOU)');
              const displayRank = lead.rank;

              return (
                <div
                  key={lead.name}
                  className={`grid grid-cols-12 px-4 py-3.5 text-xs font-mono items-center transition-all duration-200 hover:bg-[#111] ${
                    isMe 
                      ? 'bg-[#E2B714]/5 text-[#E2B714] font-semibold border-y border-[#E2B714]/10 shadow-[inset_0_0_12px_rgba(226,183,20,0.02)]' 
                      : 'text-neutral-200'
                  }`}
                >
                  {/* Rank identifier node */}
                  <div className="col-span-1 flex items-center justify-center">
                    {displayRank === 1 ? (
                      <span className="text-lg">🥇</span>
                    ) : displayRank === 2 ? (
                      <span className="text-lg">🥈</span>
                    ) : displayRank === 3 ? (
                      <span className="text-lg">🥉</span>
                    ) : (
                      <span className="text-[11px] text-neutral-500 font-bold">{displayRank}</span>
                    )}
                  </div>

                  {/* Character info scope */}
                  <div className="col-span-4 sm:col-span-5 flex items-center space-x-3.5">
                    <div className="text-sm bg-neutral-900 p-1.5 rounded-md border border-neutral-800 scale-95 flex-shrink-0">
                      {lead.avatar}
                    </div>
                    <div className="truncate space-y-0.5">
                      <div className="flex items-center space-x-1.5">
                        <span className={`text-[11px] truncate font-sans ${isMe ? 'text-[#E2B714] font-bold' : 'text-white'}`}>
                          {lead.name}
                        </span>
                        <span className="text-xs shrink-0" title={lead.country}>{lead.flag}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`shrink-0 border px-1.5 py-0.2 rounded-[4px] text-[8px] uppercase tracking-wider font-extrabold ${getTitleBadgeStyle(lead.title)}`}>
                          {lead.title}
                        </span>
                        
                        {/* Custom Stars badge indicators */}
                        <div className="hidden md:flex items-center space-x-0.5">
                          {Array.from({ length: lead.stars }).map((_, i) => (
                            <span key={i} className="text-[8px] text-amber-400">★</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Typing velocity speeds */}
                  <div className="col-span-2 text-right sm:text-center text-sm font-sans font-bold text-white">
                    <span className={displayRank <= 3 ? 'text-[#E2B714]' : ''}>{lead.wpm}</span>
                    <span className="text-[9px] text-[#666] font-normal ml-0.5">WPM</span>
                  </div>

                  {/* Perfect Precision accurately */}
                  <div className="col-span-2 text-right text-neutral-400 font-mono text-[11px] space-y-0.5">
                    <p>{lead.accuracy}%</p>
                    <p className="text-[9px] text-neutral-600 hidden sm:block font-normal">Cons: {lead.consistency}%</p>
                  </div>

                  {/* Streaks indices */}
                  <div className="col-span-1 hidden sm:flex items-center justify-center space-x-1 text-orange-400">
                    <Flame size={12} className="fill-current" />
                    <span className="text-[10px] font-bold">{lead.streak}d</span>
                  </div>

                  {/* Compiled metrics values */}
                  <div className="col-span-2 sm:col-span-1 text-right text-neutral-500 text-[10px] font-mono">
                    {lead.xp.toLocaleString()} <span className="text-[8px] text-neutral-700">XP</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center flex flex-col items-center justify-center space-y-2">
            <ShieldAlert size={28} className="text-neutral-500" />
            <h4 className="text-xs font-bold text-neutral-400">No Typists Match Query</h4>
            <p className="text-[10px] text-neutral-600">Please refine your search string filter parameter.</p>
          </div>
        )}
      </div>

      {/* 5. Prestige Benchmarks Info */}
      <div className="p-4 rounded-xl border border-neutral-950 bg-gradient-to-r from-neutral-950 to-neutral-900/60 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center space-x-3.5">
          <Award className="text-[#E2B714]" size={20} />
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-white uppercase font-sans">Prestige Title Requirements</p>
            <p className="text-[10px] text-neutral-500">Uniquely bound to speed and consistent WPM outputs on advanced syllabus tests.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 justify-center">
          {[
            { tag: 'Immortal', req: '120+ WPM' },
            { tag: 'Legendary', req: '100+ WPM' },
            { tag: 'Typing Titan', req: '90+ WPM' },
            { tag: 'Mythic', req: '80+ WPM' }
          ].map((item) => (
            <div key={item.tag} className="bg-black/40 border border-neutral-900 p-2 rounded-lg text-center font-mono text-[9px] min-w-[90px]">
              <p className="text-[#ECECEC] font-bold">{item.tag}</p>
              <p className="text-[#E2B714] text-[8px]">{item.req}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
