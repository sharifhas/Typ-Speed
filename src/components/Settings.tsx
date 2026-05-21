/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Volume2, VolumeX, Eye, EyeOff, Check, RotateCcw } from 'lucide-react';
import { UserSettings } from '../types';

interface SettingsProps {
  settings: UserSettings;
  onUpdateSettings: (settings: Partial<UserSettings>) => void;
}

export default function Settings({ settings, onUpdateSettings }: SettingsProps) {
  const themes = [
    { id: 'dark', label: 'Cosmic (Dark)', bg: 'bg-[#0A0A0A]', text: 'text-[#ECECEC]', border: 'border-[#222222]' },
    { id: 'light', label: 'Linear (Light)', bg: 'bg-[#FAFAFA]', text: 'text-[#111111]', border: 'border-gray-200' },
    { id: 'retro', label: 'Terminal Retro', bg: 'bg-[#0D1B0E]', text: 'text-[#4AF626]', border: 'border-[#1b3d1b]' },
    { id: 'nord', label: 'Nordic Frost', bg: 'bg-[#2E3440]', text: 'text-[#D8DEE9]', border: 'border-[#434C5E]' }
  ];

  const cursorStyles = [
    { id: 'line', label: 'Vertical Line (|)' },
    { id: 'block', label: 'Terminal Block (█)' },
    { id: 'underline', label: 'Underline (_)' },
    { id: 'off', label: 'Hidden (Off)' }
  ];

  const soundTypes = [
    { id: 'click', label: 'Mechanical Click' },
    { id: 'beep', label: 'Warning Buzz' },
    { id: 'off', label: 'Silent Mode' }
  ];

  const difficulties = [
    { id: 'normal', label: 'Normal', desc: 'Allows typos, stats penalized.' },
    { id: 'strict', label: 'Strict (Instant Beep)', desc: 'Instant failure notification on errors.' },
    { id: 'master', label: 'Sudden Death', desc: 'Session cancels immediately on a single typo.' }
  ];

  const handleReset = () => {
    onUpdateSettings({
      language: 'english',
      theme: 'dark',
      soundVolume: 0.5,
      soundType: 'click',
      cursorStyle: 'line',
      difficulty: 'normal',
      liveStats: true
    });
  };

  return (
    <div id="settings-view" className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Page Header */}
      <div id="settings-header" className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-neutral-900 pb-5">
        <div>
          <h2 className="font-sans text-2xl font-bold tracking-tight text-white sm:text-3xl">Settings</h2>
          <p className="mt-1 text-sm text-[#666666]">Customize your typing experience, interface themes, and audio feedback loops.</p>
        </div>
        <button
          onClick={handleReset}
          className="mt-4 flex items-center justify-center space-x-1.5 rounded-lg border border-[#222222] px-3.5 py-1.5 text-xs font-medium text-[#ECECEC] hover:bg-neutral-900 transition sm:mt-0"
        >
          <RotateCcw size={12} />
          <span>Reset Defaults</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Visual Appearance Column */}
        <div className="space-y-6">
          {/* Theme Selector */}
          <div className="rounded-xl border border-[#222222] bg-[#111111] p-5">
            <h3 className="font-sans text-sm font-semibold text-white">Visual Themes</h3>
            <p className="mb-4 text-xs text-[#666666]">Choose an theme that fits your workflow environment.</p>
            <div className="grid grid-cols-2 gap-3">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onUpdateSettings({ theme: t.id as any })}
                  className={`relative flex flex-col justify-between h-20 rounded-lg p-3 text-left transition border ${
                    settings.theme === t.id
                      ? 'border-[#E2B714] bg-neutral-900/60'
                      : 'border-[#222222] hover:border-neutral-700 bg-neutral-950/40'
                  }`}
                >
                  <span className="text-xs font-medium text-white">{t.label}</span>
                  <div className="flex space-x-1.5 mt-2">
                    <div className={`h-4 w-4 rounded-full ${t.bg} border ${t.border}`} />
                    <div className="h-4 flex-1 rounded bg-[#111111] border border-[#222222] px-1 flex items-center justify-center">
                      <span className={`text-[8px] font-mono ${t.text}`}>abc</span>
                    </div>
                  </div>
                  {settings.theme === t.id && (
                    <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#E2B714] text-black">
                      <Check size={10} />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Cursor Configuration */}
          <div className="rounded-xl border border-[#222222] bg-[#111111] p-5">
            <h3 className="font-sans text-sm font-semibold text-white">Cursor Indicators</h3>
            <p className="mb-4 text-xs text-[#666666]">Change the visual presence of the cursor inside the word canvas.</p>
            <div className="grid grid-cols-2 gap-2">
              {cursorStyles.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onUpdateSettings({ cursorStyle: c.id as any })}
                  className={`flex items-center justify-between rounded-lg border px-4 py-2.5 text-left text-xs font-medium transition ${
                    settings.cursorStyle === c.id
                      ? 'border-[#E2B714] bg-neutral-900/60 text-[#E2B714]'
                      : 'border-[#222222] text-[#666666] hover:border-neutral-700 hover:text-white'
                  }`}
                >
                  <span>{c.label}</span>
                  {settings.cursorStyle === c.id && <Check size={12} />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Audio & Mechanics Column */}
        <div className="space-y-6">
          {/* Sound & Volumes */}
          <div className="rounded-xl border border-[#222222] bg-[#111111] p-5">
            <h3 className="font-sans text-sm font-semibold text-white">Keyboard Audio Feedback</h3>
            <p className="mb-4 text-xs text-[#666666]">Select the audio sound clicked when pressing correct or wrong keys.</p>
            
            {/* Audio volume slider */}
            <div className="flex items-center space-x-4 mb-5 bg-[#0A0A0A]/60 p-3 rounded-lg border border-[#222222]">
              <button
                onClick={() => onUpdateSettings({ soundVolume: settings.soundVolume > 0 ? 0 : 0.5 })}
                className="text-[#666666] hover:text-white transition"
              >
                {settings.soundVolume > 0 ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.soundVolume}
                onChange={(e) => onUpdateSettings({ soundVolume: parseFloat(e.target.value) })}
                className="w-full h-1.5 rounded-full bg-neutral-800 accent-[#E2B714] cursor-pointer"
              />
              <span className="font-mono text-xs text-[#666666] min-w-[24px] text-right">
                {Math.round(settings.soundVolume * 100)}%
              </span>
            </div>

            {/* Audio Types */}
            <div className="space-y-2">
              {soundTypes.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onUpdateSettings({ soundType: s.id as any })}
                  className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-xs font-medium transition ${
                    settings.soundType === s.id
                      ? 'border-[#E2B714] bg-neutral-900/40 text-[#E2B714]'
                      : 'border-[#222222] text-[#ECECEC] hover:border-neutral-700'
                  }`}
                >
                  <span>{s.label}</span>
                  {settings.soundType === s.id && <Check size={12} />}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Modes */}
          <div className="rounded-xl border border-[#222222] bg-[#111111] p-5">
            <h3 className="font-sans text-sm font-semibold text-white">Difficulty Modes</h3>
            <p className="mb-4 text-xs text-[#666666]">Adhere strictly to accuracy parameters with higher level rules.</p>
            <div className="space-y-2">
              {difficulties.map((d) => (
                <button
                  key={d.id}
                  onClick={() => onUpdateSettings({ difficulty: d.id as any })}
                  className={`flex flex-col w-full text-left rounded-lg border p-3 transition ${
                    settings.difficulty === d.id
                      ? 'border-[#E2B714] bg-neutral-900/40 text-[#E2B714]'
                      : 'border-[#222222] hover:border-neutral-700 text-[#666666] hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between font-sans text-xs font-semibold">
                    <span>{d.label}</span>
                    {settings.difficulty === d.id && <Check size={12} />}
                  </div>
                  <span className="mt-1 font-mono text-[10px] uppercase text-[#666666]">
                    {d.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Live Statistics toggles */}
          <div className="rounded-xl border border-[#222222] bg-[#111111] px-5 py-4 flex items-center justify-between">
            <div>
              <h3 className="font-sans text-sm font-semibold text-white">Live Speed Graph / Stats</h3>
              <p className="text-[11px] text-[#666666]">Show real-time typing indicators in the middle of typing runs.</p>
            </div>
            <button
              onClick={() => onUpdateSettings({ liveStats: !settings.liveStats })}
              className={`flex items-center justify-center p-2 rounded-lg border transition ${
                settings.liveStats 
                  ? 'border-[#E2B714] bg-neutral-900 text-[#E2B714]' 
                  : 'border-[#222222] text-[#666666]'
              }`}
            >
              {settings.liveStats ? <Eye size={16} /> : <EyeOff size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
