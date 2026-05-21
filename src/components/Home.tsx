/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Play, Sparkles, Brain, Swords, ShieldAlert, Key, Award, Trophy, Zap } from 'lucide-react';

interface HomeProps {
  onStartTraining: () => void;
  onExploreLearnPath: () => void;
}

export default function Home({ onStartTraining, onExploreLearnPath }: HomeProps) {
  return (
    <div id="home-landing-view" className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16 overflow-hidden">
      
      {/* Background ambient decorative graphics */}
      <div className="absolute top-0 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 bg-[#7C5CFC]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 -z-10 h-72 w-72 bg-[#E2B714]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main hero display content block */}
      <div className="text-center max-w-4xl mx-auto space-y-6">
        
        {/* Sleek pill badge */}
        <div className="inline-flex items-center space-x-1.5 bg-[#7C5CFC]/10 text-[#7C5CFC] px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[#7C5CFC]/25 tracking-wide uppercase select-none animate-fade-in mb-3">
          <Sparkles size={12} className="fill-current animate-pulse" />
          <span>Gemini AI-Powered Diagnostics Core</span>
        </div>

        <h1 id="landing-headline" className="font-sans text-5xl font-black tracking-tight text-white sm:text-7xl max-w-4xl mx-auto leading-[0.95]">
          ACCELERATE YOUR <br/>
          <span className="bg-gradient-to-r from-[#E2B714] via-yellow-400 to-amber-300 bg-clip-text text-transparent font-extrabold tracking-tighter">TYP SPEED</span>
        </h1>

        <p className="text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto font-sans leading-relaxed">
          Master your muscle memory with clean focus. A premium, ultra-responsive typing trainer designed for programmers and speed enthusiasts, backed by deep telemetry analytics and Gemini AI advisor correctives.
        </p>

        {/* Home actions cluster */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            id="btn-start-training-home"
            onClick={onStartTraining}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-lg bg-[#E2B714] hover:bg-[#c9a111] px-6 py-3 text-sm font-semibold text-black transition-all active:scale-95 shadow-md shadow-[#E2B714]/10"
          >
            <Play size={12} className="fill-current" />
            <span>Start Practice Drill</span>
          </button>
          
          <button
            onClick={onExploreLearnPath}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-lg border border-[#222222] bg-[#111111]/45 hover:bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition active:scale-95 hover:border-neutral-700"
          >
            <Brain size={14} className="text-[#7C5CFC]" />
            <span>Explore 5-Level Learning</span>
          </button>
        </div>
      </div>

      {/* Platform feature grids */}
      <div id="landing-feature-grid" className="mt-20 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
        {/* Core Engine feature */}
        <div className="group rounded-2xl border border-neutral-900 bg-[#0F0F0F] p-6 space-y-4 hover:border-neutral-800 hover:bg-[#121212] transition-all duration-300 shadow-md">
          <div className="h-10 w-10 bg-[#E2B714]/10 text-[#E2B714] rounded-xl border border-[#E2B714]/20 flex items-center justify-center transition duration-300 group-hover:scale-105 group-hover:bg-[#E2B714]/20">
            <Zap size={18} />
          </div>
          <h3 className="font-sans text-xs font-bold text-white uppercase tracking-wider">Precision Telemetry Engine</h3>
          <p className="text-xs text-neutral-400 leading-relaxed font-sans">
            Character-by-character raw keystroke telemetry logging matching standard Monkeytype calculations. Fast-rendering layouts with adjustable settings.
          </p>
        </div>

        {/* 5-Level feature */}
        <div className="group rounded-2xl border border-neutral-900 bg-[#0F0F0F] p-6 space-y-4 hover:border-neutral-800 hover:bg-[#121212] transition-all duration-300 shadow-md">
          <div className="h-10 w-10 bg-[#7C5CFC]/10 text-[#7C5CFC] rounded-xl border border-[#7C5CFC]/20 flex items-center justify-center transition duration-300 group-hover:scale-105 group-hover:bg-[#7C5CFC]/20">
            <Brain size={18} />
          </div>
          <h3 className="font-sans text-xs font-bold text-white uppercase tracking-wider">Structured Syllabus Path</h3>
          <p className="text-xs text-neutral-400 leading-relaxed font-sans">
            Systematic progression syllabus starting from basic home row resting key drills through advanced symbols and functional terminal coding configurations.
          </p>
        </div>

        {/* AI Diagnostics feature */}
        <div className="group rounded-2xl border border-neutral-900 bg-[#0F0F0F] p-6 space-y-4 hover:border-neutral-800 hover:bg-[#121212] transition-all duration-300 shadow-md sm:col-span-2 lg:col-span-1">
          <div className="h-10 w-10 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20 flex items-center justify-center transition duration-300 group-hover:scale-105 group-hover:bg-amber-500/20">
            <Sparkles size={18} />
          </div>
          <h3 className="font-sans text-xs font-bold text-white uppercase tracking-wider">Gemini Live Coach</h3>
          <p className="text-xs text-neutral-400 leading-relaxed font-sans">
            Diagnoses slow response keys and erratic typing sequences, compiles structured habit corrections, and compiles high-yield training lists live.
          </p>
        </div>
      </div>

      {/* 4. PLATINUM FAQ ACCORDION SECTION */}
      <div id="landing-faq" className="mt-20 border-t border-neutral-900/60 pt-12 max-w-4xl mx-auto text-left">
        <div className="text-center md:text-left mb-8 space-y-1">
          <h3 className="font-sans text-xl font-bold tracking-tight text-white uppercase flex items-center justify-center md:justify-start gap-2">
            <Trophy size={16} className="text-[#E2B714]" />
            <span>Frequently Asked Questions</span>
          </h3>
          <p className="text-xs text-neutral-500 font-sans">Everything you need to know about typing speeds, AI diagnostic engines, and custom multiplayer challenges.</p>
        </div>

        <div className="space-y-3 font-sans">
          {[
            {
              q: "How is my typing speed (WPM) and accuracy calculated?",
              a: "Your Word-Per-Minute (WPM) speed is calculated using the official typing metrics: (Total Keystrokes / 5) / (Time in Minutes). Accuracy represents the percentage of correct key entries, keeping you dialed into clean, error-free finger placement stability."
            },
            {
              q: "How do 1v1 Custom Rooms track speeds online?",
              a: "When you spin up a custom chamber, you receive a unique 6-character room code. When a friend joins, a synchronized key listener polls both machines in real-time. This translates your keystroke performance live onto dual horizontal progression spaceships!"
            },
            {
              q: "What benefits do I unlock by registering a custom account?",
              a: "Registering an account on our full-stack server backs up your typing history securely, allows you to change display names, choose premium prestige badges, save personalized country codes, display yourself on global leaderboards, and map streak days."
            },
            {
              q: "How does the Gemini AI Coach formulate target practice?",
              a: "Once you log a few speed drills, you can click 'Generate AI Core Report'. Gemini scans slow key transitions or recurring typo patterns, provides qualitative diagnostics, and dynamically builds custom training paragraphs targeting those specific finger sequences."
            }
          ].map((item, idx) => {
            const [localOpen, setLocalOpen] = React.useState(false);
            return (
              <div 
                key={idx} 
                className="rounded-xl border border-neutral-900/80 bg-[#0A0A0A]/85 overflow-hidden transition-all duration-300"
              >
                <button
                  type="button"
                  onClick={() => setLocalOpen(!localOpen)}
                  className="w-full flex items-center justify-between p-4 text-left text-xs font-bold text-white hover:text-[#E2B714] font-mono uppercase tracking-wider transition"
                >
                  <span>{item.q}</span>
                  <span className={`text-[#E2B714] font-sans transition-transform duration-300 ${localOpen ? 'rotate-90' : ''}`}>
                    ▶
                  </span>
                </button>
                
                {localOpen && (
                  <div className="p-4 pt-0 border-t border-neutral-900 text-neutral-400 text-xs leading-relaxed font-sans bg-black/40 animate-fade-in">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Aesthetic layout credit lines */}
      <div className="mt-20 border-t border-neutral-900/60 pt-6 text-center max-w-sm mx-auto">
        <p className="font-mono text-[9px] text-neutral-600 tracking-wider uppercase">
          Crafted with linear aesthetic grids · Local storage sandbox persistence enabled
        </p>
      </div>

    </div>
  );
}
