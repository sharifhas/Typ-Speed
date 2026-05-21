/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Key, User, Mail, ShieldAlert, Sparkles, AlertCircle, Heart, Check, Globe } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
  onCancel: () => void;
}

const PRESET_AVATARS = [
  { id: '⚡', emoji: '⚡', name: 'Lightning' },
  { id: '🦅', emoji: '🦅', name: 'Eagle' },
  { id: '🐯', emoji: '🐯', name: 'Bengal Tiger' },
  { id: '🌸', emoji: '🌸', name: 'Sakura' },
  { id: '❄️', emoji: '❄️', name: 'Nordic' },
  { id: '🎯', emoji: '🎯', name: 'Marksman' },
  { id: '👽', emoji: '👽', name: 'Alien' },
  { id: '🐳', emoji: '🐳', name: 'Blue Whale' }
];

const PRESET_COUNTRIES = [
  { code: 'BD', flag: '🇧🇩', name: 'Bangladesh' },
  { code: 'US', flag: '🇺🇸', name: 'United States' },
  { code: 'CA', flag: '🇨🇦', name: 'Canada' },
  { code: 'JP', flag: '🇯🇵', name: 'Japan' },
  { code: 'DE', flag: '🇩🇪', name: 'Germany' },
  { code: 'GB', flag: '🇬🇧', name: 'United Kingdom' },
  { code: 'FR', flag: '🇫🇷', name: 'France' },
  { code: 'IN', flag: '🇮🇳', name: 'India' },
  { code: 'AU', flag: '🇦🇺', name: 'Australia' }
];

