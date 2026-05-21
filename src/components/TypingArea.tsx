/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useCallback, useState } from 'react';
import { RotateCcw, AlertCircle, Sparkles, Languages, Clock, Shield } from 'lucide-react';
import { WordState, TypingStats, UserSettings } from '../types';

interface TypingAreaProps {
  words: WordState[];
  currentWordIndex: number;
  currentCharIndex: number;
  timeLeft: number;
  status: 'idle' | 'running' | 'completed';
  onKeyDown: (key: string) => void;
  onReset: () => void;
  getStats: () => TypingStats;
  level: string;
  language: 'english' | 'bangla';
  duration: number;
  difficulty: string;
  onChangeDuration: (d: number) => void;
  onChangeLanguage: (l: 'english' | 'bangla') => void;
  onChangeLevel: (lvl: any) => void;
  settings: UserSettings;
}

// 12.1 Memoized Word Component
interface WordProps {
  word: WordState;
  isActive: boolean;
  wordIndex: number;
  currentCharIndex: number;
}

const MemoizedWord = React.memo(({ word, isActive, currentCharIndex }: WordProps) => {
  return (
    <span 
      className={`word inline-block mr-4 mb-2 font-mono text-xl sm:text-2xl transition-colors duration-150 rounded-md px-1.5 py-0.5 ${
        isActive ? 'bg-neutral-900/40 relative' : ''
      }`}
    >
      {word.chars.map((charState, idx) => {
        let charClass = "text-[#666666]"; // pending default
        if (charState.status === 'correct') {
          charClass = "text-[#E2B714]"; // accent correct keys
        } else if (charState.status === 'incorrect') {
          charClass = "text-[#CA4754] bg-[#CA4754]/10 rounded-sm"; // error incorrect characters
        } else if (charState.status === 'extra') {
          charClass = "text-[#CA4754] bg-[#CA4754]/20 rounded-sm italic font-bold";
        }

        const isCharActive = isActive && idx === currentCharIndex;

        return (
          <span
            key={idx}
            className={`relative inline-block ${charClass}`}
            data-char-idx={idx}
            data-active={isCharActive ? "true" : "false"}
          >
            {charState.char}
          </span>
        );
      })}
    </span>
  );
}, (prev, next) => {
  return (
    JSON.stringify(prev.word) === JSON.stringify(next.word) &&
    prev.isActive === next.isActive &&
    prev.currentCharIndex === next.currentCharIndex
  );
});

