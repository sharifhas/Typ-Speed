/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { WordState, CharState, TypingStats, WpmHistoryPoint } from '../types';
import { generateTypingWords } from '../lib/textGenerator';
import { calculateWPM, calculateRawWPM, calculateAccuracy, calculateConsistency, playTypingSound } from '../lib/engine';

interface UseTypingEngineProps {
  level: 'beginner' | 'basic' | 'medium' | 'advanced' | 'pro';
  language: 'english' | 'bangla';
  duration: number; // 15, 30, 60, 120 seconds
  mode: 'time' | 'words';
  difficulty: 'normal' | 'strict' | 'master';
  soundType: 'click' | 'beep' | 'off';
  soundVolume: number;
}

export function useTypingEngine({
  level,
  language,
  duration,
  mode,
  difficulty,
  soundType,
  soundVolume
}: UseTypingEngineProps) {
  const [words, setWords] = useState<WordState[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(duration);
  const [sessionStatus, setSessionStatus] = useState<'idle' | 'running' | 'completed'>('idle');

  // Stats
  const [correctChars, setCorrectChars] = useState(0);
  const [totalTypedChars, setTotalTypedChars] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [errorByChar, setErrorByChar] = useState<Record<string, number>>({});
  const [slowKeys, setSlowKeys] = useState<Record<string, number>>({}); // key -> avg reaction time

  const [wpmHistory, setWpmHistory] = useState<WpmHistoryPoint[]>([]);

  // Refs for tracking timestamps
  const startTimeRef = useRef<number | null>(null);
  const lastKeyTimeRef = useRef<number | null>(null);
  const historyIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const customTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize word list
  const resetTest = useCallback(() => {
    const rawWords = generateTypingWords(level, language, duration);
    const wordStates: WordState[] = rawWords.map((word) => {
      const chars: CharState[] = word.split('').map((char) => ({
        char,
        status: 'pending'
      }));
      return {
        text: word,
        chars,
        status: 'pending'
      };
    });

    if (wordStates.length > 0) {
      wordStates[0].status = 'active';
    }

    setWords(wordStates);
    setCurrentWordIndex(0);
    setCurrentCharIndex(0);
    setTimeLeft(duration);
    setSessionStatus('idle');
    setCorrectChars(0);
    setTotalTypedChars(0);
    setErrorCount(0);
    setErrorByChar({});
    setSlowKeys({});
    setWpmHistory([]);
    startTimeRef.current = null;
    lastKeyTimeRef.current = null;

    if (historyIntervalRef.current) clearInterval(historyIntervalRef.current);
    if (customTimerRef.current) clearInterval(customTimerRef.current);
  }, [level, language, duration]);

  // Handle Level/Language changes automatically
  useEffect(() => {
    resetTest();
    return () => {
      if (historyIntervalRef.current) clearInterval(historyIntervalRef.current);
      if (customTimerRef.current) clearInterval(customTimerRef.current);
    };
  }, [level, language, duration, mode, resetTest]);

  // Complete session helper
  const completeSession = useCallback(() => {
    setSessionStatus('completed');
    if (historyIntervalRef.current) clearInterval(historyIntervalRef.current);
    if (customTimerRef.current) clearInterval(customTimerRef.current);
  }, []);

  // Timer countdown
  useEffect(() => {
    if (sessionStatus === 'running' && mode === 'time') {
      customTimerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            completeSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (customTimerRef.current) clearInterval(customTimerRef.current);
    };
  }, [sessionStatus, mode, completeSession]);

  // History tracking ticker (runs every 2 seconds)
  const startIntervalHistory = useCallback(() => {
    if (historyIntervalRef.current) clearInterval(historyIntervalRef.current);
    
    historyIntervalRef.current = setInterval(() => {
      if (!startTimeRef.current) return;
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      if (elapsed <= 0) return;

      setCorrectChars((currentCorrect) => {
        setTotalTypedChars((currentTotal) => {
          setErrorCount((currentErrors) => {
            const tempWpm = calculateWPM(currentCorrect, elapsed);
            const tempRaw = calculateRawWPM(currentTotal, elapsed);

            setWpmHistory((prev) => [
              ...prev,
              {
                time: Math.round(elapsed),
                wpm: tempWpm,
                rawWpm: tempRaw,
                errors: currentErrors
              }
            ]);
            return currentErrors;
          });
          return currentTotal;
        });
        return currentCorrect;
      });
    }, 2000);
  }, []);

  // Process key strokes
  const handleKeyDown = useCallback((key: string) => {
    if (sessionStatus === 'completed') return;

    // Start test on first key press
    if (sessionStatus === 'idle') {
      setSessionStatus('running');
      startTimeRef.current = Date.now();
      lastKeyTimeRef.current = Date.now();
      startIntervalHistory();
    }

    const elapsedTotal = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 0.1;
    const nowStamp = Date.now();
    const isSpecialModifier = key === 'Shift' || key === 'Control' || key === 'Alt' || key === 'Meta' || key === 'Fn' || key === 'CapsLock';
    if (isSpecialModifier) return;

    // Track response speed for this key if we had a prior keypress in this run
    if (lastKeyTimeRef.current) {
      const responseTime = nowStamp - lastKeyTimeRef.current;
      if (responseTime < 1500) { // filter out long breaks/pauses
        setSlowKeys(prev => {
          const currentAvg = prev[key] || 0;
          return {
            ...prev,
            [key]: currentAvg === 0 ? responseTime : Math.round((currentAvg + responseTime) / 2)
          };
        });
      }
    }
    lastKeyTimeRef.current = nowStamp;

    // HANDLE BACKSPACE
    if (key === 'Backspace') {
      if (currentCharIndex === 0 && currentWordIndex === 0) {
        return; // Nothing to erase
      }

      setWords((prevWords) => {
        const nextWords = [...prevWords];
        const activeWord = nextWords[currentWordIndex];

        if (currentCharIndex > 0) {
          // erase within current word
          const prevCharIdx = currentCharIndex - 1;
          const prevChar = activeWord.chars[prevCharIdx];

          // If erasing an extra character
          if (prevChar.status === 'extra') {
            activeWord.chars.pop(); // remove extra
          } else {
            prevChar.status = 'pending';
          }

          setCurrentCharIndex(prevCharIdx);
        } else {
          // move to previous word
          const prevWordIdx = currentWordIndex - 1;
          const prevWord = nextWords[prevWordIdx];

          // Backward check: Only allow moving back if previously completed word had errors
          const hasErrors = prevWord.chars.some(c => c.status === 'incorrect' || c.status === 'extra');
          if (hasErrors) {
            prevWord.status = 'active';
            activeWord.status = 'pending';
            setCurrentWordIndex(prevWordIdx);
            setCurrentCharIndex(prevWord.chars.length);
          }
        }
        return nextWords;
      });

      playTypingSound(soundType, soundVolume);
      return;
    }

    // HANDLE SPACE
    if (key === ' ') {
      // Complete current word and advance
      setWords((prevWords) => {
        const nextWords = [...prevWords];
        const activeWord = nextWords[currentWordIndex];

        // Mark any remaining characters in the skipped words as missed
        activeWord.chars.forEach((c, idx) => {
          if (c.status === 'pending') {
            c.status = 'incorrect';
          }
        });

        // Determine word overall state
        const wordHasErrors = activeWord.chars.some((c) => c.status === 'incorrect' || c.status === 'extra');
        activeWord.status = wordHasErrors ? 'error' : 'complete';

        // Check if this is the final word
        if (currentWordIndex >= nextWords.length - 1) {
          completeSession();
        } else {
          // Advance index
          const nextWordIdx = currentWordIndex + 1;
          nextWords[nextWordIdx].status = 'active';
          setCurrentWordIndex(nextWordIdx);
          setCurrentCharIndex(0);
        }

        return nextWords;
      });

      // Track correct space character for metrics
      setCorrectChars((c) => c + 1);
      setTotalTypedChars((t) => t + 1);
      playTypingSound(soundType, soundVolume);
      return;
    }

    // HANDLE NORMAL CHARACTER INPUTS
    setWords((prevWords) => {
      const nextWords = [...prevWords];
      const activeWord = nextWords[currentWordIndex];
      const expectedChar = activeWord.chars[currentCharIndex];

      if (currentCharIndex < activeWord.chars.length) {
        // Standard index typing
        const isMatched = key === expectedChar.char;
        
        if (isMatched) {
          expectedChar.status = 'correct';
          setCorrectChars((c) => c + 1);
          playTypingSound(soundType, soundVolume);
        } else {
          expectedChar.status = 'incorrect';
          setErrorCount((e) => e + 1);
          setErrorByChar((prev) => ({
            ...prev,
            [expectedChar.char]: (prev[expectedChar.char] || 0) + 1
          }));

          // Strict difficulty check: fail instantly on error
          if (difficulty === 'strict') {
            playTypingSound('beep', soundVolume);
          } else if (difficulty === 'master') {
            // Master level fails session immediately on any error
            completeSession();
            playTypingSound('beep', soundVolume);
            return prevWords;
          } else {
            playTypingSound('beep', soundVolume * 0.8 || 0.4);
          }
        }
        
        const nextCharIdx = currentCharIndex + 1;
        setCurrentCharIndex(nextCharIdx);

        // Check if word is completed and user just typed the last word character
        const isFinalWord = currentWordIndex === nextWords.length - 1;
        const isFinalChar = nextCharIdx === activeWord.chars.length;
        if (isFinalWord && isFinalChar) {
          activeWord.status = 'complete';
          completeSession();
        }

      } else {
        // Extra characters input limit
        if (activeWord.chars.length < 20) {
          activeWord.chars.push({
            char: key,
            status: 'extra'
          });
          setErrorCount((e) => e + 1);
          setCurrentCharIndex((c) => c + 1);
          playTypingSound('beep', soundVolume);
        }
      }

      setTotalTypedChars((t) => t + 1);
      return nextWords;
    });

  }, [
    sessionStatus,
    currentWordIndex,
    currentCharIndex,
    duration,
    mode,
    difficulty,
    soundType,
    soundVolume,
    startIntervalHistory,
    completeSession
  ]);

  // Aggregate current stats
  const getStats = useCallback((): TypingStats => {
    const elapsed = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 0;
    
    // Fallback: search words directly
    let correct = 0;
    let incorrect = 0;
    let extra = 0;
    let total = 0;
    let missed = 0;

    words.forEach(w => {
      w.chars.forEach(c => {
        if (c.status === 'correct') {
          correct++;
          total++;
        } else if (c.status === 'incorrect') {
          incorrect++;
          total++;
        } else if (c.status === 'extra') {
          extra++;
          total++;
        } else if (w.status === 'complete' && c.status === 'pending') {
          missed++;
        }
      });
    });

    const elapsedSeconds = sessionStatus === 'completed' 
      ? (mode === 'time' ? duration - timeLeft : elapsed) 
      : elapsed;

    return {
      wpm: calculateWPM(correct, elapsedSeconds),
      rawWpm: calculateRawWPM(total, elapsedSeconds),
      accuracy: calculateAccuracy(correct, total),
      consistency: calculateConsistency(wpmHistory),
      correctChars: correct,
      incorrectChars: incorrect,
      extraChars: extra,
      missedChars: missed,
      time: Math.round(elapsedSeconds),
      errors: errorCount
    };
  }, [words, sessionStatus, mode, duration, timeLeft, errorCount, wpmHistory]);

  return {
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
  };
}
