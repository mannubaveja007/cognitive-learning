'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Clock, ShieldAlert, CheckCircle, RefreshCcw } from 'lucide-react';
import { CognitiveTelemetry } from '../hooks/useCognitiveSignals';

interface CognitiveSignalsProps {
  telemetry: CognitiveTelemetry;
  learningSignalScore: number;
}

export default function CognitiveSignals({
  telemetry,
  learningSignalScore,
}: CognitiveSignalsProps) {
  const { hesitationMs, retriesCount, backspaceCount, keystrokeCount, frustrationScore, predictionCount, predictionCorrectCount } = telemetry;

  // Calculate some derived ratios for visualization
  const backspaceRatio = keystrokeCount > 0 ? (backspaceCount / keystrokeCount) * 100 : 0;
  const predictionAccuracy = predictionCount > 0 ? (predictionCorrectCount / predictionCount) * 100 : 0;
  const hesitationSec = (hesitationMs / 1000).toFixed(1);

  // Status message based on LSS
  let zones = {
    title: 'Passive Skimming',
    desc: 'Low cognitive load. Your brain is not adapting. Try typing out hypotheses and debugging without copy-pasting!',
    color: 'text-neutral-500 border-neutral-800 bg-neutral-950/40',
  };

  if (learningSignalScore >= 75) {
    zones = {
      title: 'Optimal Struggle Zone',
      desc: 'High neuro-plastic adaptation! Your active pausing, refactoring, and hypothesis generation are unlocking long-term recall schema.',
      color: 'text-neon-emerald border-neon-emerald/30 bg-neon-emerald/5',
    };
  } else if (learningSignalScore >= 40) {
    zones = {
      title: 'Competent Assimilation',
      desc: 'Moderate effort. Deepen your understanding by pausing to explain details in your own words when the AI prompts you.',
      color: 'text-neon-amber border-neon-amber/30 bg-neon-amber/5',
    };
  }

  return (
    <div className="flex flex-col h-full cyber-panel overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-cyber-border bg-neutral-950/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-neon-emerald" />
          <h2 className="text-sm font-mono font-bold tracking-wider uppercase text-neutral-200">
            Cognitive Signal Engine
          </h2>
        </div>
        <span className="text-[9px] font-mono bg-neutral-900 border border-neutral-800 text-neutral-500 px-2 py-0.5 rounded uppercase">
          Bio-Feedback Telemetry
        </span>
      </div>

      {/* Main Signal Display */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        
        {/* Large Learning Signal Score Indicator */}
        <div className="flex flex-col items-center justify-center p-6 bg-neutral-950/60 border border-cyber-border rounded-xl relative">
          
          {/* Circular Progress Ring */}
          <div className="relative w-28 h-28 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="56"
                cy="56"
                r="48"
                className="stroke-neutral-900 fill-none"
                strokeWidth="6"
              />
              <motion.circle
                cx="56"
                cy="56"
                r="48"
                className="fill-none"
                stroke={learningSignalScore >= 75 ? '#10b981' : learningSignalScore >= 40 ? '#f59e0b' : '#52525b'}
                strokeWidth="6"
                strokeDasharray="301.6"
                initial={{ strokeDashoffset: 301.6 }}
                animate={{ strokeDashoffset: 301.6 - (301.6 * learningSignalScore) / 100 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xl font-mono font-black tracking-tighter text-neutral-100">
                {learningSignalScore}
              </span>
              <span className="text-[8px] font-mono text-neutral-500 uppercase tracking-widest">
                Adaptation
              </span>
            </div>
          </div>

          <div className="relative group cursor-help flex flex-col items-center">
            <span className="text-xs font-mono font-bold text-neutral-300 mt-4 uppercase tracking-wider flex items-center gap-1.5 hover:text-neon-emerald transition-colors">
              Learning Signal Score (LSS) <span className="text-[10px] text-neutral-500 font-normal">(?)</span>
            </span>
            {/* Hover Tooltip card */}
            <div className="absolute bottom-full mb-2 hidden group-hover:block w-64 p-3 bg-neutral-900 border border-cyber-border rounded-xl text-[10px] font-sans text-neutral-300 shadow-2xl leading-relaxed z-50 text-center">
              🧠 **Learning Signal Score**: A real-time metric tracking active struggle. High scores (75%+) represent active thinking, prediction, and refactoring efforts, indicating high memory consolidation.
            </div>
          </div>
          <span className="text-[10px] font-mono text-neutral-500 mt-0.5">
            Plasticity Index: {learningSignalScore > 65 ? 'EXCELLENT' : 'NOMINAL'}
          </span>
        </div>

        {/* Dynamic Plasticity State Box */}
        <div className={`p-3.5 border rounded-xl font-mono text-[11px] leading-relaxed transition-colors duration-300 ${zones.color}`}>
          <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider mb-1.5">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{zones.title}</span>
          </div>
          <p className="text-neutral-400 font-sans text-xs">{zones.desc}</p>
        </div>

        {/* Telemetric Grid */}
        <div className="grid grid-cols-2 gap-3 select-none">
          {/* Pausing Hesitation */}
          <div className="p-3 bg-neutral-950/60 border border-cyber-border rounded-xl space-y-1.5 relative group cursor-help">
            <div className="flex items-center justify-between text-neutral-500 text-[10px] font-mono uppercase">
              <span className="flex items-center gap-1 hover:text-neutral-300 transition-colors">
                Thinking Pauses <span className="text-[9px] text-neutral-600 font-normal">(?)</span>
              </span>
              <Clock className="w-3.5 h-3.5" />
            </div>
            {/* Tooltip */}
            <div className="absolute bottom-full mb-2 hidden group-hover:block w-48 p-2.5 bg-neutral-900 border border-cyber-border rounded-lg text-[10px] font-sans text-neutral-300 shadow-2xl leading-relaxed z-50">
              ⏱️ **Thinking Pauses**: Time spent pausing to analyze code or formulate hypotheses instead of copying. Active pausing triggers retention!
            </div>
            <div className="text-base font-mono font-extrabold text-neutral-200">
              {hesitationSec}s
            </div>
            <div className="text-[9px] font-mono text-neutral-500">
              Active reflection tracking
            </div>
          </div>

          {/* Refactoring Friction */}
          <div className="p-3 bg-neutral-950/60 border border-cyber-border rounded-xl space-y-1.5 relative group cursor-help">
            <div className="flex items-center justify-between text-neutral-500 text-[10px] font-mono uppercase">
              <span className="flex items-center gap-1 hover:text-neutral-300 transition-colors">
                Backspace Rate <span className="text-[9px] text-neutral-600 font-normal">(?)</span>
              </span>
              <ShieldAlert className="w-3.5 h-3.5 text-neon-amber" />
            </div>
            {/* Tooltip */}
            <div className="absolute bottom-full mb-2 hidden group-hover:block w-48 p-2.5 bg-neutral-900 border border-cyber-border rounded-lg text-[10px] font-sans text-neutral-300 shadow-2xl leading-relaxed z-50">
              ✏️ **Backspace Rate**: Percentage of refactoring deletions. High backspacing indicates active problem-solving and logic checks.
            </div>
            <div className="text-base font-mono font-extrabold text-neutral-200">
              {backspaceRatio.toFixed(1)}%
            </div>
            <div className="text-[9px] font-mono text-neutral-500">
              {backspaceCount} deletions tracked
            </div>
          </div>

          {/* Compilation Retries */}
          <div className="p-3 bg-neutral-950/60 border border-cyber-border rounded-xl space-y-1.5 relative group cursor-help">
            <div className="flex items-center justify-between text-neutral-500 text-[10px] font-mono uppercase">
              <span className="flex items-center gap-1 hover:text-neutral-300 transition-colors">
                Run Retries <span className="text-[9px] text-neutral-600 font-normal">(?)</span>
              </span>
              <RefreshCcw className="w-3.5 h-3.5 text-neon-emerald" />
            </div>
            {/* Tooltip */}
            <div className="absolute bottom-full mb-2 hidden group-hover:block w-48 p-2.5 bg-neutral-900 border border-cyber-border rounded-lg text-[10px] font-sans text-neutral-300 shadow-2xl leading-relaxed z-50">
              🔄 **Run Retries**: Number of sandbox executions. High trials reflect trial-and-error corrections which build mental schemas.
            </div>
            <div className="text-base font-mono font-extrabold text-neutral-200">
              {retriesCount}
            </div>
            <div className="text-[9px] font-mono text-neutral-500">
              Trial-and-error markers
            </div>
          </div>

          {/* Prediction accuracy */}
          <div className="p-3 bg-neutral-950/60 border border-cyber-border rounded-xl space-y-1.5 relative group cursor-help">
            <div className="flex items-center justify-between text-neutral-500 text-[10px] font-mono uppercase">
              <span className="flex items-center gap-1 hover:text-neutral-300 transition-colors">
                Hypothesis <span className="text-[9px] text-neutral-600 font-normal">(?)</span>
              </span>
              <CheckCircle className="w-3.5 h-3.5 text-neon-emerald" />
            </div>
            {/* Tooltip */}
            <div className="absolute bottom-full mb-2 hidden group-hover:block w-48 p-2.5 bg-neutral-900 border border-cyber-border rounded-lg text-[10px] font-sans text-neutral-300 shadow-2xl leading-relaxed z-50">
              🎯 **Hypothesis Accuracy**: Stated prediction success. Hypothesizing outcomes before checking trains predictive intelligence.
            </div>
            <div className="text-base font-mono font-extrabold text-neutral-200">
              {predictionCount > 0 ? `${Math.round(predictionAccuracy)}%` : '0%'}
            </div>
            <div className="text-[9px] font-mono text-neutral-500">
              {predictionCorrectCount}/{predictionCount} predicted
            </div>
          </div>
        </div>

        {/* Live Frustration Heat-gauge */}
        <div className="p-3.5 bg-neutral-950/60 border border-cyber-border rounded-xl space-y-2">
          <div className="flex justify-between items-center text-[10px] font-mono uppercase text-neutral-500">
            <span>Frustration Threshold Indicator</span>
            <span className={frustrationScore > 60 ? 'text-neon-red font-bold animate-pulse' : frustrationScore > 35 ? 'text-neon-amber font-bold' : 'text-neutral-400'}>
              {frustrationScore}% Intensity
            </span>
          </div>
          
          {/* Custom colored progress track */}
          <div className="w-full h-2 bg-neutral-900 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${
                frustrationScore > 60
                  ? 'bg-neon-red shadow-[0_0_8px_rgba(239,68,68,0.5)]'
                  : frustrationScore > 35
                  ? 'bg-neon-amber shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                  : 'bg-neon-emerald shadow-[0_0_8px_rgba(16,185,129,0.5)]'
              }`}
              animate={{ width: `${frustrationScore}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          
          <div className="flex justify-between text-[9px] font-mono text-neutral-600 uppercase">
            <span>Flow State (Optimal)</span>
            <span>Struggle (Extreme)</span>
          </div>
        </div>

      </div>
    </div>
  );
}