export default function TypingArea({
  words,
  currentWordIndex,
  currentCharIndex,
  timeLeft,
  status,
  onKeyDown,
  onReset,
  getStats,
  level,
  language,
  duration,
  difficulty,
  onChangeDuration,
  onChangeLanguage,
  onChangeLevel,
  settings
}: TypingAreaProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wordsViewportRef = useRef<HTMLDivElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const hiddenInputRef = useRef<HTMLInputElement | null>(null);
  const [liveWpm, setLiveWpm] = useState(0);
  const [liveAccuracy, setLiveAccuracy] = useState(100);

  // Focus trigger
  const forceFocus = () => {
    if (hiddenInputRef.current) {
      hiddenInputRef.current.focus();
    }
  };

  // Keyboard and finger indicators for Beginner level
  // Maps standard home keys to associated finger
  const homeKeysEnglish = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'];
  const homeKeysBangla = ['ক', 'খ', 'গ', 'ঘ', 'ঙ'];

  const getFingerTip = (char: string): string => {
    const lowercase = char.toLowerCase();
    switch (lowercase) {
      case 'a':
      case 'ক':
        return 'Left Pinky Finger';
      case 's':
      case 'খ':
        return 'Left Ring Finger';
      case 'd':
      case 'গ':
        return 'Left Middle Finger';
      case 'f':
      case 'g':
      case 'ঘ':
        return 'Left Index Finger';
      case 'h':
      case 'j':
      case 'ঙ':
        return 'Right Index Finger';
      case 'k':
        return 'Right Middle Finger';
      case 'l':
        return 'Right Ring Finger';
      case ';':
        return 'Right Pinky Finger';
      default:
        return 'Thumb (Spacebar)';
    }
  };

  const getActiveExpectation = (): string => {
    if (currentWordIndex < words.length) {
      const activeWord = words[currentWordIndex];
      if (currentCharIndex < activeWord.chars.length) {
        return activeWord.chars[currentCharIndex].char;
      }
    }
    return '';
  };

  const expectedChar = getActiveExpectation();

  // 12.2 Cursor positioning animation with requestAnimationFrame
  const updateCursorPosition = useCallback(() => {
    if (!containerRef.current || !cursorRef.current || !wordsViewportRef.current) return;

    // Find active letter span inside the DOM
    const activeSpan = wordsViewportRef.current.querySelector('[data-active="true"]');
    
    if (activeSpan) {
      const rect = activeSpan.getBoundingClientRect();
      const containerRect = containerRef.current.getBoundingClientRect();

      const topOffset = rect.top - containerRect.top;
      const leftOffset = rect.left - containerRect.left;

      // Cursor shape configs
      let cursorHeight = rect.height || 28;
      
      // Animate with CSS transform translate, as requested
      cursorRef.current.style.transform = `translate(${leftOffset}px, ${topOffset}px)`;
      cursorRef.current.style.height = `${cursorHeight}px`;
      cursorRef.current.style.width = settings.cursorStyle === 'block' ? `${rect.width || 12}px` : '2px';
      cursorRef.current.style.opacity = '1';

      // 5.3 Scroll behavior (only scroll when cursor reaches bottom third of visible workspace viewport)
      const viewportHeight = wordsViewportRef.current.clientHeight;
      const scrollThreshold = viewportHeight * 0.65; // bottom third

      if (topOffset > scrollThreshold) {
        wordsViewportRef.current.scrollTop += 32; // Scroll downwards
      }
    } else {
      // Check if we can find active word box to position at begining of active word
      const activeWordNode = wordsViewportRef.current.querySelector('.word.bg-neutral-900\\/40');
      if (activeWordNode) {
        const rect = activeWordNode.getBoundingClientRect();
        const containerRect = containerRef.current.getBoundingClientRect();
        const topOffset = rect.top - containerRect.top;
        const leftOffset = rect.left - containerRect.left;

        cursorRef.current.style.transform = `translate(${leftOffset}px, ${topOffset}px)`;
        cursorRef.current.style.height = `${rect.height || 28}px`;
        cursorRef.current.style.opacity = '1';
      } else {
        cursorRef.current.style.opacity = '0';
      }
    }
  }, [currentWordIndex, currentCharIndex, settings.cursorStyle]);

  // Request Animation Frame trigger
  useEffect(() => {
    let animId: number;
    const loop = () => {
      updateCursorPosition();
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [updateCursorPosition]);

  // Handle live statistics updates
  useEffect(() => {
    if (status === 'running') {
      const statsInterval = setInterval(() => {
        const s = getStats();
        setLiveWpm(s.wpm);
        setLiveAccuracy(s.accuracy);
      }, 1000);
      return () => clearInterval(statsInterval);
    } else if (status === 'idle') {
      setLiveWpm(0);
      setLiveAccuracy(100);
    } else if (status === 'completed') {
      const s = getStats();
      setLiveWpm(s.wpm);
      setLiveAccuracy(s.accuracy);
    }
  }, [status, getStats]);

  // Window key listener
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (status === 'completed') return;
      
      // Stop screen jumping on spacebar
      if (e.key === ' ' && document.activeElement === hiddenInputRef.current) {
        e.preventDefault();
      }

      if (document.activeElement === hiddenInputRef.current) {
        onKeyDown(e.key);
      }
    };

    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [status, onKeyDown]);

  // Auto focus input on mount
  useEffect(() => {
    forceFocus();
  }, [words]);

  return (
    <div id="typing-engine-canvas" className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* Settings Selector Pill bar in typing workspace */}
      <div id="typing-preset-selector" className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-900 pb-4">
        {/* Language toggler */}
        <div className="flex items-center space-x-1 bg-neutral-950 p-1 rounded-lg border border-[#222222]">
          <button
            onClick={() => onChangeLanguage('english')}
            className={`flex items-center space-x-1.5 px-3 py-1 text-xs font-semibold rounded-md transition ${
              language === 'english'
                ? 'bg-[#E2B714] text-black shadow-sm'
                : 'text-[#666666] hover:text-[#ECECEC]'
            }`}
          >
            <Languages size={13} />
            <span>English</span>
          </button>
          <button
            onClick={() => onChangeLanguage('bangla')}
            className={`flex items-center space-x-1.5 px-3 py-1 text-xs font-semibold rounded-md transition ${
              language === 'bangla'
                ? 'bg-[#E2B714] text-black shadow-sm'
                : 'text-[#666666] hover:text-[#ECECEC]'
            }`}
          >
            <Languages size={13} />
            <span>বাংলা (Bangla)</span>
          </button>
        </div>

        {/* Level Path Quick Config */}
        <div className="flex items-center space-x-1 bg-neutral-950 p-1 rounded-lg border border-[#222222]">
          {['beginner', 'basic', 'medium', 'advanced', 'pro'].map((l) => (
            <button
              key={l}
              onClick={() => onChangeLevel(l as any)}
              className={`px-2.5 py-1 text-[11px] font-medium uppercase rounded-md transition ${
                level === l
                  ? 'bg-[#7C5CFC]/10 text-[#7C5CFC] border border-[#7C5CFC]/20 font-bold'
                  : 'text-[#666666] hover:text-[#ECECEC]'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {/* Timers list config */}
        <div className="flex items-center space-x-1 bg-neutral-950 p-1 rounded-lg border border-[#222222]">
          <Clock size={12} className="text-[#666666] ml-2 mr-1" />
          {[15, 30, 60, 120].map((t) => (
            <button
              key={t}
              onClick={() => onChangeDuration(t)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition ${
                duration === t && status === 'idle'
                  ? 'bg-[#E2B714] text-black shadow-sm'
                  : 'text-[#666666] hover:text-[#ECECEC] disabled:opacity-40'
              }`}
              disabled={status !== 'idle'}
            >
              {t}s
            </button>
          ))}
        </div>
      </div>

      {/* Embedded statistics heads */}
      {settings.liveStats && status !== 'completed' && (
        <div id="live-typing-indicators" className="mb-5 flex items-center justify-between bg-[#111111]/40 border border-[#222222]/50 px-5 py-3 rounded-lg">
          <div className="flex items-center space-x-6">
            <div className="flex flex-col">
              <span className="font-mono text-xs text-[#666666] uppercase">SPEED</span>
              <span className="font-sans text-xl font-bold text-[#E2B714]">{liveWpm} <span className="text-xs text-[#666666] font-normal">WPM</span></span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-xs text-[#666666] uppercase">ACCURACY</span>
              <span className="font-sans text-xl font-bold text-[#ECECEC]">{liveAccuracy}%</span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-xs text-[#666666] uppercase">MODE</span>
              <span className="font-mono text-[11px] font-medium text-[#7C5CFC] bg-[#7C5CFC]/10 px-1.5 py-0.5 border border-[#7C5CFC]/20 rounded uppercase">{level} · {difficulty}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-black/40 px-3 py-1.5 rounded-lg border border-[#222222]">
            <Clock size={14} className="text-[#E2B714]" />
            <span className="font-mono font-bold text-[#E2B714] text-sm animate-pulse">{timeLeft}s</span>
          </div>
        </div>
      )}

      {/* Hidden input field ensuring user mobile/click actions capture typing hook input */}
      <input
        ref={hiddenInputRef}
        type="text"
        id="hidden-typing-input"
        className="absolute h-0 w-0 opacity-0 pointer-events-none"
        onChange={() => {}}
        onBlur={() => {
          // Keep focus if running
          if (status === 'running') setTimeout(forceFocus, 50);
        }}
        autoComplete="off"
        autoCapitalize="none"
      />

      {/* MAIN WORDS WORKSPACE CONTAINER */}
      <div 
        id="words-workspace-panel"
        ref={containerRef}
        onClick={forceFocus}
        className={`relative rounded-2xl p-6 sm:p-8 border min-h-[160px] cursor-text transition-all duration-300 ${
          status === 'running' ? 'bg-[#111111]/45 border-[#222222]' : 'bg-[#111111]/20 border-[#222222]/60'
        }`}
      >
        {/* Dynamic Flying Caret cursor */}
        {status !== 'completed' && settings.cursorStyle !== 'off' && (
          <div
            id="typing-caret"
            ref={cursorRef}
            className={`absolute flex transition-transform duration-75 ease-out bg-[#E2B714] z-10 ${
              settings.cursorStyle === 'line' ? 'w-[2px] h-[28px]' : ''
            } ${
              settings.cursorStyle === 'block' ? 'bg-[#E2B714]/30 mix-blend-difference' : ''
            } ${
              settings.cursorStyle === 'underline' ? 'h-[3px] mt-[25px] w-[14px]' : ''
            } ${
              status === 'idle' ? 'cursor-blink' : ''
            }`}
          />
        )}

        {/* Scrollable Viewport Word Canvas */}
        <div 
          ref={wordsViewportRef}
          className="max-h-[150px] overflow-y-auto no-scrollbar scroll-smooth flex flex-wrap leading-relaxed select-none"
        >
          {words.map((word, wordIdx) => (
            <MemoizedWord
              key={wordIdx}
              wordIndex={wordIdx}
              word={word}
              isActive={wordIdx === currentWordIndex}
              currentCharIndex={currentCharIndex}
            />
          ))}
        </div>

        {/* Click to Focus Hint Overlay */}
        {status === 'idle' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-2xl backdrop-blur-[1px] border border-neutral-900 border-dashed animate-fade-in">
            <p className="text-sm font-sans font-medium text-neutral-400 select-none">
              Click here or press <span className="font-mono text-[#E2B714] bg-neutral-900 px-1.5 py-0.5 rounded border border-[#222222]">any key</span> to launch typing test
            </p>
          </div>
        )}
      </div>

      {/* Secondary Controls Row */}
      <div className="mt-5 flex items-center justify-between">
        <div className="flex items-center space-x-1.5">
          <button
            onClick={onReset}
            id="btn-restart-typing"
            className="flex items-center justify-center space-x-2 rounded-lg border border-[#222222] bg-[#111111] hover:bg-neutral-900 px-4 py-2 text-xs font-semibold text-[#ECECEC] transition hover:border-neutral-700 active:scale-95"
          >
            <RotateCcw size={13} />
            <span>Restart Drill</span>
          </button>
        </div>

        <div className="flex items-center space-x-2 text-[11px] text-[#666666] font-mono uppercase bg-neutral-950 px-3 py-1.5 rounded-lg border border-[#1c1c1c]">
          <Shield size={12} className="text-[#CA4754]" />
          <span>Difficulty: {difficulty}</span>
        </div>
      </div>

      {/* BEGINNER HELP COMPONENT (VIRTUAL KEYBOARD HIGHLIGHT) */}
      {level === 'beginner' && status !== 'completed' && (
        <div id="beginner-keystroke-coach" className="mt-8 rounded-xl border border-[#222222] bg-[#111111] p-5 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 border-b border-neutral-900 pb-3">
            <div className="flex items-center space-x-2">
              <Sparkles size={16} className="text-[#E2B714]" />
              <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-white">Beginner Keystroke Coach</h4>
            </div>
            {expectedChar && (
              <p className="mt-1.5 sm:mt-0 font-mono text-xs text-[#666666]">
                Target Finger: <span className="text-[#E2B714] font-medium">{getFingerTip(expectedChar)}</span>
              </p>
            )}
          </div>

          {/* Virtual keyboard mapping rows showing layout spacing */}
          <div className="flex flex-col items-center space-y-1.5 max-w-lg mx-auto bg-black/40 p-4 rounded-lg border border-[#222222]/60 select-none">
            {/* Home Row letters */}
            <div className="flex space-x-1.5">
              {(language === 'english' ? homeKeysEnglish : homeKeysBangla).map((k) => {
                const isActiveExpected = expectedChar.toLowerCase() === k.toLowerCase();
                return (
                  <div
                    key={k}
                    className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded border font-sans text-sm sm:text-base font-bold transition-all ${
                      isActiveExpected
                        ? 'bg-[#E2B714] text-black border-[#E2B714] shadow-[0_0_12px_rgba(226,183,20,0.4)] md:scale-105'
                        : 'bg-[#111111] border-neutral-800 text-[#666666]'
                    }`}
                  >
                    {k.toUpperCase()}
                  </div>
                );
              })}
            </div>

            {/* Spacebar guidance row for rhythms */}
            <div className="flex w-full items-center justify-center pt-1.5 border-t border-neutral-900/40 mt-1.5">
              <div
                className={`flex h-10 w-2/3 items-center justify-center rounded border font-sans text-[11px] font-semibold transition ${
                  expectedChar === ' '
                    ? 'bg-[#E2B714] text-black border-[#E2B714] shadow-[0_0_12px_rgba(226,183,20,0.4)]'
                    : 'bg-[#111111] border-neutral-800 text-[#666666]'
                }`}
              >
                SPACEBAR (Thumbs)
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
