/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Lock, 
  Keyboard, 
  ArrowRight, 
  Chrome, 
  Github, 
  ShieldCheck, 
  UserPlus, 
  Eye, 
  EyeOff, 
  Sparkles, 
  Check, 
  AlertTriangle, 
  Key, 
  RefreshCw,
  Clock
} from 'lucide-react';
import { UserProfile } from '../types';

interface AuthProps {
  onLogin: (user: UserProfile) => void;
}

const MOTIVATIONAL_QUOTES = [
  {
    text: "The split second you look down at the keys, your velocity breaks. Trust the nerve endpoints in your fingertips.",
    author: "Universal Touch Typing Manifesto"
  },
  {
    text: "শুদ্ধ টাইপিং কেবল গতি বাড়ায় না, এটি মনের গভীর মনোযোগ এবং একাগ্রতার প্রকাশ ঘটায়।",
    author: "বাংলা টাইপিং গাইড বুক"
  },
  {
    text: "Consistent rhythm generates flow state. Speed is merely a natural byproduct of relaxed accuracy.",
    author: "Gamified Typing Science"
  }
];

export default function Auth({ onLogin }: AuthProps) {
  const [activeTab, setActiveTab] = useState<'signin' | 'signup' | 'forgot' | 'otp'>('signin');
  
  // Form values
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  
  // UI States
  const [toast, setToast] = useState<{ type: 'error' | 'success', message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuoteIdx, setCurrentQuoteIdx] = useState(0);

  // Rotate motivational quotes gradually
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentQuoteIdx((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Password strength checker helper
  const getPasswordStrength = () => {
    if (!password) return { label: 'None', pct: 0, color: 'bg-neutral-800' };
    let score = 0;
    if (password.length >= 6) score += 20;
    if (password.length >= 10) score += 20;
    if (/[A-Z]/.test(password)) score += 20;
    if (/[0-9]/.test(password)) score += 20;
    if (/[^A-Za-z0-9]/.test(password)) score += 20;

    if (score <= 40) return { label: 'Weak', pct: 40, color: 'bg-rose-500' };
    if (score <= 80) return { label: 'Good', pct: 75, color: 'bg-amber-400' };
    return { label: 'Elite Strength', pct: 100, color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength();

  // Show Toast helper
  const triggerToast = (type: 'error' | 'success', msg: string) => {
    setToast({ type, message: msg });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Main login/signup handleSubmit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'forgot') {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        triggerToast('success', 'OTP code successfully dispatched to ' + email);
        setActiveTab('otp');
      }, 1200);
      return;
    }

    if (activeTab === 'signup' && !username) {
      triggerToast('error', 'Username is required for profile initialization.');
      return;
    }

    if (!email || !password) {
      triggerToast('error', 'Valid credentials must be supplied.');
      return;
    }

    setIsLoading(true);
    
    // Simulate high-fidelity loading sequences
    setTimeout(() => {
      setIsLoading(false);
      const chosenName = activeTab === 'signin' ? email.split('@')[0] : username;
      onLogin({
        id: 'u-' + Math.random().toString(36).substr(2, 9),
        username: chosenName,
        level: 'beginner',
        xp: 15,
        stars: 1,
        title: 'Beginner',
        coins: 100,
        bio: 'Aspiring typing champion mapping out home rows muscle memory.',
        countryCode: Math.random() > 0.4 ? 'BD' : 'US',
        streakDays: 1,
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
      });
    }, 1500);
  };

  // Google/Github instant mock-logins
  const triggerSocialAuth = (provider: 'google' | 'github') => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLogin({
        id: 'u-auth-' + provider,
        username: provider === 'google' ? 'GooglePilot' : 'GitHacker',
        level: 'basic',
        xp: 180,
        stars: 2,
        title: 'Skilled',
        coins: 350,
        bio: `Authenticated securely via ${provider}. Keen on accuracy and consistency.`,
        countryCode: 'BD',
        streakDays: 3,
        completedMissions: [],
        unlockedThemes: ['dark', 'retro'],
        createdAt: new Date().toISOString(),
        settings: {
          language: 'bangla',
          theme: 'dark',
          soundVolume: 0.5,
          soundType: 'click',
          cursorStyle: 'line',
          difficulty: 'normal',
          liveStats: true
        }
      });
    }, 1200);
  };

  // OTP single digit handler
  const handleOtpChange = (val: string, index: number) => {
    if (isNaN(Number(val))) return;
    const nextCode = [...otpCode];
    nextCode[index] = val.substring(val.length - 1);
    setOtpCode(nextCode);

    // Auto-focus next input box
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredCode = otpCode.join('');
    if (enteredCode.length < 6) {
      triggerToast('error', 'All six security digits must be supplied.');
      return;
    }
    
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      triggerToast('success', 'Security codes verified. Complete password resetting.');
      setActiveTab('signin');
    }, 1400);
  };

  return (
    <div id="auth-premium-portal" className="flex-1 min-h-[calc(100vh-64px)] grid grid-cols-1 lg:grid-cols-2 bg-[#090909] text-white overflow-hidden relative">
      
      {/* Floating Spark particles in background of auth container */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute w-[2px] h-[2px] bg-[#E2B714] rounded-full top-[12%] left-[45%] animate-ping" />
        <div className="absolute w-[3px] h-[3px] bg-[#7C5CFC] rounded-full top-[52%] left-[85%] animate-pulse" />
        <div className="absolute w-[2px] h-[2px] bg-[#E2B714] rounded-full top-[78%] left-[22%] animate-ping" />
      </div>

      {/* LEFT SIDE PANEL: Visual Illustration, floating letters & motivational quotes */}
      <div id="auth-visual-space" className="hidden lg:flex flex-col justify-between bg-gradient-to-[#090909] p-12 border-r border-neutral-900 overflow-hidden relative select-none">
        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(34,34,34,0.15)_1px,transparent_1px),linear-gradient(to_right,rgba(34,34,34,0.15)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
        <div className="absolute top-[20%] left-[10%] h-48 w-48 bg-[#7C5CFC]/10 rounded-full blur-[90px]" />
        <div className="absolute bottom-[20%] right-[10%] h-48 w-48 bg-[#E2B714]/5 rounded-full blur-[90px]" />

        {/* Floating Letters Vector Art */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10 opacity-30">
          <div className="absolute top-[15%] left-[15%] font-mono text-[5rem] font-bold text-neutral-800 animate-pulse">A</div>
          <div className="absolute top-[32%] right-[22%] font-mono text-[3.5rem] font-medium text-neutral-800">S</div>
          <div className="absolute bottom-[40%] left-[25%] font-mono text-[4rem] font-light text-neutral-800">D</div>
          <div className="absolute bottom-[25%] right-[15%] font-mono text-[6rem] font-bold text-neutral-800 animate-pulse">F</div>
          <div className="absolute top-[48%] left-[48%] font-sans text-[2.8rem] text-neutral-800">ক</div>
          <div className="absolute bottom-[15%] left-[50%] font-sans text-[3rem] text-neutral-800">খ</div>
        </div>

        {/* Top Header Label */}
        <div className="relative z-25 flex items-center space-x-2.5">
          <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-[#E2B714] to-[#7C5CFC] p-0.5 shadow-md shadow-[#E2B714]/10">
            <div className="h-full w-full bg-[#0C0C0C] rounded-md flex items-center justify-center text-[#E2B714]">
              <Keyboard size={16} />
            </div>
          </div>
          <span className="font-sans font-bold text-base tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">TYP Speed</span>
          <span className="border border-[#7C5CFC]/30 bg-[#7C5CFC]/10 text-[#7C5CFC]/90 rounded-full px-2 py-0.2 text-[8px] font-mono tracking-wider uppercase">PREMIUM SaaS</span>
        </div>

        {/* Realistic Desktop Illustration mock */}
        <div className="relative z-25 my-auto max-w-md mx-auto space-y-6">
          <div className="p-1 rounded-2xl bg-gradient-to-b from-[#222222] to-transparent border border-white/5 shadow-2xl bg-black/60 backdrop-blur-xl">
            <div className="p-4 rounded-xl space-y-2.5">
              <div className="flex items-center space-x-1.5 pb-2.5 border-b border-neutral-900">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="font-mono text-[9px] text-[#555] ml-2">TYP-SPEED-SECURE-SHELL.EXE</span>
              </div>
              <div className="py-2.5 space-y-2">
                <p className="font-mono text-[10px] text-emerald-400 leading-relaxed">$ typing-system --audit-status</p>
                <div className="border border-neutral-800 bg-black/40 p-3 rounded-lg font-mono text-[9px] text-neutral-400 space-y-1">
                  <p className="text-white">✓ ACCURACY PRE-SET MODE: 99.1%</p>
                  <p>✓ LIVE AUDIOPHENE METRONE: ONLINE</p>
                  <p className="text-[#E2B714]">✓ NEXT RANK ELIGIBILITY: expert (+240 XP NEEDED)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center font-sans">
            <p className="text-neutral-500 text-[10px] uppercase tracking-wider mb-1 font-bold">Elite Typist Tips</p>
            <h3 className="text-white text-md font-semibold tracking-tight">Systematic Finger Space Mapping</h3>
          </div>
        </div>

        {/* Rotating Quotes area */}
        <div className="relative z-25 max-w-md mx-auto border-t border-neutral-900 pt-6">
          <p className="text-[#a0a0a0] italic text-xs leading-relaxed min-h-[50px] transition-all duration-300">
            "{MOTIVATIONAL_QUOTES[currentQuoteIdx].text}"
          </p>
          <p className="text-[10px] uppercase font-bold text-[#E2B714] tracking-wider mt-2.5">
            — {MOTIVATIONAL_QUOTES[currentQuoteIdx].author}
          </p>
        </div>
      </div>

      {/* RIGHT SIDE PANEL: Authentication Form cards */}
      <div id="auth-panel" className="flex items-center justify-center p-6 md:p-12 z-25 relative bg-[#090909]">
        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center animate-fade-in">
            <div className="relative flex items-center justify-center mb-4">
              <RefreshCw size={36} className="text-[#E2B714] animate-spin" />
              <Keyboard size={16} className="absolute text-[#7C5CFC]" />
            </div>
            <p className="text-xs font-mono text-neutral-400 uppercase tracking-widest animate-pulse">Syncing Secure Token Sessions...</p>
          </div>
        )}

        {/* Form Container */}
        <div className="w-full max-w-sm space-y-6">
          
          {/* Main Title heading */}
          <div>
            <h1 className="font-sans text-xl font-bold text-white tracking-tight sm:text-2xl">
              {activeTab === 'signin' && 'Welcome Back, Champion'}
              {activeTab === 'signup' && 'Launch Your Typer Legacy'}
              {activeTab === 'forgot' && 'Account Restoration Security'}
              {activeTab === 'otp' && 'Verify Authentication OTP'}
            </h1>
            <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed">
              {activeTab === 'signin' && 'Enter your security keys to continue syncing precision statistics.'}
              {activeTab === 'signup' && 'Create your permanent global typist profile. It takes under 30 seconds.'}
              {activeTab === 'forgot' && 'Supply your email address to receive custom restoration security codes.'}
              {activeTab === 'otp' && 'Enter the 6-digit verification code dispatched to your mailbox.'}
            </p>
          </div>

          {/* Toast Notification alert */}
          {toast && (
            <div className={`p-3 rounded-lg flex items-center space-x-2 border text-xs leading-normal animate-fade-in ${
              toast.type === 'error' 
                ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            }`}>
              {toast.type === 'error' ? <AlertTriangle size={14} /> : <Check size={14} />}
              <span>{toast.message}</span>
            </div>
          )}

          {/* Tab switches for Signin vs Signup */}
          {(activeTab === 'signin' || activeTab === 'signup') && (
            <div className="flex border-b border-neutral-900 pb-1">
              <button
                onClick={() => { setActiveTab('signin'); setPassword(''); }}
                className={`font-sans text-xs font-semibold pb-2.5 px-4 transition-all relative ${
                  activeTab === 'signin' 
                    ? 'text-[#E2B714]' 
                    : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                Sign In
                {activeTab === 'signin' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E2B714]" />
                )}
              </button>
              <button
                onClick={() => { setActiveTab('signup'); setPassword(''); }}
                className={`font-sans text-xs font-semibold pb-2.5 px-4 transition-all relative ${
                  activeTab === 'signup' 
                    ? 'text-[#E2B714]' 
                    : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                Create Profile
                {activeTab === 'signup' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E2B714]" />
                )}
              </button>
            </div>
          )}

          {/* INPUT FORM SCHEMES */}
          {activeTab !== 'otp' ? (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
              
              {/* Username for Register */}
              {activeTab === 'signup' && (
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <label className="text-neutral-400 font-medium font-sans">Username</label>
                    <span className="text-[10px] text-neutral-600 font-mono">Alphabets & Numbers only</span>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="e.g. keymaster_99"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.replace(/[^A-Za-z0-9_]/g, ''))}
                      className="w-full bg-[#111] border border-[#222] rounded-lg p-3 text-white outline-none focus:border-[#E2B714] font-mono text-xs transition duration-150"
                    />
                  </div>
                </div>
              )}

              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-neutral-400 font-medium font-sans">Email Address</label>
                <div className="relative flex items-center">
                  <input
                    type="email"
                    required
                    placeholder="champion@typspeed.net"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] rounded-lg p-3 pl-9 text-white outline-none focus:border-[#E2B714] font-mono text-xs transition duration-150"
                  />
                  <Mail size={13} className="absolute left-3 text-neutral-600" />
                </div>
              </div>

              {/* Password */}
              {activeTab !== 'forgot' && (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center bg-transparent">
                    <label className="text-neutral-400 font-medium font-sans">Security Password</label>
                    {activeTab === 'signin' && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('forgot')}
                        className="text-[10px] font-sans font-medium text-neutral-500 hover:text-white transition"
                      >
                        Reset credentials?
                      </button>
                    )}
                  </div>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder={activeTab === 'signup' ? "At least 6 characters" : "••••••••"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#111] border border-[#222] rounded-lg p-3 px-9 text-white outline-none focus:border-[#E2B714] font-mono text-xs transition duration-150"
                    />
                    <Lock size={13} className="absolute left-3 text-neutral-600" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 p-1 hover:text-white text-neutral-500 transition"
                    >
                      {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                  </div>

                  {/* Password Strength indicator */}
                  {activeTab === 'signup' && password && (
                    <div className="pt-1.5 space-y-1">
                      <div className="flex justify-between text-[10px] text-neutral-500 font-mono">
                        <span>Strength Check:</span>
                        <span className="font-bold text-neutral-300">{strength.label}</span>
                      </div>
                      <div className="h-1 w-full bg-neutral-900 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                          style={{ width: `${strength.pct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Remember Me box */}
              {activeTab === 'signin' && (
                <div className="flex items-center space-x-2 pt-0.5 select-none">
                  <input
                    type="checkbox"
                    id="remember-checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded bg-neutral-900 border-[#222] Accent-[#E2B714] text-[#E2B714] transition cursor-pointer"
                  />
                  <label htmlFor="remember-checkbox" className="text-[11px] text-neutral-400 font-medium cursor-pointer">
                    Stay logged-in on this browser
                  </label>
                </div>
              )}

              {/* Submit triggers button */}
              <button
                type="submit"
                className="w-full flex items-center justify-center space-x-1.5 bg-[#E2B714] hover:bg-[#c9a111] text-black font-semibold text-xs py-3 rounded-lg active:scale-95 transition-all shadow-md shadow-[#E2B714]/5"
              >
                <span>
                  {activeTab === 'signin' && 'Authenticate Profile'}
                  {activeTab === 'signup' && 'Establish Space Capsule'}
                  {activeTab === 'forgot' && 'Send Security OTP'}
                </span>
                <ArrowRight size={13} />
              </button>
            </form>
          ) : (
            
            /* OTP VERIFICATION SCHEME */
            <form onSubmit={handleVerifyOtp} className="space-y-6 text-xs font-sans">
              <div className="space-y-2">
                <label className="text-neutral-400 font-medium block text-center pb-1">One Time Security Digit Pass</label>
                <div className="flex justify-between gap-2 max-w-xs mx-auto">
                  {otpCode.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`otp-input-${idx}`}
                      type="text"
                      required
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(e.target.value, idx)}
                      className="w-10 h-11 bg-[#111] border border-[#222] rounded-lg text-center text-white text-sm font-bold font-mono outline-none focus:border-[#E2B714] transition focus:scale-105"
                    />
                  ))}
                </div>
              </div>

              <div id="otp-timer-box" className="flex items-center justify-center space-x-1 text-[10px] font-mono text-neutral-500">
                <Clock size={11} />
                <span>Codes valid for 04:59s</span>
              </div>

              <div className="space-y-2">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center space-x-1.5 bg-[#E2B714] hover:bg-[#c9a111] text-black font-semibold text-xs py-3 rounded-lg active:scale-95 transition-all"
                >
                  <span>Authorize OTP Code</span>
                  <ShieldCheck size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveTab('forgot'); setOtpCode(['','','','','','']); }}
                  className="w-full flex items-center justify-center text-[11px] font-medium text-neutral-500 hover:text-white py-1.5 transition"
                >
                  Resend another mail digits
                </button>
              </div>
            </form>
          )}

          {/* Social Auth Separator only when not doing OTP */}
          {activeTab !== 'otp' && (
            <>
              <div className="relative my-4 flex items-center justify-center select-none font-mono">
                <div className="flex-grow border-t border-neutral-900" />
                <span className="flex-shrink mx-3 text-[9px] text-neutral-600 uppercase">secure federation integration</span>
                <div className="flex-grow border-t border-neutral-900" />
              </div>

              {/* Google / GitHub buttons */}
              <div className="grid grid-cols-2 gap-3 text-xs font-sans text-white">
                <button
                  onClick={() => triggerSocialAuth('google')}
                  className="flex items-center justify-center space-x-2 bg-[#111] hover:bg-[#161616] border border-[#222] hover:border-neutral-700 py-2.5 rounded-lg transition-all active:scale-95 shadow-sm"
                >
                  <Chrome size={12} className="text-rose-400" />
                  <span className="font-semibold text-[11px]">Google</span>
                </button>
                <button
                  onClick={() => triggerSocialAuth('github')}
                  className="flex items-center justify-center space-x-2 bg-[#111] hover:bg-[#161616] border border-[#222] hover:border-neutral-700 py-2.5 rounded-lg transition-all active:scale-95 shadow-sm"
                >
                  <Github size={12} className="text-indigo-400" />
                  <span className="font-semibold text-[11px]">GitHub</span>
                </button>
              </div>
            </>
          )}

          {/* Forgot Code Footer back to Signin */}
          {activeTab !== 'signin' && activeTab !== 'signup' && (
            <div className="text-center pt-2">
              <button
                onClick={() => { setActiveTab('signin'); setPassword(''); }}
                className="text-xs text-neutral-400 font-semibold hover:text-[#E2B714] hover:underline"
              >
                Return to standard Sign In
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
