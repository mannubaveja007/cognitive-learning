'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Network, BarChart3, Trophy, Play, CheckCircle, ShieldAlert, Sparkles, HelpCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

import { useCognitiveSignals } from '../hooks/useCognitiveSignals';
import { SocraticSession, initializeSocraticSession, socraticChallenges } from '../lib/socraticEngine';

import SocraticSidebar from '../components/SocraticSidebar';
import CognitiveSignals from '../components/CognitiveSignals';
import ArenaWorkspace from '../components/ArenaWorkspace';
import KnowledgeGraph from '../components/KnowledgeGraph';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import GamificationLayer from '../components/GamificationLayer';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'arena' | 'graph' | 'analytics' | 'gamification'>('arena');
  const [challengeId, setChallengeId] = useState<string>('coding');
  const [session, setSession] = useState<SocraticSession | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(true);
  
  // Gamification tracking states
  const [masteredList, setMasteredList] = useState<string[]>([]);
  const [xp, setXp] = useState(135); // Initial XP
  const [streak] = useState(4); // 4-day streak
  const [elo, setElo] = useState(1400); // Start Elo

  // Telemetry hook
  const {
    telemetry,
    learningSignalScore,
    trackKeyPress,
    incrementRetries,
    recordConfidence,
    recordPrediction,
    resetTelemetry,
  } = useCognitiveSignals();

  // Initialize session whenever challenge changes
  useEffect(() => {
    setSession(initializeSocraticSession(challengeId));
    resetTelemetry();
  }, [challengeId]);

  const activeChallenge = socraticChallenges[challengeId];

  // Callback when a user completes the prediction checkpoint
  const handlePredictionConfirm = (correct: boolean) => {
    recordPrediction(correct);
    if (correct) {
      setXp(prev => prev + 25); // +25 XP for correct hypothesis!
      // Trigger mini confetti
      confetti({
        particleCount: 40,
        spread: 40,
        origin: { y: 0.8, x: 0.8 }
      });
    }
  };

  // Callback when user successfully solves the core sandbox test
  const handleRunTestResult = (success: boolean) => {
    if (success && session && session.currentStep === 'guidance') {
      // Trigger "Trap" phase (Fake Understanding Probing)
      const updatedSession = {
        ...session,
        currentStep: 'trap' as const,
        messages: [
          ...session.messages,
          {
            id: `trap-trigger-${Date.now()}`,
            sender: 'ai' as const,
            text: activeChallenge.fakeUnderstandingTrap.question,
            timestamp: Date.now(),
            type: 'trap' as const,
          }
        ]
      };
      setSession(updatedSession);
      setXp(prev => prev + 35);
      
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 }
      });
    }
  };

  // Callback when user completes the fake understanding trap (Full Mastery!)
  const handleChallengeMastery = () => {
    if (!masteredList.includes(challengeId)) {
      setMasteredList(prev => [...prev, challengeId]);
      setXp(prev => prev + 100);
      setElo(prev => prev + 150); // Significant Elo bump

      // Ultimate Mastery Confetti explosion
      const duration = 2 * 1000;
      const end = Date.now() + duration;

      (function frame() {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 }
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 }
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      }());
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-cyber-dark text-foreground">
      {/* Background Matrix/Radar Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_800px_at_50%_-100px,rgba(16,185,129,0.06),transparent)] pointer-events-none" />

      {/* Main OS Header Navbar */}
      <header className="h-14 border-b border-cyber-border bg-neutral-950/70 backdrop-blur-md px-4 flex items-center justify-between z-10 shrink-0 select-none">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-neon-emerald/10 border border-neon-emerald/20 rounded">
            <Cpu className="w-5 h-5 text-neon-emerald animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-mono font-black tracking-widest uppercase text-neutral-100 flex items-center gap-1">
              Socrates <span className="text-[10px] text-neon-emerald border border-neon-emerald/30 px-1 rounded font-bold tracking-normal uppercase">AI.OS</span>
            </h1>
            <p className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Cognitive operating system</p>
          </div>
        </div>

        {/* Global telemetry ribbon */}
        <div className="flex items-center gap-6">
          {/* Onboarding Trigger Button */}
          <button
            onClick={() => setShowOnboarding(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-neutral-900 border border-neutral-800 hover:border-neon-emerald/30 hover:text-neon-emerald rounded-lg text-xs font-mono text-neutral-400 cursor-pointer transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" /> HOW TO LEARN
          </button>

          {/* Elo Progress */}
          <div className="flex flex-col items-end font-mono">
            <span className="text-[8px] text-neutral-500 uppercase">COGNITIVE ELO</span>
            <span className="text-xs font-bold text-neutral-300">{elo} Elo</span>
          </div>

          {/* User Status Badge */}
          <div className="hidden sm:flex flex-col items-end font-mono">
            <span className="text-[8px] text-neutral-500 uppercase">Training focus</span>
            <span className="text-xs font-semibold text-neon-emerald">Active Learning Zone</span>
          </div>

          {/* XP Display */}
          <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-3 py-1 rounded-lg">
            <Sparkles className="w-3.5 h-3.5 text-neon-amber" />
            <span className="text-xs font-mono font-bold text-neutral-300">{xp} XP</span>
          </div>
        </div>
      </header>

      {/* Primary Dashboard layout grid */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Leftmost Sidebar tabs (Quick toggles for learning tabs) */}
        <nav className="w-16 border-r border-cyber-border bg-neutral-950/40 flex flex-col items-center py-4 gap-4 shrink-0 select-none">
          <button
            onClick={() => setActiveTab('arena')}
            className={`p-3 rounded-lg border transition-all duration-200 relative group cursor-pointer ${
              activeTab === 'arena'
                ? 'bg-neon-emerald/10 border-neon-emerald text-neon-emerald shadow-[0_0_10px_rgba(16,185,129,0.15)]'
                : 'border-transparent text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <Play className="w-5 h-5" />
            <span className="absolute left-full ml-2 px-2 py-1 bg-neutral-900 text-neutral-300 text-[10px] font-mono rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-55 pointer-events-none">
              Arena
            </span>
          </button>

          <button
            onClick={() => setActiveTab('graph')}
            className={`p-3 rounded-lg border transition-all duration-200 relative group cursor-pointer ${
              activeTab === 'graph'
                ? 'bg-neon-emerald/10 border-neon-emerald text-neon-emerald shadow-[0_0_10px_rgba(16,185,129,0.15)]'
                : 'border-transparent text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <Network className="w-5 h-5" />
            <span className="absolute left-full ml-2 px-2 py-1 bg-neutral-900 text-neutral-300 text-[10px] font-mono rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-55 pointer-events-none">
              Knowledge Graph
            </span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`p-3 rounded-lg border transition-all duration-200 relative group cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-neon-emerald/10 border-neon-emerald text-neon-emerald shadow-[0_0_10px_rgba(16,185,129,0.15)]'
                : 'border-transparent text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="absolute left-full ml-2 px-2 py-1 bg-neutral-900 text-neutral-300 text-[10px] font-mono rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-55 pointer-events-none">
              Diagnostics
            </span>
          </button>

          <button
            onClick={() => setActiveTab('gamification')}
            className={`p-3 rounded-lg border transition-all duration-200 relative group cursor-pointer ${
              activeTab === 'gamification'
                ? 'bg-neon-emerald/10 border-neon-emerald text-neon-emerald shadow-[0_0_10px_rgba(16,185,129,0.15)]'
                : 'border-transparent text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <Trophy className="w-5 h-5" />
            <span className="absolute left-full ml-2 px-2 py-1 bg-neutral-900 text-neutral-300 text-[10px] font-mono rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-55 pointer-events-none">
              Streaks & Strengths
            </span>
          </button>
        </nav>

        {/* Center Panel (Main active dashboard window - renders selected tab) */}
        <main className="flex-1 flex flex-col min-w-0 p-4 border-r border-cyber-border overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.15 }}
              className="flex-1 h-full overflow-hidden"
            >
              {activeTab === 'arena' && session && (
                <ArenaWorkspace
                  challengeId={challengeId}
                  onCodeChange={trackKeyPress}
                  onRunTest={handleRunTestResult}
                  isPredictionVerified={session.predictionVerified}
                  onTrackKeyPress={trackKeyPress}
                  onIncrementRetries={incrementRetries}
                  socraticStep={session.currentStep}
                />
              )}

              {activeTab === 'graph' && (
                <KnowledgeGraph
                  activeChallengeId={challengeId}
                  onSelectChallenge={(id) => {
                    setChallengeId(id);
                    setActiveTab('arena'); // Bounce back to arena on select
                  }}
                  masteredList={masteredList}
                />
              )}

              {activeTab === 'analytics' && (
                <AnalyticsDashboard
                  learningSignalScore={learningSignalScore}
                  masteredList={masteredList}
                />
              )}

              {activeTab === 'gamification' && (
                <GamificationLayer
                  xp={xp}
                  streak={streak}
                  masteredList={masteredList}
                  predictionCorrectCount={telemetry.predictionCorrectCount}
                  learningSignalScore={learningSignalScore}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Right Panel (Socratic Mentor Chat and Live Bio-feedback Telemetry hud) */}
        <aside className="w-80 md:w-96 hidden lg:flex flex-col select-none shrink-0 overflow-hidden">
          {/* Top Half: Socratic Chat */}
          <div className="flex-1 min-h-[300px] border-b border-cyber-border overflow-hidden">
            {session && (
              <SocraticSidebar
                session={session}
                onChangeSession={setSession}
                telemetry={telemetry}
                learningSignalScore={learningSignalScore}
                onConfirmPrediction={handlePredictionConfirm}
                onCompleteChallenge={handleChallengeMastery}
              />
            )}
          </div>

          {/* Bottom Half: Cognitive Telemetry HUD */}
          <div className="h-[280px] shrink-0 overflow-hidden">
            <CognitiveSignals
              telemetry={telemetry}
              learningSignalScore={learningSignalScore}
            />
          </div>
        </aside>

      </div>

      {/* Socratic Onboarding Guide Overlay */}
      <AnimatePresence>
        {showOnboarding && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="max-w-2xl w-full bg-neutral-950 border border-cyber-border rounded-2xl overflow-hidden shadow-2xl relative"
            >
              {/* Header */}
              <div className="p-6 border-b border-cyber-border bg-neutral-900/40 flex items-center gap-3">
                <div className="p-2 bg-neon-emerald/15 border border-neon-emerald/30 rounded-xl text-neon-emerald">
                  <Cpu className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h2 className="text-lg font-mono font-black text-neutral-100 uppercase tracking-wider">
                    Welcome to Socrates AI
                  </h2>
                  <p className="text-xs font-mono text-neon-emerald uppercase tracking-widest mt-0.5 animate-pulse">
                    The Neuro-Adaptive Mind Trainer
                  </p>
                </div>
              </div>

              {/* Body content */}
              <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto font-sans">
                <p className="text-sm text-neutral-300 leading-relaxed">
                  Hi Learner! Socrates AI is built to do something standard platforms avoid: **preserves productive struggle**. 
                  Instead of copying code or reading pre-written answers, this operating system trains you to think, predict, fail, and construct genuine understanding.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 bg-neutral-900/60 border border-neutral-900 rounded-xl space-y-1">
                    <span className="text-[10px] font-mono text-neon-emerald font-bold uppercase tracking-widest block">
                      Step 1: Active Recall
                    </span>
                    <h4 className="text-xs font-mono font-bold text-neutral-200">Reconstruct From Memory</h4>
                    <p className="text-[11px] text-neutral-400 leading-relaxed font-sans">
                      The Socratic Mentor asks you to explain the core concepts in your own words *before* exposing standard templates.
                    </p>
                  </div>

                  <div className="p-4 bg-neutral-900/60 border border-neutral-900 rounded-xl space-y-1">
                    <span className="text-[10px] font-mono text-neon-emerald font-bold uppercase tracking-widest block">
                      Step 2: Prediction
                    </span>
                    <h4 className="text-xs font-mono font-bold text-neutral-200">Declare a Hypothesis</h4>
                    <p className="text-[11px] text-neutral-400 leading-relaxed font-sans">
                      You must predict the output of an algorithm or transaction thread *before* testing it. Error feedback forces synapse growth!
                    </p>
                  </div>

                  <div className="p-4 bg-neutral-900/60 border border-neutral-900 rounded-xl space-y-1">
                    <span className="text-[10px] font-mono text-neon-emerald font-bold uppercase tracking-widest block">
                      Step 3: Sandbox Debugging
                    </span>
                    <h4 className="text-xs font-mono font-bold text-neutral-200">Write Space-Free Solutions</h4>
                    <p className="text-[11px] text-neutral-400 leading-relaxed font-sans">
                      Work in interactive code sandboxes or systems simulators. Simple arrays are blocked to force optimal O(1) sliding window variables.
                    </p>
                  </div>

                  <div className="p-4 bg-neutral-900/60 border border-neutral-900 rounded-xl space-y-1">
                    <span className="text-[10px] font-mono text-neon-emerald font-bold uppercase tracking-widest block">
                      Step 4: Mastery Trap
                    </span>
                    <h4 className="text-xs font-mono font-bold text-neutral-200">Escape Mental Pitfalls</h4>
                    <p className="text-[11px] text-neutral-400 leading-relaxed font-sans">
                      Passing sandbox tests triggers a final mental check. Escape the fake understanding trap to officially master the node!
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-neon-amber/5 border border-neon-amber/15 rounded-xl flex gap-3 text-xs leading-relaxed text-neutral-400 mt-2">
                  <ShieldAlert className="w-5.5 h-5.5 text-neon-amber shrink-0 mt-0.5 animate-bounce" />
                  <div>
                    <strong className="text-neutral-200 block font-mono uppercase tracking-wider text-[10px] mb-0.5">
                      Scientific Telemetry: Struggle is learning!
                    </strong>
                    Our sensors monitor your writing pauses, backspace deletion rates, and retries to calculate a **Learning Signal Score**. Pause to think; optimal struggle builds deep long-term retention.
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-cyber-border bg-neutral-900/40 flex justify-end">
                <button
                  onClick={() => setShowOnboarding(false)}
                  className="px-6 py-2.5 bg-neon-emerald hover:bg-emerald-600 active:scale-95 text-neutral-950 font-mono font-black text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                >
                  Engage Mind Training
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
