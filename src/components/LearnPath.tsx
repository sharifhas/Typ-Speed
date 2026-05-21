/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Play, Lock, CheckCircle, Flame, Target, Trophy, HelpCircle, Star } from 'lucide-react';
import { UserProfile, UserSettings } from '../types';

interface LearnPathProps {
  user: UserProfile;
  settings: UserSettings;
  onLaunchLevelWorkout: (lvl: 'beginner' | 'basic' | 'medium' | 'advanced' | 'pro') => void;
  bestSessionStats: Record<string, { wpm: number; accuracy: number; completed: boolean }>;
}

export default function LearnPath({ user, settings, onLaunchLevelWorkout, bestSessionStats }: LearnPathProps) {
  // Levels config list as specified in Section 7
  const levels = [
    {
      id: 'beginner',
      title: '1. Beginner (Finger Placement)',
      goal: 'Teach complete beginners finger placement & home rows structure.',
      focus: 'Home row keys, accurate pacing, slow continuous typing.',
      drillDesc: 'Single letters, repeated home rows combinations (asdf / কখগ)',
      benchmark: 'Unlock Basic: 15+ WPM WPM & 85%+ Accuracy',
      requirements: { wpm: 0, accuracy: 0 },
      unlockText: 'Unlocked for all students by default.',
      unlocked: true,
      guideHTML: (
        <div className="mt-3 bg-black/40 border border-[#222222] rounded-lg p-3.5 text-xs text-[#a0a0a0]">
          <span className="font-sans font-bold text-white block mb-1">Finger Guide</span>
          Keep your left fingers on <span className="font-mono text-[#E2B714] bg-neutral-900 border border-neutral-800 px-1 py-0.5 rounded">A-S-D-F</span>, and right fingers resting on <span className="font-mono text-[#E2B714] bg-neutral-900 border border-neutral-800 px-1 py-0.5 rounded">J-K-L-;</span>. Spacebar is managed solely with either thumb. Keep eyes away from key labels.
        </div>
      )
    },
    {
      id: 'basic',
      title: '2. Basic (Rhythm & Confidence)',
      goal: 'Build core typing confidence and general key sequence rhythms.',
      focus: 'Common vocabulary, reduced latency intervals, smooth returns.',
      drillDesc: 'Top 300 common words, simple short phrases, no complex symbols',
      benchmark: 'Unlock Medium: 30+ WPM & 88%+ Accuracy',
      requirements: { wpm: 15, accuracy: 85 },
      unlockText: 'Requires: 15+ WPM with 85%+ accuracy on Beginner.',
      unlocked: true, // evaluated dynamically below
      guideHTML: (
        <div className="mt-3 bg-black/40 border border-[#222222] rounded-lg p-3.5 text-xs text-[#a0a0a0]">
          <span className="font-sans font-bold text-white block mb-1">Rhythm Strategy</span>
          Do not burst type some letters then wait. Keep a metronome-like steady speed. Consistent typing cadence is the secret to high-speed accuracy.
        </div>
      )
    },
    {
      id: 'medium',
      title: '3. Medium (Natural Sentences)',
      goal: 'Acquire standard everyday paragraph drafting speeds.',
      focus: 'Longer sentence spacing, realistic structures, punctuation commas.',
      drillDesc: 'Full conversational sentences, punctuation flow controls',
      benchmark: 'Unlock Advanced: 50+ WPM & 90%+ Accuracy',
      requirements: { wpm: 30, accuracy: 88 },
      unlockText: 'Requires: 30+ WPM with 88%+ accuracy on Basic.',
      unlocked: false,
      guideHTML: (
        <div className="mt-3 bg-black/40 border border-[#222222] rounded-lg p-3.5 text-xs text-[#a0a0a0]">
          <span className="font-sans font-bold text-white block mb-1">Punctuation Habit</span>
          Use left-Shift to capitalize right-handed letters, and right-Shift to capitalize left-handed letters. Minimize palm movements.
        </div>
      )
    },
    {
      id: 'advanced',
      title: '4. Advanced (Pro Mechanics)',
      goal: 'Acquire high-speed accuracy across complex letter layouts.',
      focus: 'Numerical strings, bracket scopes, mixed character clusters.',
      drillDesc: 'Paragraphs + numbers + complex punctuation markers',
      benchmark: 'Unlock Pro: 70+ WPM & 92%+ Accuracy',
      requirements: { wpm: 50, accuracy: 90 },
      unlockText: 'Requires: 50+ WPM with 90%+ accuracy on Medium.',
      unlocked: false,
      guideHTML: (
        <div className="mt-3 bg-black/40 border border-[#222222] rounded-lg p-3.5 text-xs text-[#a0a0a0]">
          <span className="font-sans font-bold text-white block mb-1">Advanced Control</span>
          Pivot your hands slightly outward. Use active fingernails targeting key centers to minimize side-glides.
        </div>
      )
    },
    {
      id: 'pro',
      title: '5. Pro (Typographical Mastery)',
      goal: 'Achieve elite mechanical performance under strict error constraints.',
      focus: 'Sustained speed limits, terminal coding, technical symbols.',
      drillDesc: 'Script code blocks, mix-mode formulas, literary texts',
      benchmark: 'Elite Typist: 90+ WPM & 96%+ Accuracy',
      requirements: { wpm: 70, accuracy: 92 },
      unlockText: 'Requires: 70+ WPM with 92%+ accuracy on Advanced.',
      unlocked: false,
      guideHTML: (
        <div className="mt-3 bg-black/40 border border-[#222222] rounded-lg p-3.5 text-xs text-[#a0a0a0]">
          <span className="font-sans font-bold text-white block mb-1">Pro Mastery</span>
          Synthesize entire word clusters ahead in your vision. Look two words in advance while typing current syllables.
        </div>
      )
    }
  ];

  // Evaluate locks relative to user historic peaks
  let currentUnlocks = ['beginner'];
  
  const beginnerBest = bestSessionStats['beginner'] || { wpm: 0, accuracy: 0 };
  if (beginnerBest.wpm >= 15 && beginnerBest.accuracy >= 85) {
    currentUnlocks.push('basic');
  }

  const basicBest = bestSessionStats['basic'] || { wpm: 0, accuracy: 0 };
  if (currentUnlocks.includes('basic') && basicBest.wpm >= 30 && basicBest.accuracy >= 88) {
    currentUnlocks.push('medium');
  }

  const mediumBest = bestSessionStats['medium'] || { wpm: 0, accuracy: 0 };
  if (currentUnlocks.includes('medium') && mediumBest.wpm >= 50 && mediumBest.accuracy >= 90) {
    currentUnlocks.push('advanced');
  }

  const advancedBest = bestSessionStats['advanced'] || { wpm: 0, accuracy: 0 };
  if (currentUnlocks.includes('advanced') && advancedBest.wpm >= 70 && advancedBest.accuracy >= 92) {
    currentUnlocks.push('pro');
  }

  // Update levels unlocked parameter
  levels.forEach(lvl => {
    lvl.unlocked = currentUnlocks.includes(lvl.id);
  });

  return (
    <div id="learning-path-view" className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* View Header */}
      <div id="learn-header" className="mb-10 text-center sm:text-left border-b border-neutral-900 pb-5">
        <h2 className="font-sans text-2xl font-bold tracking-tight text-white sm:text-3xl">5-Level Learning System</h2>
        <p className="mt-1.5 text-sm text-[#666666]">
          Train your muscle memory systematically. Achieve velocity boundaries to unlock next tiers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Progress Grid List */}
        <div className="lg:col-span-2 space-y-6">
          {levels.map((lvl, idx) => {
            const isUnlocked = lvl.unlocked;
            const userPerformance = bestSessionStats[lvl.id] || null;
            const hasCleared = userPerformance && userPerformance.completed;

            return (
              <div
                key={lvl.id}
                id={`learn-card-${lvl.id}`}
                className={`flex flex-col relative rounded-xl border p-5 transition-all duration-300 ${
                  isUnlocked
                    ? 'bg-[#111111]/70 border-[#222222] hover:border-neutral-700 shadow-md'
                    : 'bg-[#111111]/25 border-neutral-950 opacity-55'
                }`}
              >
                {/* Level Title Node */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2.5">
                    {hasCleared ? (
                      <CheckCircle className="text-[#4CAF82] flex-shrink-0" size={18} />
                    ) : isUnlocked ? (
                      <Star className="text-[#E2B714] flex-shrink-0" size={17} />
                    ) : (
                      <Lock className="text-[#666666] flex-shrink-0" size={16} />
                    )}
                    <h3 className={`font-sans text-sm font-bold tracking-tight ${isUnlocked ? 'text-white' : 'text-[#666666]'}`}>
                      {lvl.title}
                    </h3>
                  </div>

                  {userPerformance && userPerformance.wpm > 0 && (
                    <div className="flex items-center space-x-2 bg-neutral-900/60 border border-neutral-800 px-2.5 py-0.5 rounded text-[10px] font-mono text-[#ECECEC]">
                      <span>BEST: {userPerformance.wpm} WPM</span>
                      <span className="text-[#666666]">•</span>
                      <span>{userPerformance.accuracy}%</span>
                    </div>
                  )}
                </div>

                {/* Scope Description */}
                <p className="mt-3 text-xs text-[#a0a0a0] leading-relaxed">{lvl.goal}</p>
                
                {/* Specific Drills & Focus points */}
                <div className="mt-3.5 space-y-1.5 font-mono text-[11px]">
                  <p className="text-[#666666]">
                    <strong className="text-neutral-400 font-medium">FOCUS:</strong> {lvl.focus}
                  </p>
                  <p className="text-[#666666]">
                    <strong className="text-neutral-400 font-medium">CONTENT:</strong> {lvl.drillDesc}
                  </p>
                </div>

                {/* Interactive guides */}
                {isUnlocked && lvl.guideHTML}

                {/* Benchmark unlock details */}
                <div className="mt-5 flex items-center justify-between border-t border-neutral-900/50 pt-4 flex-wrap gap-3">
                  <div className="flex items-center space-x-2 text-[10px] font-mono text-[#666666] uppercase">
                    <Target size={12} className="text-[#7C5CFC]" />
                    <span>Target: {lvl.benchmark}</span>
                  </div>

                  {isUnlocked ? (
                    <button
                      id={`btn-launch-lvl-${lvl.id}`}
                      onClick={() => onLaunchLevelWorkout(lvl.id as any)}
                      className="flex items-center space-x-1.5 rounded-lg bg-[#E2B714] hover:bg-[#c9a111] px-4 py-1.5 text-xs font-semibold text-black transition-all active:scale-95 shadow-sm shadow-[#E2B714]/10"
                    >
                      <Play size={10} className="fill-current" />
                      <span>Launch Workout</span>
                    </button>
                  ) : (
                    <div className="flex items-center space-x-1 font-mono text-[10px] text-[#CA4754]">
                      <Lock size={10} />
                      <span>{lvl.unlockText}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Dashboard Side Achievements Progress */}
        <div className="space-y-6">
          <div className="rounded-xl border border-[#222222] bg-[#111111] p-5">
            <div className="flex items-center space-x-2 border-b border-neutral-900 pb-3 mb-4">
              <Trophy className="text-[#E2B714]" size={16} />
              <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-white">Your Level Status</h4>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5 font-mono text-[#ECECEC]">
                  <span>Syllabus Cleared</span>
                  <span className="text-[#E2B714] font-bold">
                    {Math.round((currentUnlocks.length / 5) * 100)}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-neutral-900 border border-neutral-900 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#E2B714] to-[#7C5CFC] transition-all duration-500 rounded-full"
                    style={{ width: `${(currentUnlocks.length / 5) * 100}%` }}
                  />
                </div>
              </div>

              <div className="bg-[#0A0A0A]/60 p-3 rounded-lg border border-neutral-900 text-xs text-[#a0a0a0] leading-relaxed">
                <span className="font-sans font-bold text-white block mb-1 text-[11px]">System Rules</span>
                Completing a Level with speeds exceeding the specified target benchmarks unlocks the following stage automatically. If at any point your stats slip, previous ranks always remain unlocked.
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#222222] bg-[#111111] p-5">
            <div className="flex items-center space-x-2 border-b border-neutral-900 pb-3 mb-4">
              <HelpCircle className="text-[#7C5CFC]" size={16} />
              <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-white">Muscle-Memory Tip</h4>
            </div>
            
            <p className="text-xs text-[#666666] leading-relaxed mb-3">
              Elite touch-typing results strictly from tactile muscle mapping, not optical response times. By keeping eyes forward looking purely.
            </p>
            <div className="border border-neutral-900 bg-neutral-950 p-2.5 rounded text-[10px] text-[#A0A0A0] leading-normal font-mono">
              ★ Rest wrists slightly elevated.<br />
              ★ Press keys exactly with fingertip tops.<br />
              ★ Relax when you slip into speed cycles.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
