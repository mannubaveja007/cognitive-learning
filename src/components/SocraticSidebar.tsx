'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, HelpCircle, Eye, ShieldAlert, Cpu } from 'lucide-react';
import { SocraticSession, Challenge, socraticChallenges, verifyPrediction, handleUserMessage, handleTrapAnswer } from '../lib/socraticEngine';

interface SocraticSidebarProps {
  session: SocraticSession;
  onChangeSession: (session: SocraticSession) => void;
  telemetry: any;
  learningSignalScore: number;
  onConfirmPrediction: (correct: boolean) => void;
  onCompleteChallenge: () => void;
}

export default function SocraticSidebar({
  session,
  onChangeSession,
  telemetry,
  learningSignalScore,
  onConfirmPrediction,
  onCompleteChallenge,
}: SocraticSidebarProps) {
  const challenge = socraticChallenges[session.challengeId];
  const [inputText, setInputText] = useState('');
  const [activeHintIndex, setActiveHintIndex] = useState<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session.messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    
    // Track user keypress or active telemetry trigger
    const { session: newSession, actionEffect } = handleUserMessage(session, inputText, telemetry);
    onChangeSession(newSession);
    setInputText('');

    if (actionEffect === 'challenge_mastered') {
      onCompleteChallenge();
    }
  };

  const handlePredictionSelect = (index: number) => {
    const { session: newSession, correct } = verifyPrediction(session, index);
    onChangeSession(newSession);
    onConfirmPrediction(correct);
  };

  const handleTrapSelect = (index: number) => {
    const { session: newSession, correct } = handleTrapAnswer(session, index);
    onChangeSession(newSession);
    if (correct) {
      onCompleteChallenge();
    }
  };

  const unlockHint = (tierIndex: number) => {
    if (session.unlockedHintTiers.includes(tierIndex)) {
      setActiveHintIndex(activeHintIndex === tierIndex ? null : tierIndex);
      return;
    }

    const updatedSession = {
      ...session,
      unlockedHintTiers: [...session.unlockedHintTiers, tierIndex],
      messages: [
        ...session.messages,
        {
          id: `hint-unlocked-${Date.now()}`,
          sender: 'ai' as const,
          text: `[Unlocked Hint Tier ${tierIndex + 1}: ${challenge.incrementalHints[tierIndex].label}]\n\n${challenge.incrementalHints[tierIndex].content}`,
          timestamp: Date.now(),
        }
      ]
    };
    onChangeSession(updatedSession);
    setActiveHintIndex(tierIndex);
  };

  return (
    <div className="flex flex-col h-full cyber-panel overflow-hidden border-l border-cyber-border">
      {/* Socratic Header */}
      <div className="p-4 border-b border-cyber-border bg-neutral-950/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-neon-emerald animate-pulse" />
          <div>
            <h2 className="text-sm font-mono font-bold tracking-wider uppercase text-neutral-200">Socratic Mentor</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-neon-emerald animate-ping" />
              <span className="text-[10px] font-mono text-neutral-400">ACTIVE COGNITION</span>
            </div>
          </div>
        </div>
        
        {/* Real-time Learning Score display */}
        <div className="flex flex-col items-end">
          <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Growth Zone</span>
          <span className={`text-sm font-mono font-extrabold ${
            learningSignalScore > 75 ? 'text-neon-emerald' : learningSignalScore > 40 ? 'text-neon-amber' : 'text-neutral-400'
          }`}>
            {learningSignalScore}% LSS
          </span>
        </div>
      </div>

      {/* Socratic Chat Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm font-sans">
        <AnimatePresence initial={false}>
          {session.messages.map((msg) => {
            const isAI = msg.sender === 'ai';
            
            // Render styled notification overlays for special questions
            if (msg.type === 'active-recall') {
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 cyber-panel-glow border-neon-emerald/30 bg-neon-emerald/5 rounded-xl space-y-2"
                >
                  <div className="flex items-center gap-2 text-neon-emerald font-mono text-xs font-bold uppercase tracking-wider">
                    <Sparkles className="w-4 h-4" />
                    <span>Active Recall Prompter</span>
                  </div>
                  <p className="text-neutral-200 leading-relaxed font-mono text-xs">{msg.text}</p>
                </motion.div>
              );
            }

            if (msg.type === 'prediction') {
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 cyber-panel-glow-amber border-neon-amber/30 bg-neon-amber/5 rounded-xl space-y-3"
                >
                  <div className="flex items-center gap-2 text-neon-amber font-mono text-xs font-bold uppercase tracking-wider">
                    <Eye className="w-4 h-4" />
                    <span>Prediction Checkpoint</span>
                  </div>
                  <p className="text-neutral-200 text-xs font-mono leading-relaxed">{msg.text}</p>
                  
                  {/* Grid of prediction choices */}
                  <div className="grid grid-cols-1 gap-2 pt-2">
                    {challenge.predictionOptions.map((opt, i) => (
                      <button
                        key={i}
                        onClick={() => handlePredictionSelect(i)}
                        className="p-2.5 text-left text-xs font-mono bg-neutral-900 border border-neutral-800 hover:border-neon-amber/60 hover:bg-neon-amber/10 rounded-lg text-neutral-300 transition-all duration-200 active:scale-95"
                      >
                        {i + 1}. {opt}
                      </button>
                    ))}
                  </div>
                </motion.div>
              );
            }

            if (msg.type === 'trap') {
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 border border-neon-red/30 bg-neon-red/5 rounded-xl space-y-3"
                >
                  <div className="flex items-center gap-2 text-neon-red font-mono text-xs font-bold uppercase tracking-wider animate-pulse">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Fake Understanding Probe</span>
                  </div>
                  <p className="text-neutral-200 text-xs font-mono leading-relaxed">{msg.text}</p>
                  
                  {/* Trap Option Buttons */}
                  <div className="grid grid-cols-1 gap-2 pt-2">
                    {challenge.fakeUnderstandingTrap.options.map((opt, i) => (
                      <button
                        key={i}
                        onClick={() => handleTrapSelect(i)}
                        className="p-2.5 text-left text-xs font-mono bg-neutral-900 border border-neutral-800 hover:border-neon-red/60 hover:bg-neon-red/10 rounded-lg text-neutral-300 transition-all duration-200 active:scale-95"
                      >
                        {i + 1}. {opt}
                      </button>
                    ))}
                  </div>
                </motion.div>
              );
            }

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}
              >
                <div className={`max-w-[85%] p-3 rounded-xl border ${
                  isAI
                    ? 'bg-neutral-900/60 border-neutral-800 text-neutral-300 rounded-bl-none'
                    : 'bg-neon-emerald/10 border-neon-emerald/30 text-neutral-100 rounded-br-none font-mono text-xs'
                }`}>
                  <p className="whitespace-pre-line leading-relaxed text-xs">{msg.text}</p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={chatEndRef} />
      </div>

      {/* Progressive Scaffolding Hints Bar */}
      {session.currentStep === 'guidance' && (
        <div className="p-3 border-t border-cyber-border bg-neutral-950/60">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-neutral-400 flex items-center gap-1 uppercase tracking-wider">
              <HelpCircle className="w-3.5 h-3.5 text-neon-emerald" /> Scaffolding hints
            </span>
            <span className="text-[9px] font-mono text-neutral-500">PAUSE INCREASES RETENTION</span>
          </div>
          <div className="flex gap-2">
            {challenge.incrementalHints.map((hint, i) => {
              const isUnlocked = session.unlockedHintTiers.includes(i);
              return (
                <button
                  key={i}
                  onClick={() => unlockHint(i)}
                  className={`flex-1 py-1.5 px-2 text-[10px] font-mono border rounded transition-all duration-200 ${
                    isUnlocked
                      ? 'bg-neutral-900 border-neon-emerald text-neon-emerald font-bold shadow-[0_0_8px_rgba(16,185,129,0.1)]'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-500 hover:border-neutral-700 hover:text-neutral-400'
                  }`}
                >
                  T{i + 1} Hint
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Input panel (Not displayed when predictions/traps require selections) */}
      {session.currentStep !== 'prediction' && session.currentStep !== 'trap' && (
        <div className="p-3 border-t border-cyber-border bg-neutral-950">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
              placeholder={
                session.currentStep === 'active-recall'
                  ? "Explain your mental model..."
                  : "Explain your line of reasoning here..."
              }
              className="flex-1 bg-neutral-900 border border-neutral-800 focus:border-neon-emerald focus:ring-1 focus:ring-neon-emerald text-neutral-200 text-xs font-mono px-3 py-2 rounded-lg outline-none placeholder-neutral-600 transition-all duration-200"
            />
            <button
              onClick={handleSend}
              className="px-3 bg-neon-emerald hover:bg-emerald-600 active:scale-95 text-neutral-950 font-bold rounded-lg transition-all duration-200 flex items-center justify-center cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between text-[9px] font-mono text-neutral-500">
            <span>Adaptive mentor auto-saving</span>
            <span>ENTER to submit hypothesis</span>
          </div>
        </div>
      )}
    </div>
  );
}
