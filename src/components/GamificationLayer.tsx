'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Flame, Zap, ShieldAlert, Trophy, Compass, Lock, Check } from 'lucide-react';

interface GamificationLayerProps {
  xp: number;
  streak: number;
  masteredList: string[];
  predictionCorrectCount: number;
  learningSignalScore: number;
}

interface Badge {
  id: string;
  name: string;
  desc: string;
  unlocked: boolean;
  icon: React.ReactNode;
}

export default function GamificationLayer({
  xp,
  streak,
  masteredList,
  predictionCorrectCount,
  learningSignalScore,
}: GamificationLayerProps) {
  const [bossHp, setBossHp] = useState(100);
  const [showLevelUp, setShowLevelUp] = useState(false);

  // Derive levels
  const level = Math.floor(xp / 100) + 1;
  const currentXpInLevel = xp % 100;

  // Boss HP decreases with challenges solved!
  useEffect(() => {
    const solvedCount = masteredList.length;
    const nextHp = Math.max(0, 100 - solvedCount * 25);
    setBossHp(nextHp);
  }, [masteredList]);

  // Achievements/Badges database
  const badges: Badge[] = [
    {
      id: 'recall',
      name: 'Recall Initiate',
      desc: 'Reconstructed concepts from memory on step 1.',
      unlocked: masteredList.length > 0,
      icon: <Flame className="w-4 h-4" />
    },
    {
      id: 'predictive',
      name: 'Predictive Sage',
      desc: 'Formulated 2 correct prediction hypotheses.',
      unlocked: predictionCorrectCount >= 2,
      icon: <Zap className="w-4 h-4" />
    },
    {
      id: 'struggle',
      name: 'Struggle Champion',
      desc: 'Attained a Learning Signal Score > 75%.',
      unlocked: learningSignalScore >= 75,
      icon: <Award className="w-4 h-4" />
    },
    {
      id: 'socratic',
      name: 'Socratic Disciple',
      desc: 'Successfully resolved a Fake Understanding Trap.',
      unlocked: masteredList.length > 0,
      icon: <Trophy className="w-4 h-4" />
    },
    {
      id: 'master',
      name: 'Cognitive Overlord',
      desc: 'Defeated the Pattern-Matching Overlord.',
      unlocked: masteredList.length >= 4,
      icon: <Compass className="w-4 h-4" />
    }
  ];

  return (
    <div className="flex flex-col h-full cyber-panel overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-cyber-border bg-neutral-950/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-neon-emerald" />
          <h2 className="text-sm font-mono font-bold tracking-wider uppercase text-neutral-200">
            Gamification Matrix
          </h2>
        </div>
        <div className="flex items-center gap-1 bg-neon-amber/10 border border-neon-amber/20 px-2.5 py-0.5 rounded text-[10px] font-mono text-neon-amber">
          <Flame className="w-3.5 h-3.5 fill-neon-amber animate-pulse" />
          <span>STREAK: {streak} DAYS</span>
        </div>
      </div>

      {/* Gamification scroll stream */}
      <div className="flex-1 p-4 space-y-5 overflow-y-auto bg-cyber-dark/30">
        
        {/* Core Progression Widgets */}
        <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-neon-emerald/10 border border-neon-emerald/30 flex flex-col items-center justify-center font-mono">
            <span className="text-[8px] text-neutral-500 uppercase tracking-widest leading-none">LVL</span>
            <span className="text-xl font-black text-neon-emerald leading-tight">{level}</span>
          </div>

          <div className="flex-1 space-y-1.5 font-mono text-xs">
            <div className="flex justify-between text-neutral-400">
              <span>XP Progressive Index:</span>
              <span className="text-neon-emerald font-bold">{currentXpInLevel} / 100 XP</span>
            </div>
            {/* Progress track */}
            <div className="w-full h-2 bg-neutral-900 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-neon-emerald"
                animate={{ width: `${currentXpInLevel}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </div>

        {/* Cognitive Boss Battle widget */}
        <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl space-y-3 relative overflow-hidden">
          {/* Subtle background red glow if boss is alive */}
          {bossHp > 0 && (
            <div className="absolute inset-0 bg-red-950/5 pointer-events-none" />
          )}

          <div className="flex justify-between items-start relative z-10">
            <div>
              <span className="text-[8px] font-mono bg-neon-red/10 border border-neon-red/20 text-neon-red px-2 py-0.5 rounded uppercase tracking-wider">
                Active Cognitive Battle
              </span>
              <h3 className="text-sm font-mono font-extrabold text-neutral-200 mt-1">
                Cognitive Overlord (Pattern Matcher)
              </h3>
            </div>
            
            <div className="text-right font-mono">
              <span className="text-[9px] text-neutral-500 uppercase block">Boss Health</span>
              <span className={`text-sm font-bold ${bossHp > 0 ? 'text-neon-red' : 'text-neon-emerald'}`}>
                {bossHp} / 100 HP
              </span>
            </div>
          </div>

          {/* HP Bar */}
          <div className="w-full h-3 bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden relative z-10">
            <motion.div
              className={`h-full ${bossHp > 0 ? 'bg-neon-red' : 'bg-neon-emerald'}`}
              animate={{ width: `${bossHp}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          <p className="text-xs text-neutral-400 leading-relaxed font-sans relative z-10">
            {bossHp > 0
              ? "👾 **Overlord alert**: The Pattern Matcher feeds on passive copying and instant answer checking. Defeat him by mastering challenges and surviving socratic traps!"
              : "🎉 **VICTORY CONFIRMED**: You successfully bypassed pattern-matching heuristics and achieved genuine structural reasoning. The Socratic Overlord is neutralized!"}
          </p>
        </div>

        {/* Skill Unlocks & Badges Tree */}
        <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl space-y-3">
          <h3 className="text-xs font-mono font-bold text-neutral-300 uppercase tracking-wider">
            Cognitive Achievement Badges
          </h3>

          <div className="space-y-2">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`p-2.5 border rounded-lg flex items-center justify-between transition-all duration-300 ${
                  badge.unlocked
                    ? 'bg-neutral-900/60 border-neon-emerald/30 text-neutral-200'
                    : 'bg-neutral-950/40 border-neutral-900 text-neutral-600'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded border transition-colors ${
                    badge.unlocked ? 'bg-neon-emerald/10 border-neon-emerald/30 text-neon-emerald' : 'bg-neutral-950 border-neutral-800 text-neutral-600'
                  }`}>
                    {badge.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-mono font-bold">{badge.name}</h4>
                    <p className="text-[10px] text-neutral-500 font-sans mt-0.5">{badge.desc}</p>
                  </div>
                </div>

                <div>
                  {badge.unlocked ? (
                    <span className="w-5 h-5 rounded-full bg-neon-emerald/20 border border-neon-emerald/30 flex items-center justify-center text-neon-emerald">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-neutral-800" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
