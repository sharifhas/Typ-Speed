/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WpmHistoryPoint } from '../types';

/**
 * Calculates net Words Per Minute (WPM).
 * Formula: (Correct characters / 5) / (Minutes elapsed)
 */
export function calculateWPM(correctChars: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 0) return 0;
  const wpm = (correctChars / 5) / (elapsedSeconds / 60);
  return Math.max(0, Math.round(wpm));
}

/**
 * Calculates raw Words Per Minute (WPM) without penalty for errors.
 * Formula: (Total characters entered / 5) / (Minutes elapsed)
 */
export function calculateRawWPM(totalChars: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 0) return 0;
  const rawWpm = (totalChars / 5) / (elapsedSeconds / 60);
  return Math.max(0, Math.round(rawWpm));
}

/**
 * Calculates typing accuracy percentage.
 * Formula: (Correct characters / Total typed characters) * 100
 */
export function calculateAccuracy(correctChars: number, totalChars: number): number {
  if (totalChars <= 0) return 100;
  const accuracy = (correctChars / totalChars) * 100;
  return Math.min(100, Math.max(0, Math.round(accuracy * 10) / 10));
}

/**
 * Calculates consistency as a percentage based on coefficient of variation.
 * Formula: 100 - (Standard Deviation of WPM / Mean of WPM) * 100
 */
export function calculateConsistency(wpmHistory: WpmHistoryPoint[]): number {
  if (wpmHistory.length < 2) return 100;
  
  const values = wpmHistory.map(h => h.wpm);
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / values.length;
  
  if (mean <= 0) return 100;
  
  const varianceSum = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0);
  const variance = varianceSum / values.length;
  const stdDev = Math.sqrt(variance);
  
  const cv = (stdDev / mean) * 100; // Coefficient of variation
  const consistency = 100 - cv;
  
  return Math.min(100, Math.max(0, Math.round(consistency)));
}

/**
 * Standard utility for playing keyboard feedback clicking sounds
 */
export function playTypingSound(type: 'click' | 'beep' | 'off', volume: number = 0.5) {
  if (type === 'off' || volume <= 0) return;
  
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    if (type === 'click') {
      // Simulate classic mechanical switch bottom-out key click
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.05);
      
      gain.gain.setValueAtTime(volume * 0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } else if (type === 'beep') {
      // Low audio buzz warning for typos
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, ctx.currentTime);
      
      gain.gain.setValueAtTime(volume * 0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.16);
    }
  } catch (err) {
    // Fail silently if audio context is blocked
  }
}

/**
 * Premium success sound effect: a cheerful dual tone harmonies
 */
export function playSuccessSound(volume: number = 0.5) {
  if (volume <= 0) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = ctx.currentTime;
    
    const playTone = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(volume * 0.15, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    playTone(523.25, now, 0.12); // C5
    playTone(659.25, now + 0.08, 0.22); // E5
  } catch {
    // block safe
  }
}

/**
 * Premium achievement unlocked sound effect: sparkling laser sweeps
 */
export function playAchievementSound(volume: number = 0.5) {
  if (volume <= 0) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.3); // D6 sweep
    
    gain.gain.setValueAtTime(volume * 0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(now + 0.37);
  } catch {
    // block safe
  }
}

/**
 * Epic level / rank progression upgrade chime: multi-chord progression arpeggio
 */
export function playLevelUpSound(volume: number = 0.5) {
  if (volume <= 0) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = ctx.currentTime;
    
    const playTone = (freq: number, start: number, duration: number, type: 'sine' | 'triangle' = 'triangle') => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(volume * 0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    // Ascending arpeggio chord run (C major triad layout sequence)
    playTone(261.63, now, 0.15); // C4
    playTone(329.63, now + 0.08, 0.15); // E4
    playTone(392.00, now + 0.16, 0.15); // G4
    playTone(523.25, now + 0.24, 0.35, 'sine'); // C5 sweet sustain
  } catch {
    // block safe
  }
}

/**
 * Word Complete: micro chime
 */
export function playWordCompleteChime(volume: number = 0.5) {
  if (volume <= 0) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now); // A5 high note chimes
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.08); // micro swell

    gain.gain.setValueAtTime(volume * 0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(now + 0.15);
  } catch {
    // block safe
  }
}

/**
 * Race Start Beep: short warning block countdown
 */
export function playRaceStartBeep(volume: number = 0.5, highPitch: boolean = false) {
  if (volume <= 0) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(highPitch ? 880 : 440, now);

    gain.gain.setValueAtTime(volume * 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(now + 0.18);
  } catch {}
}

/**
 * Race Winner Fanfare: triumph brass chords play-out
 */
export function playRaceWinnerFanfare(volume: number = 0.5) {
  if (volume <= 0) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = ctx.currentTime;
    
    const playTriumphantNote = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth'; // brassy timbre
      osc.frequency.setValueAtTime(freq, start);
      
      // Low pass filter to make it warmer
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, start);

      gain.gain.setValueAtTime(volume * 0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    // Upbeat fanfare arpeggio chords
    playTriumphantNote(523.25, now, 0.12); // C5
    playTriumphantNote(659.25, now + 0.10, 0.12); // E5
    playTriumphantNote(783.99, now + 0.20, 0.12); // G5
    playTriumphantNote(1046.50, now + 0.30, 0.40); // C6 power sustain
  } catch {}
}

/**
 * Race Loss: gentle defeat descending tone
 */
export function playRaceLossTone(volume: number = 0.5) {
  if (volume <= 0) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(293.66, now); // D4
    osc.frequency.exponentialRampToValueAtTime(146.83, now + 0.4); // Slide down to D3

    gain.gain.setValueAtTime(volume * 0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(now + 0.5);
  } catch {}
}

