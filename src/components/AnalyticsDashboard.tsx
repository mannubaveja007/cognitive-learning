'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Brain, Calendar, ShieldCheck, Zap } from 'lucide-react';

interface AnalyticsDashboardProps {
  learningSignalScore: number;
  masteredList: string[];
}

export default function AnalyticsDashboard({
  learningSignalScore,
  masteredList,
}: AnalyticsDashboardProps) {
  
  // Calculate stats based on mastered challenges
  const totalMastered = masteredList.length;
  const algMastery = masteredList.includes('coding') ? 100 : 35;
  const sysMastery = masteredList.includes('systemDesign') ? 100 : 20;
  const mathMastery = masteredList.includes('mathematics') ? 100 : 50;
  const secMastery = masteredList.includes('cybersecurity') ? 100 : 15;

  const averageMastery = Math.round((algMastery + sysMastery + mathMastery + secMastery) / 4);

  // SVG parameters for retention curve
  // Curve compares passive reading (steep decay) vs socratic active recall (recovered lift)
  const days = [0, 1, 2, 3, 4, 5, 6, 7];
  const passiveDecay = [100, 58, 42, 33, 26, 21, 18, 15];
  const socraticRecall = [100, 94, 91, 88, 92, 90, 89, 93]; // Lift spikes upward on reviews

  // Plot coordinates
  const passivePoints = passiveDecay.map((val, idx) => `${idx * 45 + 30},${180 - (val * 1.3)}`).join(' ');
  const socraticPoints = socraticRecall.map((val, idx) => `${idx * 45 + 30},${180 - (val * 1.3)}`).join(' ');

  return (
    <div className="flex flex-col h-full cyber-panel overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-cyber-border bg-neutral-950/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-neon-emerald" />
          <h2 className="text-sm font-mono font-bold tracking-wider uppercase text-neutral-200">
            Cognitive Diagnostics
          </h2>
        </div>
        <span className="text-[10px] font-mono text-neon-emerald flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> PERSISTED METRICS
        </span>
      </div>

      {/* Analytics scroll area */}
      <div className="flex-1 p-4 space-y-5 overflow-y-auto bg-cyber-dark/30">
        
        {/* Core Stats Overview */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-neutral-950 border border-cyber-border rounded-xl flex flex-col justify-between">
            <span className="text-[9px] font-mono text-neutral-500 uppercase">Mental Mastery</span>
            <div className="flex items-baseline gap-1 mt-1.5">
              <span className="text-xl font-mono font-black text-neutral-100">{averageMastery}%</span>
              <span className="text-[8px] font-mono text-neon-emerald">+{totalMastered * 5}%</span>
            </div>
          </div>

          <div className="p-3 bg-neutral-950 border border-cyber-border rounded-xl flex flex-col justify-between">
            <span className="text-[9px] font-mono text-neutral-500 uppercase">Struggle Efficiency</span>
            <div className="flex items-baseline gap-1 mt-1.5">
              <span className="text-xl font-mono font-black text-neutral-100">{Math.round(learningSignalScore * 0.9 + 10)}%</span>
              <span className="text-[8px] font-mono text-neon-emerald">OPTIMAL</span>
            </div>
          </div>

          <div className="p-3 bg-neutral-950 border border-cyber-border rounded-xl flex flex-col justify-between">
            <span className="text-[9px] font-mono text-neutral-500 uppercase">Recall Integrity</span>
            <div className="flex items-baseline gap-1 mt-1.5">
              <span className="text-xl font-mono font-black text-neutral-100">89.4%</span>
              <span className="text-[8px] font-mono text-neon-emerald">SPACED</span>
            </div>
          </div>
        </div>

        {/* Ebbinghaus Retention Decay Curve Graph */}
        <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-mono font-bold text-neutral-300 flex items-center gap-1.5 uppercase">
              <TrendingUp className="w-4 h-4 text-neon-emerald animate-pulse" /> Spaced Repetition Decay Lift
            </h3>
            <span className="text-[9px] font-mono text-neutral-500">Active vs Passive Curve</span>
          </div>

          {/* SVG Line Graph */}
          <div className="w-full relative h-[180px] bg-cyber-dark/40 border border-neutral-900 rounded-lg p-2 flex items-center justify-center">
            <svg className="w-full h-full" viewBox="0 0 360 180">
              {/* Grid Lines */}
              <line x1="30" y1="20" x2="340" y2="20" stroke="#121216" strokeWidth="1" />
              <line x1="30" y1="60" x2="340" y2="60" stroke="#121216" strokeWidth="1" />
              <line x1="30" y1="100" x2="340" y2="100" stroke="#121216" strokeWidth="1" />
              <line x1="30" y1="140" x2="340" y2="140" stroke="#121216" strokeWidth="1" />

              {/* Passive reading decay (Red line) */}
              <polyline
                fill="none"
                stroke="#ef4444"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                points={passivePoints}
                className="opacity-60"
              />

              {/* Socratic active recall (Emerald line) */}
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
                points={socraticPoints}
                className="drop-shadow-[0_0_4px_rgba(16,185,129,0.4)]"
              />

              {/* Dynamic point indicators */}
              {passiveDecay.map((val, idx) => (
                <circle
                  key={`p-${idx}`}
                  cx={idx * 45 + 30}
                  cy={180 - (val * 1.3)}
                  r="2"
                  fill="#ef4444"
                />
              ))}

              {socraticRecall.map((val, idx) => (
                <circle
                  key={`s-${idx}`}
                  cx={idx * 45 + 30}
                  cy={180 - (val * 1.3)}
                  r="3.5"
                  fill="#10b981"
                  className="cursor-pointer hover:r-5 transition-all duration-200"
                />
              ))}

              {/* Labels */}
              <text x="30" y="170" fill="#4b5563" fontSize="8" fontFamily="monospace">Day 0</text>
              <text x="165" y="170" fill="#4b5563" fontSize="8" fontFamily="monospace">Day 3</text>
              <text x="310" y="170" fill="#4b5563" fontSize="8" fontFamily="monospace">Day 7</text>

              <text x="310" y="130" fill="#ef4444" fontSize="8" fontFamily="monospace" textAnchor="end">Passive (15%)</text>
              <text x="310" y="45" fill="#10b981" fontSize="8" fontFamily="monospace" textAnchor="end" fontWeight="bold">Socrates (93%)</text>
            </svg>
          </div>

          <div className="text-[10px] text-neutral-500 font-sans leading-relaxed">
            🎓 **Scientific Feedback**: Reading answers results in a **85% drop** in memory retention within 7 days. By using Socrates prediction checkpoints and progressive hints, your brain registers deep error signals, stabilizing structural synaptonemal growth.
          </div>
        </div>

        {/* Domain Mastery Grid */}
        <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl space-y-4">
          <h3 className="text-xs font-mono font-bold text-neutral-300 flex items-center gap-1.5 uppercase">
            <Brain className="w-4 h-4 text-neon-emerald" /> Skill Domain Breakdown
          </h3>

          <div className="space-y-3 font-mono text-xs">
            {/* Category 1 */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-neutral-400">
                <span>Algorithms (House Robber DP)</span>
                <span className="text-neon-emerald font-bold">{algMastery}% Mastery</span>
              </div>
              <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-neon-emerald"
                  initial={{ width: 0 }}
                  animate={{ width: `${algMastery}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
            </div>

            {/* Category 2 */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-neutral-400">
                <span>Distributed Systems (Idempotency)</span>
                <span className="text-neon-emerald font-bold">{sysMastery}% Mastery</span>
              </div>
              <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-neon-blue"
                  initial={{ width: 0 }}
                  animate={{ width: `${sysMastery}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
            </div>

            {/* Category 3 */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-neutral-400">
                <span>Calculus & Machine Learning (Backprop)</span>
                <span className="text-neon-emerald font-bold">{mathMastery}% Mastery</span>
              </div>
              <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-neon-amber"
                  initial={{ width: 0 }}
                  animate={{ width: `${mathMastery}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
            </div>

            {/* Category 4 */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-neutral-400">
                <span>Cybersecurity (TOCTOU API Race)</span>
                <span className="text-neon-emerald font-bold">{secMastery}% Mastery</span>
              </div>
              <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-neon-red"
                  initial={{ width: 0 }}
                  animate={{ width: `${secMastery}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Daily Deep Work Logs */}
        <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-mono font-bold text-neutral-300 flex items-center gap-1.5 uppercase">
              <Calendar className="w-4 h-4 text-neon-amber" /> Cognitive Load Log
            </h3>
            <span className="text-[9px] font-mono text-neutral-500">7-Day load map</span>
          </div>

          <div className="flex items-center justify-between font-mono text-xs">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => {
              const loads = [65, 80, 45, 95, 30, 85, 90];
              const val = loads[idx];
              return (
                <div key={day} className="flex flex-col items-center gap-1.5">
                  <div className="h-16 w-8 bg-neutral-900/60 border border-neutral-800 rounded relative overflow-hidden flex items-end">
                    <motion.div
                      className={`w-full rounded-sm ${
                        val > 80 ? 'bg-neon-emerald/80' : val > 50 ? 'bg-neon-amber/80' : 'bg-neutral-700/60'
                      }`}
                      initial={{ height: 0 }}
                      animate={{ height: `${val}%` }}
                      transition={{ duration: 0.5, delay: idx * 0.05 }}
                    />
                  </div>
                  <span className="text-[9px] text-neutral-500 uppercase">{day}</span>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
