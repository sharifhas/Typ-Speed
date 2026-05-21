/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Keyboard, Brain, TrendingUp, Trophy, Settings as SettingsIcon, Swords, LogOut, Flame, ShieldAlert, Award } from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: UserProfile | null;
  onLogout: () => void;
}

export default function Navbar({ activeTab, setActiveTab, user, onLogout }: NavbarProps) {
  const tabs = [
    { id: 'test', label: 'Typing Test', icon: Keyboard },
    { id: 'learn', label: 'Learning Path', icon: Brain },
    { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
    { id: 'multiplayer', label: 'Multiplayer', icon: Swords },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'settings', label: 'Settings', icon: SettingsIcon }
  ];

  return (
    <header id="app-navbar" className="sticky top-0 z-50 w-full border-b border-[#222222] bg-[#0A0A0A]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo */}
        <div 
          id="navbar-logo"
          onClick={() => setActiveTab('home')} 
          className="flex cursor-pointer items-center space-x-2.5 transition duration-200 hover:opacity-95"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#E2B714] to-[#7C5CFC] p-[1px] text-black shadow-[0_0_15px_rgba(226,183,20,0.1)]">
            <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-[#0c0c0c] text-[#E2B714]">
              <Keyboard size={17} className="animate-pulse" />
            </div>
          </div>
          <div>
            <h1 className="font-sans font-black tracking-tight select-none text-md leading-none flex items-center">
              <span className="bg-gradient-to-r from-[#E2B714] via-yellow-400 to-amber-300 bg-clip-text text-transparent font-black tracking-tight text-lg">TYP</span>
              <span className="text-white font-sans font-light tracking-wide italic ml-1 text-base">Speed</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#E2B714] ml-1 shadow-[0_0_8px_rgba(226,183,20,0.85)] animate-pulse"></span>
            </h1>
            <p className="font-mono text-[8px] text-[#555555] tracking-widest leading-none mt-1">TELEMETRY DIAGNOSTICS</p>
          </div>
        </div>

        {/* Primary Navigation Tabs */}
        <nav id="navbar-links" className="hidden md:flex items-center space-x-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#111111] text-[#E2B714] border border-[#222222]'
                    : 'text-[#666666] hover:text-[#ECECEC] hover:bg-neutral-900/50'
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Profile Bar / Quick Stats */}
        <div id="navbar-user-actions" className="flex items-center space-x-4">
          {user ? (
            <div className="flex items-center space-x-3 bg-neutral-900/40 border border-neutral-900 px-3 py-1.5 rounded-lg">
              {/* Streak info */}
              <div className="flex items-center space-x-1 text-[#E2B714]">
                <Flame size={15} className="animate-pulse" />
                <span className="font-mono text-xs font-bold leading-none">{user.streakDays}d</span>
              </div>
              
              {/* Level Badge */}
              <div className="flex items-center space-x-1 bg-[#7C5CFC]/10 text-[#7C5CFC] px-1.5 py-0.5 rounded text-[10px] uppercase font-bold border border-[#7C5CFC]/20">
                <Brain size={10} />
                <span>Lvl {user.level}</span>
              </div>

              {/* Username & Avatar */}
              <div 
                onClick={() => setActiveTab('dashboard')} 
                className="hidden sm:block text-right cursor-pointer group"
              >
                <p className="text-xs font-medium text-white group-hover:text-[#E2B714] leading-tight transition">
                  {user.username}
                </p>
                <p className="font-mono text-[9px] text-[#666666] leading-none">{user.xp} XP</p>
              </div>

              {/* Log out */}
              <button 
                id="btn-navbar-logout"
                onClick={onLogout}
                title="Sign out profile"
                className="text-[#666666] hover:text-[#CA4754] p-1 rounded-full transition ml-1"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button
              id="btn-navbar-login"
              onClick={() => setActiveTab('login')}
              className="rounded-lg bg-[#E2B714] hover:bg-[#c9a111] px-4 py-1.5 text-xs font-semibold text-black transition duration-200"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Mobile nav drawer banner */}
      <div className="md:hidden flex overflow-x-auto border-t border-[#1a1a1a] px-2 py-1.5 space-x-1 scrollbar-none no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-1.5 rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-[#111111] text-[#E2B714] border border-[#222222]'
                  : 'text-[#666666]'
              }`}
            >
              <Icon size={12} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
