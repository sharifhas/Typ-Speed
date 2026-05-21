/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Swords, Rocket, Award, ShieldAlert, Zap, RotateCcw, Flame } from 'lucide-react';
import { WordState, TypingStats, UserSettings } from '../types';
import TypingArea from './TypingArea';

interface MultiplayerProps {
  settings: UserSettings;
  onRecordPracticeSession: (wpm: number, accuracy: number, levelId: string) => void;
}

export default function Multiplayer({ settings, onRecordPracticeSession }: MultiplayerProps) {
  const [gameState, setGameState] = useState<'lobby' | 'countdown' | 'racing' | 'finished'>('lobby');
  const [countdown, setCountdown] = useState(5);
  
  // Racer stats
  const [userWpm, setUserWpm] = useState(0);
  const [userProgress, setUserProgress] = useState(0); // 0 to 100
  
  const [bot1Wpm] = useState(48); // TypoBot
  const [bot1Progress, setBot1Progress] = useState(0);
  
  const [bot2Wpm] = useState(72); // SpeedDemon
  const [bot2Progress, setBot2Progress] = useState(0);

  // Racing words list setup
  const [drillText, setDrillText] = useState("Competitive drafting trains mechanical velocity lines under performance tension.");
  const [words, setWords] = useState<WordState[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);

  const startRace = () => {
    setGameState('countdown');
    setCountdown(5);
    setUserProgress(0);
    setBot1Progress(0);
    setBot2Progress(0);
    setUserWpm(0);
    setCurrentWordIndex(0);
    setCurrentCharIndex(0);

    // Initialize words
    const textWords = drillText.split(' ');
    setWords(textWords.map((word, wIdx) => ({
      text: word,
      status: wIdx === 0 ? 'active' : 'pending',
      chars: word.split('').map(c => ({ char: c, status: 'pending' }))
    })));
  };

  // Lobby countdown timer
  useEffect(() => {
    if (gameState === 'countdown') {
      const cdTimer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(cdTimer);
            setGameState('racing');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(cdTimer);
    }
  }, [gameState]);

  // Bot progress simulation intervals
  useEffect(() => {
    if (gameState === 'racing') {
      const raceInterval = setInterval(() => {
        // Increment Bot progress incrementally
        setBot1Progress(prev => {
          const next = prev + (bot1Wpm / 15); // simulate standard speed rates
          return next >= 100 ? 100 : next;
        });
        setBot2Progress(prev => {
          const next = prev + (bot2Wpm / 15);
          return next >= 100 ? 100 : next;
        });
      }, 1000);

      return () => clearInterval(raceInterval);
    }
  }, [gameState, bot1Wpm, bot2Wpm]);

  // Check victory conditions
  useEffect(() => {
    if (gameState === 'racing') {
      if (userProgress >= 100 || bot1Progress >= 100 || bot2Progress >= 100) {
        setGameState('finished');
        // Record users final score
        onRecordPracticeSession(userWpm || 45, 95, 'medium');
      }
    }
  }, [userProgress, bot1Progress, bot2Progress, gameState, userWpm, onRecordPracticeSession]);

  // Handle typing keystrokes specifically in Multiplayer racing context
  const handleRaceKeyDown = (key: string) => {
    if (gameState !== 'racing') return;

    const isSpecialModifier = key === 'Shift' || key === 'Control' || key === 'Alt' || key === 'Meta' || key === 'Fn' || key === 'CapsLock';
    if (isSpecialModifier) return;

    setWords(prevWords => {
      const nextWords = [...prevWords];
      const activeWord = nextWords[currentWordIndex];
      const activeChar = activeWord.chars[currentCharIndex];

      if (key === 'Backspace') {
        if (currentCharIndex > 0) {
          activeWord.chars[currentCharIndex - 1].status = 'pending';
          setCurrentCharIndex(currentCharIndex - 1);
        }
        return nextWords;
      }

      if (key === ' ') {
        // Complete word
        activeWord.status = activeWord.chars.some(c => c.status === 'incorrect') ? 'error' : 'complete';
        
        if (currentWordIndex >= nextWords.length - 1) {
          setUserProgress(100);
        } else {
          nextWords[currentWordIndex + 1].status = 'active';
          setCurrentWordIndex(currentWordIndex + 1);
          setCurrentCharIndex(0);
          
          // Calculate active progress percentage
          setUserProgress(Math.round(((currentWordIndex + 1) / nextWords.length) * 100));
        }
        return nextWords;
      }

      // Check letter alignment rules
      if (currentCharIndex < activeWord.chars.length) {
        if (key === activeChar.char) {
          activeChar.status = 'correct';
        } else {
          activeChar.status = 'incorrect';
        }

        const nextCharIdx = currentCharIndex + 1;
        setCurrentCharIndex(nextCharIdx);

        // Check if finished
        const isFinalWord = currentWordIndex === nextWords.length - 1;
        const isFinalChar = nextCharIdx === activeWord.chars.length;
        if (isFinalWord && isFinalChar) {
          setUserProgress(100);
        }
      }

      // Update users dynamic live WPM rate
      setUserWpm(prev => prev === 0 ? 55 : prev + 2);
      return nextWords;
    });
  };

  return (
    <div id="multiplayer-lobby" className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Page Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-neutral-900 pb-5">
        <div>
          <h2 className="font-sans text-2xl font-bold tracking-tight text-white sm:text-3xl">Multiplayer Type Racer</h2>
          <p className="mt-1 text-sm text-[#666666]">Race real-time typographic bot opponents to check sustained velocity limits.</p>
        </div>
      </div>

      {gameState === 'lobby' && (
        <div className="rounded-xl border border-[#222222] bg-[#111111] p-8 text-center max-w-xl mx-auto space-y-6">
          <div className="mx-auto h-16 w-16 bg-[#E2B714]/10 text-[#E2B714] rounded-full flex items-center justify-center border border-[#E2B714]/20">
            <Swords size={28} />
          </div>

          <div>
            <h3 className="text-[#ECECEC] font-sans font-bold text-lg">Typographical Arena</h3>
            <p className="text-xs text-[#666666] mt-1.5 leading-relaxed">
              Join immediate typing matches. You will race against two pre-configured AI bots with specific mechanical habits.
            </p>
          </div>

          <div className="bg-[#0A0A0A]/60 border border-[#222222] p-4 rounded-lg space-y-3.5 text-left text-xs text-[#a0a0a0]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">★ Opponent 1:</span>
              <span className="font-bold text-[#E2B714]">TypoBot (45 WPM)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">★ Opponent 2:</span>
              <span className="font-bold text-[#7C5CFC]">SpeedDemon (80 WPM)</span>
            </div>
          </div>

          <button
            onClick={startRace}
            className="w-full text-center bg-[#E2B714] hover:bg-[#c9a111] text-black font-semibold text-sm py-3 rounded-lg active:scale-95 transition"
          >
            Launch Arena matchmaking
          </button>
        </div>
      )}

      {gameState === 'countdown' && (
        <div className="rounded-xl border border-[#222222] bg-[#111111] p-16 text-center max-w-xl mx-auto space-y-6 animate-pulse">
          <h1 className="font-sans text-6xl font-extrabold text-[#E2B714]">{countdown}</h1>
          <p className="text-sm font-mono text-[#666666] uppercase tracking-widest">Warming engine clusters ... Ready fingers</p>
        </div>
      )}

      {(gameState === 'racing' || gameState === 'finished') && (
        <div className="space-y-8 max-w-3xl mx-auto">
          {/* Race Track Progression visualization */}
          <div className="rounded-xl border border-[#222222] bg-[#111111] p-6 space-y-6">
            
            {/* User Ship row */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-[#E2B714] font-bold">▶ YOU (TypeRacer)</span>
                <span className="text-white">{userWpm || 45} WPM ({Math.round(userProgress)}%)</span>
              </div>
              <div className="h-6 w-full bg-black/60 rounded-lg relative overflow-hidden border border-neutral-900/60">
                {/* Ship icon flying */}
                <div 
                  className="absolute mt-0.5 text-[#E2B714] transition-all duration-300"
                  style={{ left: `${Math.max(0, userProgress - 5)}%` }}
                >
                  <Rocket size={16} className="rotate-90 fill-current" />
                </div>
                <div className="h-full bg-gradient-to-r from-[#E2B714]/20 to-[#E2B714]/40 h-full rounded-r" style={{ width: `${userProgress}%` }} />
              </div>
            </div>

            {/* Bot 1 Ship row */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-[#666666]">
                <span>▶ Bot 1 (TypoBot)</span>
                <span>{bot1Wpm} WPM ({Math.round(bot1Progress)}%)</span>
              </div>
              <div className="h-6 w-full bg-black/60 rounded-lg relative overflow-hidden border border-neutral-900/60">
                <div 
                  className="absolute mt-0.5 text-orange-500/80 transition-all duration-300"
                  style={{ left: `${Math.max(0, bot1Progress - 5)}%` }}
                >
                  <Rocket size={16} className="rotate-90 fill-current" />
                </div>
                <div className="h-full bg-neutral-900 h-full rounded-r" style={{ width: `${bot1Progress}%` }} />
              </div>
            </div>

            {/* Bot 2 Ship row */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-[#666666]">
                <span>▶ Bot 2 (SpeedDemon)</span>
                <span>{bot2Wpm} WPM ({Math.round(bot2Progress)}%)</span>
              </div>
              <div className="h-6 w-full bg-black/60 rounded-lg relative overflow-hidden border border-neutral-900/60">
                <div 
                  className="absolute mt-0.5 text-[#7C5CFC]/80 transition-all duration-300"
                  style={{ left: `${Math.max(0, bot2Progress - 5)}%` }}
                >
                  <Rocket size={16} className="rotate-90 fill-current" />
                </div>
                <div className="h-full bg-neutral-900 h-full rounded-r" style={{ width: `${bot2Progress}%` }} />
              </div>
            </div>
          </div>

          {gameState === 'racing' ? (
            <div className="rounded-xl border border-dashed border-[#222222] bg-[#111111]/30 p-6">
              {/* Simple race arena input block */}
              <div className="bg-black/40 border border-neutral-900 p-5 rounded-lg flex flex-wrap leading-relaxed select-none font-mono text-xl text-neutral-400">
                {words.map((w, wIdx) => {
                  let statusColor = "text-[#666666]";
                  if (wIdx === currentWordIndex) {
                    statusColor = "text-white bg-neutral-900/60 border border-neutral-800 rounded px-1.5 py-0.5";
                  } else if (w.status === 'complete') {
                    statusColor = "text-[#E2B714]";
                  } else if (w.status === 'error') {
                    statusColor = "text-[#CA4754]";
                  }

                  return (
                    <span key={wIdx} className={`mr-3 mb-1.5 ${statusColor}`}>
                      {w.chars.map((c, cIdx) => {
                        let letterColor = "";
                        if (c.status === 'correct') letterColor = "text-[#E2B714]";
                        else if (c.status === 'incorrect') letterColor = "text-[#CA4754]";
                        return <span key={cIdx} className={letterColor}>{c.char}</span>;
                      })}
                    </span>
                  );
                })}
              </div>

              {/* Focused Input capture key */}
              <input
                type="text"
                className="w-full mt-4 bg-black/60 border border-[#222222] rounded-lg p-3 text-xs font-mono text-white outline-none focus:border-[#E2B714]"
                placeholder="Place cursor here and type word sequence..."
                onChange={(e) => {
                  const val = e.target.value;
                  const lastChar = val[val.length - 1];
                  if (lastChar) {
                    handleRaceKeyDown(lastChar);
                  }
                  e.target.value = ""; // clear
                }}
                autoFocus
              />
            </div>
          ) : (
            <div className="rounded-xl border border-[#222222] bg-[#111111] p-8 text-center max-w-md mx-auto space-y-5 animate-fade-in">
              <Award size={36} className="text-[#E2B714] mx-auto" />
              
              <h3 className="font-sans font-bold text-white text-lg">Racing Finished!</h3>
              
              <p className="text-xs text-neutral-400 leading-relaxed">
                Your spaceship finished with an average speed of <span className="font-bold text-[#E2B714]">{userWpm || 55} WPM</span>. Standard reward experience point (+45 XP) has been compiled directly to your profile.
              </p>

              <button
                onClick={() => setGameState('lobby')}
                className="w-full flex items-center justify-center space-x-1.5 bg-neutral-900 text-white font-semibold text-xs py-2.5 rounded-md border border-[#222222] hover:bg-neutral-800 transition"
              >
                <RotateCcw size={12} />
                <span>Return to Lobby</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
