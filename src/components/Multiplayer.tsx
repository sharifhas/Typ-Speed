/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Swords, 
  Rocket, 
  Award, 
  ShieldAlert, 
  Zap, 
  RotateCcw, 
  Flame, 
  Users, 
  Copy, 
  Check, 
  Send, 
  Lock, 
  Unlock, 
  ArrowRight,
  MessageSquare,
  Play
} from 'lucide-react';
import { WordState, UserSettings, UserProfile } from '../types';

interface MultiplayerProps {
  user: UserProfile | null;
  settings: UserSettings;
  onRecordPracticeSession: (wpm: number, accuracy: number, levelId: string) => void;
}

export default function Multiplayer({ user, settings, onRecordPracticeSession }: MultiplayerProps) {
  // Multiplayer layout tabs: 'bots' (AI Arena) or 'custom-room' (Real Online Competitions)
  const [arenaTab, setArenaTab] = useState<'bots' | 'custom-room'>('bots');

  // ==========================================
  // PATHWAY A: AI ARENA SPEED RUN (OFFLINE BOTS)
  // ==========================================
  const [botGameState, setBotGameState] = useState<'lobby' | 'countdown' | 'racing' | 'finished'>('lobby');
  const [botCountdown, setBotCountdown] = useState(5);
  const [botUserWpm, setBotUserWpm] = useState(0);
  const [botUserProgress, setBotUserProgress] = useState(0);
  const [bot1Progress, setBot1Progress] = useState(0);
  const [bot2Progress, setBot2Progress] = useState(0);

  const bot1Wpm = 48; // TypoBot
  const bot2Wpm = 72; // SpeedDemon

  const [drillText, setDrillText] = useState("Competitive drafting trains mechanical velocity lines under performance tension.");
  const [botWords, setBotWords] = useState<WordState[]>([]);
  const [botWordIndex, setBotWordIndex] = useState(0);
  const [botCharIndex, setBotCharIndex] = useState(0);

  const startBotRace = () => {
    setBotGameState('countdown');
    setBotCountdown(5);
    setBotUserProgress(0);
    setBot1Progress(0);
    setBot2Progress(0);
    setBotUserWpm(0);
    setBotWordIndex(0);
    setBotCharIndex(0);

    const txtWords = drillText.split(' ');
    setBotWords(txtWords.map((word, wIdx) => ({
      text: word,
      status: wIdx === 0 ? 'active' : 'pending',
      chars: word.split('').map(c => ({ char: c, status: 'pending' }))
    })));
  };

  // Bot timer countdown rules
  useEffect(() => {
    if (botGameState === 'countdown') {
      const cdTimer = setInterval(() => {
        setBotCountdown(prev => {
          if (prev <= 1) {
            clearInterval(cdTimer);
            setBotGameState('racing');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(cdTimer);
    }
  }, [botGameState]);

  // Bot speed progress simulator intervals
  useEffect(() => {
    if (botGameState === 'racing') {
      const botInterval = setInterval(() => {
        setBot1Progress(p => {
          const next = p + (bot1Wpm / 15);
          return next >= 100 ? 100 : next;
        });
        setBot2Progress(p => {
          const next = p + (bot2Wpm / 15);
          return next >= 100 ? 100 : next;
        });
      }, 1000);
      return () => clearInterval(botInterval);
    }
  }, [botGameState]);

  // Handle victory for bots racing
  useEffect(() => {
    if (botGameState === 'racing') {
      if (botUserProgress >= 100 || bot1Progress >= 100 || bot2Progress >= 100) {
        setBotGameState('finished');
        onRecordPracticeSession(botUserWpm || 45, 96, 'medium');
        // Give XP to user
        if (user) {
          user.xp += 45;
          user.coins += 20;
          localStorage.setItem('typing_master_user', JSON.stringify(user));
        }
      }
    }
  }, [botUserProgress, bot1Progress, bot2Progress, botGameState]);

  const handleBotKeyDown = (key: string) => {
    if (botGameState !== 'racing') return;
    const isSpecial = key === 'Shift' || key === 'Control' || key === 'Alt' || key === 'Meta' || key === 'Fn' || key === 'CapsLock';
    if (isSpecial) return;

    setBotWords(prev => {
      const copyWords = [...prev];
      const currentWord = copyWords[botWordIndex];
      const currentChar = currentWord.chars[botCharIndex];

      if (key === 'Backspace') {
        if (botCharIndex > 0) {
          currentWord.chars[botCharIndex - 1].status = 'pending';
          setBotCharIndex(botCharIndex - 1);
        }
        return copyWords;
      }

      if (key === ' ') {
        currentWord.status = currentWord.chars.some(c => c.status === 'incorrect') ? 'error' : 'complete';
        if (botWordIndex >= copyWords.length - 1) {
          setBotUserProgress(100);
        } else {
          copyWords[botWordIndex + 1].status = 'active';
          setBotWordIndex(botWordIndex + 1);
          setBotCharIndex(0);
          setBotUserProgress(Math.round(((botWordIndex + 1) / copyWords.length) * 100));
        }
        return copyWords;
      }

      if (botCharIndex < currentWord.chars.length) {
        if (key === currentChar.char) {
          currentChar.status = 'correct';
        } else {
          currentChar.status = 'incorrect';
        }

        const nextCharIdx = botCharIndex + 1;
        setBotCharIndex(nextCharIdx);

        const isLastWord = botWordIndex === copyWords.length - 1;
        const isLastChar = nextCharIdx === currentWord.chars.length;
        if (isLastWord && isLastChar) {
          setBotUserProgress(100);
        }
      }

      setBotUserWpm(prevW => prevW === 0 ? 55 : prevW + 2);
      return copyWords;
    });
  };


  // ==========================================
  // PATHWAY B: CUSTOM 1v1 CHAMBER ONLINE ROOMS
  // ==========================================
  const [customRoomState, setCustomRoomState] = useState<'selection' | 'creating' | 'lobby' | 'countdown' | 'racing' | 'finished'>('selection');
  const [createdRoomCode, setCreatedRoomCode] = useState('');
  const [activeRoomData, setActiveRoomData] = useState<any>(null);

  // Creating Room parameters field states
  const [roomSettings, setRoomSettings] = useState({
    type: 'public',
    password: '',
    duration: 30,
    difficulty: 'normal',
    language: 'english',
    maxPlayers: 2,
    customText: "The kinetic motion of keystrokes synchronizes speed and precision on clean typing chambers."
  });

  // Joining Room parameters
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinPasswordInput, setJoinPasswordInput] = useState('');

  // Live Chat inside Lobby
  const [chatInput, setChatInput] = useState('');
  const [chatFeedback, setChatFeedback] = useState('');

  // Race inputs
  const [customWords, setCustomWords] = useState<WordState[]>([]);
  const [customWordIndex, setCustomWordIndex] = useState(0);
  const [customCharIndex, setCustomCharIndex] = useState(0);
  const [customUserProgress, setCustomUserProgress] = useState(0);
  const [customUserWpm, setCustomUserWpm] = useState(0);

  const [copiedCode, setCopiedCode] = useState(false);
  const [customRoomError, setCustomRoomError] = useState<string | null>(null);

  // Unique local ID representing active session player
  const [myPlayerId] = useState(() => {
    return 'p-' + Math.floor(Math.random() * 900000 + 100000);
  });

  // Handle active room state long polling hook loops
  useEffect(() => {
    if (!createdRoomCode) return;

    const fetchRoom = async () => {
      try {
        const res = await fetch(`/api/rooms/get/${createdRoomCode}`);
        const data = await res.json();
        if (data && data.success && data.room) {
          setActiveRoomData(data.room);
          
          // Sync state matches
          const s = data.room.status;
          if (s === 'lobby') {
            setCustomRoomState('lobby');
          } else if (s === 'countdown') {
            setCustomRoomState('countdown');
          } else if (s === 'racing') {
            // Trigger racer word list initializations
            if (customRoomState === 'countdown' || customRoomState === 'lobby') {
              initializeCustomWords(data.room.text);
              setCustomRoomState('racing');
            }
          } else if (s === 'finished') {
            setCustomRoomState('finished');
          }
        }
      } catch (err) {
        console.warn("Polling chamber connection interval error synced.");
      }
    };

    // Immediate poll
    fetchRoom();

    const statePoller = setInterval(fetchRoom, 800);
    return () => clearInterval(statePoller);
  }, [createdRoomCode, customRoomState]);

  // Constantly sync local typing progress up to the server every time custom user typing shifts
  const syncProgressToServer = async (prog: number, wpm: number, acc: number, fin: boolean) => {
    if (!createdRoomCode) return;

    try {
      await fetch('/api/rooms/update-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: createdRoomCode,
          playerId: myPlayerId,
          progress: prog,
          wpm: wpm,
          accuracy: acc,
          finished: fin
        })
      });
    } catch {
      // safe bypass
    }
  };

  const handleCreateRoom = async () => {
    setCustomRoomError(null);
    const hostUser = user || { username: 'GuestTypist', countryCode: 'BD', avatarId: '⚡' };
    
    try {
      const res = await fetch('/api/rooms/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostId: myPlayerId,
          username: hostUser.username,
          countryCode: hostUser.countryCode,
          flag: hostUser.countryCode === 'BD' ? '🇧🇩' : '🇺🇸',
          avatar: hostUser.avatarId,
          settings: roomSettings
        })
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to establish custom room.');
      }

      setCreatedRoomCode(data.room.code);
      setActiveRoomData(data.room);
      setCustomRoomState('lobby');
    } catch (err: any) {
      setCustomRoomError(err.message || 'Room connection timed out.');
    }
  };

  const handleJoinRoom = async () => {
    setCustomRoomError(null);
    if (!joinCodeInput) {
      setCustomRoomError('Please input a 6-character room code.');
      return;
    }

    const hostUser = user || { username: 'GuestTypist', countryCode: 'BD', avatarId: '⚡' };

    try {
      const res = await fetch('/api/rooms/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: joinCodeInput.toUpperCase().trim(),
          playerId: myPlayerId,
          username: hostUser.username,
          countryCode: hostUser.countryCode,
          flag: hostUser.countryCode === 'BD' ? '🇧🇩' : '🇺🇸',
          avatar: hostUser.avatarId,
          password: joinPasswordInput
        })
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Fails entering target room.');
      }

      setCreatedRoomCode(data.room.code);
      setActiveRoomData(data.room);
      setCustomRoomState('lobby');
    } catch (err: any) {
      setCustomRoomError(err.message || 'Error joining Room. Make sure the code is accurate.');
    }
  };

  // Chat message push logs
  const handlePushChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !createdRoomCode) return;

    const senderName = user ? user.username : 'Guest';
    const senderAv = user ? user.avatarId : '💬';

    try {
      await fetch('/api/rooms/lobby-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: createdRoomCode,
          sender: senderName,
          avatar: senderAv,
          text: chatInput.trim()
        })
      });
      setChatInput('');
    } catch {
      // safe fallback
    }
  };

  // Emojis live triggers inside room
  const handleTriggerEmoji = async (emoji: string) => {
    const senderName = user ? user.username : 'Guest';
    try {
      await fetch('/api/rooms/lobby-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: createdRoomCode,
          sender: senderName,
          avatar: '',
          text: `[EMOJI] ${emoji}`
        })
      });
    } catch {
      // safe skip
    }
  };

  const handleToggleReady = async (readyVal: boolean) => {
    if (!createdRoomCode) return;
    try {
      await fetch('/api/rooms/ready', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: createdRoomCode,
          playerId: myPlayerId,
          isReady: readyVal
        })
      });
    } catch {
      // safe bypass
    }
  };

  const handleStartHostRace = async () => {
    if (!createdRoomCode) return;
    try {
      await fetch('/api/rooms/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: createdRoomCode,
          playerId: myPlayerId
        })
      });
    } catch {
      // bypass
    }
  };

  const handleTriggerRematch = async () => {
    if (!createdRoomCode) return;
    try {
      const res = await fetch('/api/rooms/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: createdRoomCode })
      });
      const data = await res.json();
      if (data && data.success) {
        setCustomRoomState('lobby');
        setCustomUserProgress(0);
        setCustomUserWpm(0);
        setCustomWordIndex(0);
        setCustomCharIndex(0);
      }
    } catch {
      // safe bypass
    }
  };

  const initializeCustomWords = (targetText: string) => {
    const splitted = targetText.trim().split(' ');
    setCustomWords(splitted.map((w, wIdx) => ({
      text: w,
      status: wIdx === 0 ? 'active' : 'pending',
      chars: w.split('').map(c => ({ char: c, status: 'pending' }))
    })));
    setCustomUserProgress(0);
    setCustomUserWpm(0);
    setCustomWordIndex(0);
    setCustomCharIndex(0);
  };

  const handleCustomRaceKeyDown = (key: string) => {
    if (customRoomState !== 'racing') return;
    const isSpecial = key === 'Shift' || key === 'Control' || key === 'Alt' || key === 'Meta' || key === 'Fn' || key === 'CapsLock';
    if (isSpecial) return;

    setCustomWords(prev => {
      const copy = [...prev];
      const activeWord = copy[customWordIndex];
      const activeChar = activeWord.chars[customCharIndex];

      if (key === 'Backspace') {
        if (customCharIndex > 0) {
          activeWord.chars[customCharIndex - 1].status = 'pending';
          setCustomCharIndex(customCharIndex - 1);
        }
        return copy;
      }

      if (key === ' ') {
        activeWord.status = activeWord.chars.some(c => c.status === 'incorrect') ? 'error' : 'complete';
        if (customWordIndex >= copy.length - 1) {
          setCustomUserProgress(100);
          syncProgressToServer(100, customUserWpm || 60, 96, true);
        } else {
          copy[customWordIndex + 1].status = 'active';
          setCustomWordIndex(customWordIndex + 1);
          setCustomCharIndex(0);
          const nextProg = Math.round(((customWordIndex + 1) / copy.length) * 100);
          setCustomUserProgress(nextProg);
          syncProgressToServer(nextProg, customUserWpm, 96, false);
        }
        return copy;
      }

      if (customCharIndex < activeWord.chars.length) {
        if (key === activeChar.char) {
          activeChar.status = 'correct';
        } else {
          activeChar.status = 'incorrect';
        }

        const nextCharIdx = customCharIndex + 1;
        setCustomCharIndex(nextCharIdx);

        const isLastWord = customWordIndex === copy.length - 1;
        const isLastChar = nextCharIdx === activeWord.chars.length;
        if (isLastWord && isLastChar) {
          setCustomUserProgress(100);
          syncProgressToServer(100, customUserWpm || 65, 96, true);
        }
      }

      const nextWpm = customUserWpm === 0 ? 55 : customUserWpm + 2;
      setCustomUserWpm(nextWpm);
      return copy;
    });
  };

  const handleCopyCodeLink = () => {
    const rawUrl = window.location.href.split('?')[0];
    navigator.clipboard.writeText(`${createdRoomCode}`);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Get list of players sorted by progress for dual progress bars rendering
  const getPlayersList = () => {
    if (!activeRoomData) return [];
    return Object.values(activeRoomData.players);
  };


  return (
    <div id="multiplayer-lobby" className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      
      {/* 1. SECTION COMPONENT NAVBAR */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between border-b border-neutral-900 pb-5 gap-4">
        <div>
          <h2 className="font-sans text-2xl font-bold tracking-tight text-white sm:text-3xl">Multiplayer Typing Arena</h2>
          <p className="mt-1 text-xs text-[#a0a0a0]">Choose between speedy AI arena bots, or configure a secure custom room for custom 1v1 challenges with friends.</p>
        </div>

        {/* Pathway Sub Tabs selectors */}
        <div className="flex bg-neutral-950 p-1 rounded-lg border border-neutral-900 self-start">
          <button
            onClick={() => setArenaTab('bots')}
            className={`flex items-center space-x-1.5 px-4 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider transition ${
              arenaTab === 'bots' ? 'bg-[#E2B714] text-black shadow-md' : 'text-neutral-500 hover:text-white'
            }`}
          >
            <Zap size={12} />
            <span>AI Matchmaking Arena</span>
          </button>
          
          <button
            onClick={() => setArenaTab('custom-room')}
            className={`flex items-center space-x-1.5 px-4 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider transition ${
              arenaTab === 'custom-room' ? 'bg-[#E2B714] text-black shadow-md' : 'text-neutral-500 hover:text-white'
            }`}
          >
            <Users size={12} />
            <span>Prestige Custom 1v1 Rooms</span>
          </button>
        </div>
      </div>

      {/* ======================================================= */}
      {/* RENDER PATHWAY A: AI ARENA SPEED RUN (OFFLINE BOTS)       */}
      {/* ======================================================= */}
      {arenaTab === 'bots' && (
        <div id="offline-bots-mode" className="space-y-6">
          {botGameState === 'lobby' && (
            <div className="rounded-xl border border-[#222222] bg-[#111111]/45 p-8 text-center max-w-xl mx-auto space-y-6">
              <div className="mx-auto h-16 w-16 bg-[#E2B714]/10 text-[#E2B714] rounded-full flex items-center justify-center border border-[#E2B714]/20 animate-pulse">
                <Swords size={28} />
              </div>

              <div>
                <h3 className="text-[#ECECEC] font-sans font-bold text-lg uppercase tracking-wide">Typographical Arena Matchmaking</h3>
                <p className="text-xs text-[#a0a0a0] mt-1.5 leading-relaxed">
                  Join immediate training runs. You will race against two certified calibration bots to log experience scores (+45 XP).
                </p>
              </div>

              <div className="bg-[#0A0A0A]/60 p-4 border border-neutral-900 rounded-lg space-y-3.5 text-left text-xs text-[#a0a0a0] font-mono">
                <div className="flex items-center justify-between">
                  <span>★ Opponent 1:</span>
                  <span className="font-bold text-[#E2B714]">TypoBot (45 WPM)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>★ Opponent 2:</span>
                  <span className="font-bold text-[#7C5CFC]">SpeedDemon (80 WPM)</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[#666] font-mono text-[10px] uppercase text-left block">Custom drill text target</label>
                <textarea
                  type="text"
                  value={drillText}
                  onChange={(e) => setDrillText(e.target.value)}
                  className="w-full bg-black/60 border border-neutral-900 text-white rounded p-3 text-xs font-mono focus:border-[#E2B714] outline-none"
                />
              </div>

              <button
                onClick={startBotRace}
                className="w-full text-center bg-[#E2B714] hover:bg-[#c9a111] text-black font-extrabold text-xs uppercase tracking-wider py-3 rounded-lg active:scale-95 transition"
              >
                Launch match calibration run
              </button>
            </div>
          )}

          {botGameState === 'countdown' && (
            <div className="rounded-xl border border-[#222222] bg-[#111111] p-16 text-center max-w-xl mx-auto space-y-6">
              <h1 className="font-sans text-6xl font-extrabold text-[#E2B714] tracking-tighter scale-110">{botCountdown}</h1>
              <p className="text-xs font-mono text-neutral-500 uppercase tracking-widest animate-pulse">Warming engine core alignment ... Place fingers on home coordinates</p>
            </div>
          )}

          {(botGameState === 'racing' || botGameState === 'finished') && (
            <div className="space-y-8 max-w-3xl mx-auto">
              <div className="rounded-xl border border-[#222222] bg-[#111111]/80 p-6 space-y-6 shadow-2xl">
                {/* User Row progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-[#E2B714] font-bold">▶ YOU (TypeRacer)</span>
                    <span className="text-white">{botUserWpm || 45} WPM ({Math.round(botUserProgress)}%)</span>
                  </div>
                  <div className="h-6 w-full bg-black/80 rounded-lg relative overflow-hidden border border-neutral-900">
                    <div 
                      className="absolute mt-1 text-[#E2B714] transition-all duration-300 pointer-events-none"
                      style={{ left: `${Math.max(0, botUserProgress - 4)}%` }}
                    >
                      <Rocket size={14} className="rotate-90 fill-current animate-bounce" />
                    </div>
                    <div className="h-full bg-gradient-to-r from-[#E2B714]/10 to-[#E2B714]/35 rounded-r" style={{ width: `${botUserProgress}%` }} />
                  </div>
                </div>

                {/* Bot 1 Row progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono text-neutral-500">
                    <span>▶ Bot 1: TypoBot</span>
                    <span>{bot1Wpm} WPM ({Math.round(bot1Progress)}%)</span>
                  </div>
                  <div className="h-6 w-full bg-black/80 rounded-lg relative overflow-hidden border border-neutral-900">
                    <div 
                      className="absolute mt-1 text-neutral-600 transition-all duration-300 pointer-events-none"
                      style={{ left: `${Math.max(0, bot1Progress - 4)}%` }}
                    >
                      <Rocket size={14} className="rotate-90 fill-current" />
                    </div>
                    <div className="h-full bg-neutral-900 rounded-r" style={{ width: `${bot1Progress}%` }} />
                  </div>
                </div>

                {/* Bot 2 Row progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono text-neutral-500">
                    <span>▶ Bot 2: SpeedDemon</span>
                    <span>{bot2Wpm} WPM ({Math.round(bot2Progress)}%)</span>
                  </div>
                  <div className="h-6 w-full bg-black/80 rounded-lg relative overflow-hidden border border-neutral-900">
                    <div 
                      className="absolute mt-1 text-[#7C5CFC]/80 transition-all duration-300 pointer-events-none"
                      style={{ left: `${Math.max(0, bot2Progress - 4)}%` }}
                    >
                      <Rocket size={14} className="rotate-90 fill-current" />
                    </div>
                    <div className="h-full bg-neutral-900 rounded-r" style={{ width: `${bot2Progress}%` }} />
                  </div>
                </div>
              </div>

              {botGameState === 'racing' ? (
                <div className="rounded-xl border border-dashed border-[#222222] bg-[#111111]/30 p-6 space-y-4">
                  {/* Words visual alignment */}
                  <div className="bg-black/40 border border-neutral-900 p-5 rounded-lg flex flex-wrap leading-relaxed select-none font-mono text-xl text-neutral-400">
                    {botWords.map((w, wIdx) => {
                      let tagColor = "text-[#666666]";
                      if (wIdx === botWordIndex) {
                        tagColor = "text-white bg-neutral-900/60 border border-neutral-800 rounded px-1.5 py-0.5";
                      } else if (w.status === 'complete') {
                        tagColor = "text-[#E2B714]";
                      } else if (w.status === 'error') {
                        tagColor = "text-[#CA4754]";
                      }

                      return (
                        <span key={wIdx} className={`mr-3 mb-1.5 ${tagColor}`}>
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

                  <input
                    type="text"
                    className="w-full bg-black/60 border border-[#222222] rounded-lg p-3 text-xs font-mono text-white outline-none focus:border-[#E2B714]"
                    placeholder="Focus cursor here and sync key triggers..."
                    onChange={(e) => {
                      const val = e.target.value;
                      const last = val[val.length - 1];
                      if (last) {
                        handleBotKeyDown(last);
                      }
                      e.target.value = '';
                    }}
                    autoFocus
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-[#222222] bg-[#111111] p-8 text-center max-w-md mx-auto space-y-5">
                  <Award size={36} className="text-[#E2B714] mx-auto animate-bounce" />
                  <h3 className="text-white font-sans font-bold text-lg">Arena Calibration Completed!</h3>
                  <p className="text-xs text-neutral-400">
                    Your vessel clocked speed metrics averaging <span className="font-bold text-[#E2B714]">{botUserWpm || 60} WPM</span>. Experienced points rewards (+45 XP) and resource points (+20 Coins) added safely to profile.
                  </p>
                  <button
                    onClick={() => setBotGameState('lobby')}
                    className="w-full flex items-center justify-center space-x-1 border border-neutral-800 bg-neutral-950 p-2.5 rounded text-xs font-bold font-mono text-white hover:bg-neutral-900"
                  >
                    <RotateCcw size={12} />
                    <span>Run Another Bot Match</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}


      {/* ======================================================= */}
      {/* RENDER PATHWAY B: CUSTOM 1v1 CHAMBER ONLINE ROOMS       */}
      {/* ======================================================= */}
      {arenaTab === 'custom-room' && (
        <div id="online-custom-racer" className="space-y-6">
          
          {customRoomError && (
            <div className="flex items-start space-x-2.5 p-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs font-mono leading-relaxed max-w-xl mx-auto select-none">
              <ShieldAlert size={14} className="shrink-0 mt-0.5 animate-pulse" />
              <span>{customRoomError}</span>
            </div>
          )}

          {/* S1. CHOOSE ROOM OR JOIN ROOM SELECTOR */}
          {customRoomState === 'selection' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto pt-4">
              
              {/* L: CREATE CUSTOM CARD */}
              <div className="rounded-xl border border-neutral-900 bg-[#0F0F0F] p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-3 text-left">
                  <div className="h-10 w-10 text-[#E2B714] bg-[#E2B714]/10 rounded-lg flex items-center justify-center border border-[#E2B714]/20">
                    <Swords size={18} />
                  </div>
                  <h4 className="text-white font-sans font-bold text-base uppercase tracking-wider">Initialize private 1v1 room</h4>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Set customized copy text targets, assign passcodes (optional), restrict durations, and generate instant links to send to a friend for live head-to-head synchronization.
                  </p>

                  <div className="space-y-3 pt-3 font-mono text-xs">
                    
                    {/* Time limit selector */}
                    <div className="space-y-1">
                      <label className="text-neutral-500 font-bold block">Session duration</label>
                      <select
                        value={roomSettings.duration}
                        onChange={(e) => setRoomSettings({ ...roomSettings, duration: parseInt(e.target.value) })}
                        className="w-full bg-[#111] border border-neutral-800 text-white rounded p-2 text-xs outline-none"
                      >
                        <option value={15}>15 Seconds (Blitz)</option>
                        <option value={30}>30 Seconds (Standard)</option>
                        <option value={60}>60 Seconds (Heavy)</option>
                        <option value={120}>120 Seconds (Pro limits)</option>
                      </select>
                    </div>

                    {/* Room difficulty limits */}
                    <div className="space-y-1">
                      <label className="text-neutral-500 font-bold block">Difficulty alignment</label>
                      <select
                        value={roomSettings.difficulty}
                        onChange={(e) => setRoomSettings({ ...roomSettings, difficulty: e.target.value as any })}
                        className="w-full bg-[#111] border border-neutral-800 text-white rounded p-2 text-xs outline-none"
                      >
                        <option value="normal">Normal (allows backspace corrections)</option>
                        <option value="strict">Strict (underlines error delays)</option>
                        <option value="master">Master (1 key typo immediately triggers defeat)</option>
                      </select>
                    </div>

                    {/* Custom text quotes */}
                    <div className="space-y-1">
                      <label className="text-neutral-500 font-bold block">Interactive customized text target</label>
                      <textarea
                        value={roomSettings.customText}
                        onChange={(e) => setRoomSettings({ ...roomSettings, customText: e.target.value })}
                        maxLength={250}
                        placeholder="Write direct target quote for the 1v1 match..."
                        className="w-full h-20 bg-[#111] border border-neutral-800 focus:border-[#E2B714] text-white rounded p-2 text-xs outline-none font-mono"
                      />
                    </div>

                    {/* Secret passcodes */}
                    <div className="space-y-1">
                      <label className="text-neutral-500 font-bold block">Room passcode limit (optional)</label>
                      <input
                        type="password"
                        placeholder="e.g. 1234"
                        value={roomSettings.password}
                        onChange={(e) => setRoomSettings({ ...roomSettings, password: e.target.value })}
                        className="w-full bg-[#111] border border-neutral-800 focus:border-[#E2B714] text-white rounded p-2 text-xs outline-none"
                      />
                    </div>

                  </div>
                </div>

                <button
                  onClick={handleCreateRoom}
                  className="w-full mt-4 flex items-center justify-center space-x-1 bg-[#E2B714] hover:bg-[#c9a111] text-black font-extrabold text-xs uppercase tracking-wider py-3 rounded-lg cursor-pointer active:scale-95 transition"
                >
                  <span>Create Custom Room Target</span>
                  <ArrowRight size={12} />
                </button>
              </div>

              {/* R: JOIN ROOM CARD */}
              <div className="rounded-xl border border-neutral-900 bg-[#0F0F0F] p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-3 text-left">
                  <div className="h-10 w-10 text-[#7C5CFC] bg-[#7C5CFC]/10 rounded-lg flex items-center justify-center border border-[#7C5CFC]/20">
                    <Users size={18} />
                  </div>
                  <h4 className="text-white font-sans font-bold text-base uppercase tracking-wider">Join direct room link</h4>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Input the 6-character room code shared by your friend to jump straight into their customized typing session lobby.
                  </p>

                  <div className="space-y-3 pt-6 font-mono text-xs">
                    
                    <div className="space-y-1">
                      <label className="text-neutral-500 font-bold block">Enter 6-char room code</label>
                      <input
                        type="text"
                        placeholder="e.g. G6H2X9"
                        value={joinCodeInput}
                        onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                        className="w-full bg-[#111] border border-neutral-800 focus:border-[#E2B714] text-white rounded p-2.5 text-xs text-center font-bold tracking-widest outline-none uppercase"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-neutral-500 font-bold block">Room passcode flag (if required)</label>
                      <input
                        type="password"
                        placeholder="••••••"
                        value={joinPasswordInput}
                        onChange={(e) => setJoinPasswordInput(e.target.value)}
                        className="w-full bg-[#111] border border-neutral-800 focus:border-[#E2B714] text-white rounded p-2.5 text-xs outline-none"
                      />
                    </div>

                  </div>
                </div>

                <button
                  onClick={handleJoinRoom}
                  className="w-full mt-4 flex items-center justify-center space-x-1.5 bg-[#7C5CFC] hover:bg-[#684bd3] text-white font-extrabold text-xs uppercase tracking-wider py-3 rounded-lg cursor-pointer active:scale-95 transition"
                >
                  <Swords size={12} />
                  <span>Join Multiplayer Chamber</span>
                </button>
              </div>

            </div>
          )}

          {/* S2. LOBBY WAITING CHAT INTERACTION PHASE */}
          {customRoomState === 'lobby' && activeRoomData && (
            <div id="multiplayer-room-lobby" className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-5xl mx-auto pt-2 text-left">
              
              {/* L: ROOM STATUS & PLAYERS (8 Columns) */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Room Info segment */}
                <div className="bg-[#111111] border border-neutral-900 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-neutral-500 font-mono font-bold uppercase">MULTYPLAY ROOM COORDINATOR</p>
                      <h4 className="text-white text-md font-sans font-bold flex items-center space-x-1.5">
                        <span>Chamber Code:</span>
                        <span className="text-[#E2B714] font-mono font-black text-xl select-all tracking-wider">{activeRoomData.code}</span>
                      </h4>
                    </div>

                    <button
                      onClick={handleCopyCodeLink}
                      className="flex items-center space-x-1.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-[#a0a0a0] hover:text-white px-3 py-1.5 rounded text-xs transition"
                    >
                      {copiedCode ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                      <span className="font-mono">{copiedCode ? 'Copied' : 'Copy Code'}</span>
                    </button>
                  </div>

                  {/* Settings specs */}
                  <div className="grid grid-cols-3 gap-2 text-center font-mono text-[10px] text-neutral-400">
                    <div className="bg-neutral-950 p-2 rounded border border-neutral-900">
                      <p className="text-neutral-600 font-bold uppercase text-[8px]">Duration</p>
                      <p className="text-[#E2B714] font-bold text-xs mt-1">{activeRoomData.duration}s</p>
                    </div>
                    <div className="bg-neutral-950 p-2 rounded border border-neutral-900">
                      <p className="text-neutral-600 font-bold uppercase text-[8px]">Difficulty</p>
                      <p className="text-white font-bold text-xs mt-1 capitalize">{activeRoomData.difficulty}</p>
                    </div>
                    <div className="bg-neutral-950 p-2 rounded border border-neutral-900">
                      <p className="text-neutral-600 font-bold uppercase text-[8px]">Max Capacity</p>
                      <p className="text-white font-bold text-xs mt-1">2 Matches</p>
                    </div>
                  </div>

                  <div className="space-y-1 select-none font-mono text-[10px]">
                    <span className="text-neutral-500 font-bold block">Lessons quotes</span>
                    <p className="bg-neutral-950 border border-neutral-900 rounded p-3 text-neutral-300 italic text-[11px] leading-relaxed">
                      "{activeRoomData.text}"
                    </p>
                  </div>
                </div>

                {/* Players state roster list */}
                <div className="bg-[#111111] border border-neutral-900 rounded-xl p-5 space-y-4">
                  <h5 className="text-white font-sans text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5">
                    <Users size={12} className="text-[#E2B714]" />
                    <span>Synchronized Typists ({getPlayersList().length} / 2)</span>
                  </h5>

                  <div className="space-y-2.5 pt-1.5 text-xs font-mono">
                    {getPlayersList().map((pl: any) => {
                      const isMe = pl.id === myPlayerId;
                      return (
                        <div 
                          key={pl.id} 
                          className={`flex items-center justify-between p-3 rounded-lg border ${
                            isMe ? 'bg-[#E2B714]/5 border-[#E2B714]/20' : 'bg-neutral-950 border-neutral-900'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <span className="text-xl bg-neutral-900 p-1.5 rounded">{pl.avatar}</span>
                            <div>
                              <div className="flex items-center space-x-1.5">
                                <span className={`font-sans text-[11px] font-semibold ${isMe ? 'text-[#E2B714]' : 'text-white'}`}>
                                  {pl.username} {isMe && '(You)'}
                                </span>
                                <span>{pl.flag}</span>
                              </div>
                              <p className="text-[9px] text-neutral-500 font-medium">Joined Arena · State status: {pl.isHost ? 'Host' : 'Challenger'}</p>
                            </div>
                          </div>

                          {/* Ready triggers checkboxes */}
                          <div className="flex items-center space-x-2">
                            {isMe ? (
                              <label className="flex items-center space-x-2 text-neutral-400 hover:text-white cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={pl.isReady}
                                  onChange={(e) => handleToggleReady(e.target.checked)}
                                  className="accent-[#E2B714] h-4 w-4"
                                />
                                <span className="text-[10px] font-bold uppercase">{pl.isReady ? 'Active Ready' : 'Mark Ready'}</span>
                              </label>
                            ) : (
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                                pl.isReady ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'bg-[#CA4754]/15 text-[#CA4754] border border-[#CA4754]/20 animate-pulse'
                              }`}>
                                {pl.isReady ? 'Ready' : 'Not Ready'}
                              </span>
                            )}
                          </div>

                        </div>
                      );
                    })}
                  </div>

                  {/* Begin countdown launch trigger button only for host */}
                  <div className="pt-3">
                    {activeRoomData.players[myPlayerId]?.isHost ? (
                      <button
                        onClick={handleStartHostRace}
                        disabled={getPlayersList().length < 2 || !getPlayersList().every((p: any) => p.isReady)}
                        className="w-full flex items-center justify-center space-x-1.5 bg-[#E2B714] hover:bg-[#c9a111] text-black disabled:opacity-40 select-none font-bold text-xs uppercase tracking-wider py-3 rounded-lg cursor-pointer transition active:scale-95"
                      >
                        <Play size={11} className="fill-current" />
                        <span>Initialize synchronized typing test</span>
                      </button>
                    ) : (
                      <div className="text-center p-3.5 bg-neutral-950 border border-neutral-900 rounded-lg animate-pulse text-[10px] text-neutral-400 select-none">
                        Waiting for the room host to trigger countdown launch... Mark yourself "Ready" to unlock the play button.
                      </div>
                    )}
                  </div>

                </div>

              </div>

              {/* R: LOBBY CHAT PORT (4 Columns) */}
              <div className="lg:col-span-5 bg-[#111111] border border-neutral-900 rounded-xl p-5 h-[400px] flex flex-col justify-between">
                <div className="space-y-3 flex-1 flex flex-col min-h-0">
                  <h5 className="text-white font-sans text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 pb-2 border-b border-neutral-900">
                    <MessageSquare size={12} className="text-[#7C5CFC]" />
                    <span>Lobby Chat Room</span>
                  </h5>

                  {/* Messages box list scroll */}
                  <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 py-1 font-mono text-[10px]">
                    {activeRoomData.chat?.map((msg: any, idx: number) => (
                      <div key={idx} className="space-y-0.5">
                        <div className="flex items-center space-x-1">
                          <span className="text-[12px]">{msg.avatar}</span>
                          <span className="text-[#E2B714] font-bold">{msg.sender}:</span>
                          <span className="text-neutral-500 text-[8px] ml-auto">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>
                        <p className={`p-2 rounded text-neutral-300 leading-relaxed break-words ${
                          msg.text.startsWith('[EMOJI]') ? 'bg-[#7C5CFC]/10 text-xl text-center border border-[#7C5CFC]/10' : 'bg-neutral-950 border border-neutral-900/50'
                        }`}>
                          {msg.text.startsWith('[EMOJI]') ? msg.text.replace('[EMOJI] ', '') : msg.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Instant Action Reactions */}
                <div className="flex gap-1.5 py-2 overflow-x-auto no-scrollbar justify-center border-t border-neutral-900/50">
                  {['🔥', '👍', '👏', '⚡', '👑', '🎯', '👋'].map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => handleTriggerEmoji(em)}
                      className="bg-neutral-950 border border-neutral-900 hover:border-neutral-700 h-7 w-7 rounded flex items-center justify-center text-sm transition"
                    >
                      {em}
                    </button>
                  ))}
                </div>

                {/* Submission text footer form */}
                <form onSubmit={handlePushChat} className="flex space-x-1.5 pt-2 border-t border-neutral-900/40">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type comments in chat..."
                    className="flex-1 bg-black/60 border border-neutral-900 text-white rounded p-2 text-xs outline-none focus:border-[#7C5CFC] font-mono"
                  />
                  <button
                    type="submit"
                    className="bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-white p-2 rounded transition cursor-pointer"
                  >
                    <Send size={11} />
                  </button>
                </form>

              </div>

            </div>
          )}

          {/* S3. SYNCHRONIZED COUNTDOWN TIMER CHANNELS */}
          {customRoomState === 'countdown' && (
            <div className="rounded-xl border border-[#222222] bg-[#111111]/90 p-16 text-center max-w-xl mx-auto space-y-6">
              <div className="text-[#E2B714] animate-pulse mx-auto flex items-center justify-center">
                <Swords size={40} />
              </div>
              <h1 className="font-sans text-5xl font-black text-white tracking-widest">GET READY</h1>
              <p className="text-xs font-mono text-neutral-500 uppercase tracking-wider">Synchronizing keyboard triggers across both competitors ...</p>
            </div>
          )}

          {/* S4. ACTIVE RUNS SYNCED PLAYERS (RACER VS RACER) */}
          {customRoomState === 'racing' && activeRoomData && (
            <div className="space-y-8 max-w-4xl mx-auto text-left">
              
              {/* Dual Ship trackers */}
              <div className="rounded-xl border border-neutral-900 bg-[#111111]/95 p-5 space-y-4 shadow-xl select-none">
                {getPlayersList().map((pl: any) => {
                  const isMe = pl.id === myPlayerId;
                  return (
                    <div key={pl.id} className="space-y-1.5">
                      <div className="flex justify-between items-center font-mono text-xs">
                        <div className="flex items-center space-x-1.5">
                          <span className="text-sm bg-neutral-900 px-1 rounded">{pl.avatar}</span>
                          <span className={`font-sans font-bold ${isMe ? 'text-[#E2B714]' : 'text-neutral-400'}`}>
                            {pl.username} {isMe && '(YOU)'}
                          </span>
                          <span>{pl.flag}</span>
                        </div>
                        <span className="text-white font-bold">{pl.wpm} WPM ({Math.round(pl.progress)}%)</span>
                      </div>

                      <div className="h-6 w-full bg-black/80 rounded-lg relative overflow-hidden border border-neutral-900">
                        <div 
                          className={`absolute mt-1 transition-all duration-300 pointer-events-none ${
                            isMe ? 'text-[#E2B714]' : 'text-neutral-500'
                          }`}
                          style={{ left: `${Math.max(0, pl.progress - 4)}%` }}
                        >
                          <Rocket size={14} className="rotate-90 fill-current animate-bounce" />
                        </div>
                        <div className={`h-full rounded-r ${
                          isMe ? 'bg-gradient-to-r from-[#E2B714]/5 to-[#E2B714]/30' : 'bg-neutral-900'
                        }`} style={{ width: `${pl.progress}%` }} />
                      </div>

                    </div>
                  );
                })}
              </div>

              {/* Lesons block inputs */}
              <div className="rounded-xl border border-[#222222] bg-[#111111]/35 p-6 space-y-4">
                <div className="bg-black/50 border border-neutral-900 p-5 rounded-lg flex flex-wrap leading-relaxed select-none font-mono text-xl text-neutral-400">
                  {customWords.map((w, wIdx) => {
                    let tagColor = "text-[#666666]";
                    if (wIdx === customWordIndex) {
                      tagColor = "text-white bg-neutral-900/60 border border-neutral-800 rounded px-1.5 py-0.5";
                    } else if (w.status === 'complete') {
                      tagColor = "text-[#E2B714]";
                    } else if (w.status === 'error') {
                      tagColor = "text-[#CA4754]";
                    }

                    return (
                      <span key={wIdx} className={`mr-3 mb-1.5 ${tagColor}`}>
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

                <input
                  type="text"
                  className="w-full bg-black/60 border border-[#222222] rounded-lg p-3 text-xs font-mono text-white outline-none focus:border-[#E2B714]"
                  placeholder="Focus cursor here and type word sequence..."
                  onChange={(e) => {
                    const val = e.target.value;
                    const last = val[val.length - 1];
                    if (last) {
                      handleCustomRaceKeyDown(last);
                    }
                    e.target.value = '';
                  }}
                  autoFocus
                />
              </div>

            </div>
          )}

          {/* S5. REMATCH WINNERS DISPLAY COLUMNS */}
          {customRoomState === 'finished' && activeRoomData && (
            <div className="rounded-xl border border-neutral-900 bg-[#0F0F0F] p-8 text-center max-w-xl mx-auto space-y-6">
              <Award size={38} className="text-[#E2B714] mx-auto animate-pulse" />
              <h3 className="text-white font-sans font-black text-xl uppercase tracking-wider">Multiplayer Race Completed</h3>

              <div className="divide-y divide-neutral-900/60 font-mono text-xs py-2">
                {getPlayersList()
                  .sort((a: any, b: any) => b.wpm - a.wpm)
                  .map((pl: any, idx: number) => (
                    <div key={pl.id} className="flex justify-between items-center py-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-base">{idx === 0 ? '👑' : '🥈'}</span>
                        <span className="font-sans font-bold text-white">{pl.username}</span>
                        <span>{pl.flag}</span>
                      </div>
                      <span className="font-bold text-[#E2B714]">{pl.wpm} WPM (Acc: {pl.accuracy || 95}%)</span>
                    </div>
                  ))
                }
              </div>

              <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={handleTriggerRematch}
                  className="w-full flex items-center justify-center space-x-1.5 bg-[#E2B714] hover:bg-[#c9a111] text-black font-extrabold text-xs uppercase tracking-wider py-3 rounded-lg cursor-pointer transition active:scale-95"
                >
                  <RotateCcw size={12} />
                  <span>Propose Rematch</span>
                </button>

                <button
                  onClick={() => {
                    setCreatedRoomCode('');
                    setActiveRoomData(null);
                    setCustomRoomState('selection');
                  }}
                  className="w-full flex items-center justify-center space-x-1 border border-neutral-800 bg-neutral-950 text-white font-mono text-xs uppercase py-3 rounded-lg hover:bg-neutral-900"
                >
                  <span>Leave Chamber Room</span>
                </button>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