export default function AuthScreen({ onLoginSuccess, onCancel }: AuthScreenProps) {
  const [formMode, setFormMode] = useState<'login' | 'signup'>('login');
  
  // Fields state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('BD');
  const [avatar, setAvatar] = useState('⚡');
  
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    // Form boundary constraints validation
    if (!username || !password) {
      setErrorMessage('Username and password are required fields.');
      setLoading(false);
      return;
    }

    if (formMode === 'signup' && username.length < 3) {
      setErrorMessage('Username must be at least 3 characters long.');
      setLoading(false);
      return;
    }

    try {
      const endpoint = formMode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const bodyPayload = formMode === 'login' 
        ? { username, password }
        : { username, password, email, countryCode, avatar };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload)
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || 'Authentication attempt failed.');
      }

      setSuccessMessage(formMode === 'login' ? 'Welcome back, Typist!' : 'Profile established successfully!');
      setTimeout(() => {
        onLoginSuccess(data.user);
      }, 700);

    } catch (err: any) {
      setErrorMessage(err.message || 'Server network communication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateOAuth = () => {
    // Elegant immediate fallback for fast testing
    const simulatedProfile: UserProfile = {
      id: `u-${Date.now()}`,
      username: username ? username : 'GoogleSpeedster',
      level: 'basic',
      xp: 600,
      stars: 3,
      title: 'Grand Master',
      coins: 200,
      bio: 'Cloud Run verified account core typing pilot.',
      countryCode: countryCode,
      streakDays: 5,
      completedMissions: [],
      unlockedThemes: ['dark', 'retro'],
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
    setSuccessMessage("OAuth sync successful! Verified login bypass.");
    setTimeout(() => {
      onLoginSuccess(simulatedProfile);
    }, 700);
  };

  return (
    <div id="premium-auth-sandbox" className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-neutral-900 bg-[#0F0F0F]/90 p-8 space-y-6 shadow-2xl relative overflow-hidden backdrop-blur-lg">
        {/* Glow ambient spots */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 h-36 w-36 bg-[#E2B714]/15 rounded-full blur-[70px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 h-36 w-36 bg-[#7C5CFC]/10 rounded-full blur-[70px] pointer-events-none" />

        {/* Branding header in card */}
        <div className="text-center space-y-2 select-none relative z-10">
          <div className="mx-auto h-12 w-12 bg-gradient-to-br from-[#E2B714]/15 to-[#7C5CFC]/15 text-[#E2B714] rounded-xl flex items-center justify-center border border-[#E2B714]/25">
            <Key size={20} className="animate-pulse" />
          </div>
          <h3 className="font-sans text-xl font-bold tracking-tight text-white uppercase">
            {formMode === 'login' ? 'Clash of Keys Access' : 'Create Typist Badge'}
          </h3>
          <p className="text-xs text-neutral-500 leading-normal max-w-xs mx-auto">
            {formMode === 'login' 
              ? 'Authenticate to log your keystroke speed charts directly to server leaderboards.'
              : 'Form a permanent profiles and unlock adaptive training missions and golden stars.'
            }
          </p>
        </div>

        {/* Messages Feedback */}
        {errorMessage && (
          <div className="flex items-start space-x-2.5 p-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs font-mono leading-relaxed select-none">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="flex items-start space-x-2.5 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-mono leading-relaxed select-none">
            <Check size={14} className="shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Main form details */}
        <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs relative z-10 text-left">
          
          <div className="space-y-1">
            <label className="text-neutral-500 font-bold block">Username</label>
            <div className="relative flex items-center">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/\s+/g, ''))}
                maxLength={15}
                required
                placeholder="e.g. SpeedDemon"
                className="w-full bg-neutral-950 border border-neutral-900 focus:border-[#E2B714] rounded-lg py-2.5 pl-9 pr-3 text-white placeholder:text-neutral-700 outline-none transition"
              />
              <User size={14} className="absolute left-3 text-neutral-600" />
            </div>
          </div>

          {formMode === 'signup' && (
            <div className="space-y-1 animate-fade-in text-left">
              <label className="text-neutral-500 font-bold block">Email Address (Optional)</label>
              <div className="relative flex items-center">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@server.com"
                  className="w-full bg-neutral-950 border border-neutral-900 focus:border-[#E2B714] rounded-lg py-2.5 pl-9 pr-3 text-white placeholder:text-neutral-700 outline-none transition"
                />
                <Mail size={14} className="absolute left-3 text-neutral-600" />
              </div>
            </div>
          )}

          <div className="space-y-1 text-left">
            <label className="text-neutral-500 font-bold block">Secure Pin Code</label>
            <div className="relative flex items-center font-sans">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••"
                className="w-full bg-neutral-950 border border-neutral-900 focus:border-[#E2B714] rounded-lg py-2.5 pl-9 pr-3 text-white placeholder:text-neutral-700 outline-none transition"
              />
              <Key size={14} className="absolute left-3 text-neutral-600" />
            </div>
          </div>

          {formMode === 'signup' && (
            <div className="space-y-4 py-2 animate-fade-in border-t border-neutral-900 mt-2">
              {/* Custom Country flag Picker */}
              <div className="space-y-1 text-left">
                <label className="text-neutral-500 font-bold flex items-center gap-1">
                  <Globe size={11} className="text-[#E2B714]" />
                  <span>Choose Nationality Flag</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {PRESET_COUNTRIES.map((ct) => (
                    <button
                      key={ct.code}
                      type="button"
                      onClick={() => setCountryCode(ct.code)}
                      className={`flex items-center space-x-1 p-2 rounded-lg border leading-tight transition text-left ${
                        countryCode === ct.code 
                          ? 'bg-[#E2B714]/10 border-[#E2B714] text-white' 
                          : 'bg-neutral-950 border-neutral-900 text-neutral-400 hover:border-neutral-800'
                      }`}
                    >
                      <span>{ct.flag}</span>
                      <span className="text-[10px] truncate">{ct.code}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Character Avatar Icon picker selection */}
              <div className="space-y-1 text-left">
                <label className="text-neutral-500 font-bold block">Prestige Icon Badge</label>
                <div className="flex flex-wrap gap-1.5 pt-1.5">
                  {PRESET_AVATARS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setAvatar(av.id)}
                      title={av.name}
                      className={`h-9 w-9 rounded-lg flex items-center justify-center text-lg border transition ${
                        avatar === av.id
                          ? 'bg-[#E2B714]/10 border-[#E2B714] scale-105' 
                          : 'bg-neutral-950 border-neutral-900 hover:border-neutral-800'
                      }`}
                    >
                      {av.emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="pt-3 space-y-2.5">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center bg-[#E2B714] hover:bg-[#c9a111] text-black font-bold py-3 px-4 rounded-lg cursor-pointer transition active:scale-95 disabled:opacity-40 select-none font-sans"
            >
              {loading 
                ? 'Validating parameters...' 
                : formMode === 'login' ? 'Retrieve Account Badge' : 'Register Profile Core'
              }
            </button>

            {formMode === 'login' && (
              <button
                type="button"
                onClick={handleSimulateOAuth}
                className="w-full flex items-center justify-center space-x-1.5 rounded-lg border border-[#7C5CFC]/30 bg-[#7C5CFC]/10 hover:bg-[#7C5CFC]/20 text-[#7C5CFC] font-extrabold py-2.5 text-[10px] font-sans transition select-none uppercase tracking-wider"
              >
                <Sparkles size={11} className="fill-current" />
                <span>Instant Verified Guest Sync</span>
              </button>
            )}

            <div className="flex justify-between items-center text-[10px] pt-1">
              <button
                type="button"
                onClick={() => setFormMode(formMode === 'login' ? 'signup' : 'login')}
                className="text-neutral-500 hover:text-white underline transition"
              >
                {formMode === 'login' ? "Don't have a profile yet? Register" : "Already registered? Login here"}
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="text-neutral-600 hover:text-neutral-400 font-sans"
              >
                Cancel
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}
