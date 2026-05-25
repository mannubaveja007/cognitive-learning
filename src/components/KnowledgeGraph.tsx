'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Network, HelpCircle, Activity, ShieldAlert, Sparkles, BookOpen } from 'lucide-react';

interface Node {
  id: string;
  label: string;
  category: string;
  mastery: number; // 0 to 100
  decay: number; // 0 to 100 (100 = full retention, 0 = fully decayed)
  x: number;
  y: number;
  status: 'mastered' | 'weak' | 'decaying' | 'locked';
  prereqOf?: string[];
  dependencies?: string[];
  description: string;
}

interface KnowledgeGraphProps {
  activeChallengeId: string;
  onSelectChallenge: (id: string) => void;
  masteredList: string[];
}

export default function KnowledgeGraph({
  activeChallengeId,
  onSelectChallenge,
  masteredList,
}: KnowledgeGraphProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(activeChallengeId);

  // High fidelity cognitive node database
  const nodes: Node[] = [
    {
      id: 'recursion',
      label: 'Basic Recursion',
      category: 'Algorithms',
      mastery: 100,
      decay: 95,
      x: 100,
      y: 100,
      status: 'mastered',
      prereqOf: ['coding'],
      description: 'Understanding self-referential subproblems, induction steps, and call stack depths.',
    },
    {
      id: 'coding',
      label: 'House Robber DP',
      category: 'Algorithms',
      mastery: masteredList.includes('coding') ? 100 : 35,
      decay: masteredList.includes('coding') ? 98 : 42,
      x: 240,
      y: 100,
      status: masteredList.includes('coding') ? 'mastered' : 'decaying',
      dependencies: ['recursion'],
      description: 'Translating exponential recursion trees into optimized O(1) space sliding transitions.',
    },
    {
      id: 'db_constraints',
      label: 'SQL Unique Keys',
      category: 'Systems',
      mastery: 85,
      decay: 88,
      x: 100,
      y: 220,
      status: 'mastered',
      prereqOf: ['systemDesign'],
      description: 'Applying relational indexing, unique keys, and transactional atomicity thresholds.',
    },
    {
      id: 'systemDesign',
      label: 'Idempotency Gateway',
      category: 'Systems',
      mastery: masteredList.includes('systemDesign') ? 100 : 20,
      decay: masteredList.includes('systemDesign') ? 95 : 30,
      x: 240,
      y: 220,
      status: masteredList.includes('systemDesign') ? 'mastered' : 'weak',
      dependencies: ['db_constraints'],
      description: 'Engineering race-free request fingerprints, Redis lock TTLs, and Visa reconciliations.',
    },
    {
      id: 'chain_rule',
      label: 'Chain Rule Calculus',
      category: 'Mathematics',
      mastery: 92,
      decay: 55,
      x: 100,
      y: 340,
      status: 'decaying',
      prereqOf: ['mathematics'],
      description: 'Applying partial derivatives across compounding functional transformations.',
    },
    {
      id: 'mathematics',
      label: 'Gradient backprop',
      category: 'Mathematics',
      mastery: masteredList.includes('mathematics') ? 100 : 50,
      decay: masteredList.includes('mathematics') ? 98 : 74,
      x: 240,
      y: 340,
      status: masteredList.includes('mathematics') ? 'mastered' : 'decaying',
      dependencies: ['chain_rule'],
      description: 'Resolving vanishing products of compounding partial activations in deep layers.',
    },
    {
      id: 'isolation',
      label: 'ACID Row Locks',
      category: 'Cybersecurity',
      mastery: 90,
      decay: 90,
      x: 100,
      y: 460,
      status: 'mastered',
      prereqOf: ['cybersecurity'],
      description: 'Setting SELECT FOR UPDATE bounds and multi-transaction isolation limits.',
    },
    {
      id: 'cybersecurity',
      label: 'Wallet Race Attacks',
      category: 'Cybersecurity',
      mastery: masteredList.includes('cybersecurity') ? 100 : 15,
      decay: masteredList.includes('cybersecurity') ? 95 : 25,
      x: 240,
      y: 460,
      status: masteredList.includes('cybersecurity') ? 'mastered' : 'weak',
      dependencies: ['isolation'],
      description: 'Exploiting TOCTOU concurrency gaps to compromise balanced transaction states.',
    }
  ];

  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  return (
    <div className="flex flex-col h-full cyber-panel overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-cyber-border bg-neutral-950/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-neon-emerald" />
          <h2 className="text-sm font-mono font-bold tracking-wider uppercase text-neutral-200">
            Cognitive Knowledge Graph
          </h2>
        </div>
        <div className="flex gap-3 text-[10px] font-mono text-neutral-400">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-neon-emerald" /> Mastered</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-neon-amber animate-pulse" /> Decaying</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-neon-red animate-ping" /> Weak</span>
        </div>
      </div>

      {/* Main SVG Visualization */}
      <div className="flex-1 relative bg-[#040405] cyber-grid-overlay overflow-hidden flex items-center justify-center p-4">
        {/* Animated Scanline Background overlay */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="w-full h-0.5 bg-neon-emerald/5 shadow-[0_0_10px_rgba(16,185,129,0.2)] animate-scanline" />
        </div>

        <svg className="w-full h-full min-h-[480px]" viewBox="0 0 380 540">
          <defs>
            <linearGradient id="conn-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1f1f23" />
              <stop offset="50%" stopColor="#10b981" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>

          {/* Dotted Connections / Prerequisite Lines */}
          {nodes.map(node => {
            if (!node.dependencies) return null;
            return node.dependencies.map(depId => {
              const depNode = nodes.find(n => n.id === depId);
              if (!depNode) return null;
              
              const isFlowActive = activeChallengeId === node.id || activeChallengeId === depId;
              
              return (
                <g key={`${depId}-${node.id}`}>
                  {/* Base path line */}
                  <line
                    x1={depNode.x}
                    y1={depNode.y}
                    x2={node.x}
                    y2={node.y}
                    stroke={isFlowActive ? 'url(#conn-gradient)' : '#1c1c22'}
                    strokeWidth={isFlowActive ? 2 : 1.5}
                    strokeDasharray={isFlowActive ? 'none' : '4 4'}
                    className="transition-all duration-300"
                  />
                  {/* Moving electric signal dot if active */}
                  {isFlowActive && (
                    <motion.circle
                      r="3"
                      fill="#10b981"
                      animate={{
                        cx: [depNode.x, node.x],
                        cy: [depNode.y, node.y]
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: 'linear'
                      }}
                      className="mastery-glow"
                    />
                  )}
                </g>
              );
            });
          })}

          {/* Nodes */}
          {nodes.map(node => {
            const isActive = activeChallengeId === node.id;
            const isClickable = ['coding', 'systemDesign', 'mathematics', 'cybersecurity'].includes(node.id);
            const isNodeSelected = selectedNodeId === node.id;

            // Determine border color & glows
            let borderClass = 'stroke-neutral-700';
            let fillClass = 'fill-neutral-900';
            let glowFilter = '';

            if (node.status === 'mastered') {
              borderClass = 'stroke-neon-emerald';
              fillClass = 'fill-neutral-950';
              glowFilter = 'mastery-glow';
            } else if (node.status === 'decaying') {
              borderClass = 'stroke-neon-amber';
              fillClass = 'fill-neutral-950';
              glowFilter = 'decay-glow';
            } else if (node.status === 'weak') {
              borderClass = 'stroke-neon-red';
              fillClass = 'fill-neutral-950';
              glowFilter = 'weakness-glow';
            }

            return (
              <g
                key={node.id}
                className={`cursor-pointer group transition-all duration-300`}
                onClick={() => {
                  setSelectedNodeId(node.id);
                  if (isClickable) {
                    onSelectChallenge(node.id);
                  }
                }}
              >
                {/* Selector outer pulsing ring if highlighted */}
                {isNodeSelected && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="24"
                    fill="none"
                    stroke={node.status === 'mastered' ? '#10b981' : node.status === 'weak' ? '#ef4444' : '#f59e0b'}
                    strokeWidth="1"
                    strokeDasharray="2 2"
                    className="animate-spin"
                    style={{ transformOrigin: `${node.x}px ${node.y}px`, animationDuration: '6s' }}
                  />
                )}

                {/* Inner background node */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isActive ? '17' : '14'}
                  className={`${fillClass} ${borderClass} transition-all duration-200`}
                  strokeWidth={isActive ? '2.5' : '1.5'}
                />

                {/* Mastery glowing halo rings inside the node */}
                {node.status === 'mastered' && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="8"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="1.5"
                    className="opacity-40"
                  />
                )}

                {/* Node labels */}
                <text
                  x={node.x}
                  y={node.y + (isActive ? 32 : 28)}
                  textAnchor="middle"
                  className={`text-[10px] font-mono tracking-wide transition-colors duration-200 ${
                    isActive ? 'fill-neon-emerald font-bold' : 'fill-neutral-400 group-hover:fill-neutral-200'
                  }`}
                >
                  {node.label}
                </text>
                
                {/* Category initial indicator inside node */}
                <text
                  x={node.x}
                  y={node.y + 3.5}
                  textAnchor="middle"
                  className="text-[9px] font-mono font-bold fill-neutral-300 select-none pointer-events-none"
                >
                  {node.category[0]}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Selected Node Panel Overlay */}
        <AnimatePresence mode="wait">
          {selectedNode && (
            <motion.div
              key={selectedNode.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="absolute bottom-4 left-4 right-4 p-4.5 bg-neutral-950/95 border border-cyber-border rounded-xl flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-mono bg-neutral-900 border border-neutral-800 px-2 py-0.5 rounded text-neutral-400 uppercase tracking-widest">
                    {selectedNode.category}
                  </span>
                  <h3 className="text-sm font-mono font-extrabold text-neutral-100 mt-1">{selectedNode.label}</h3>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-mono text-neutral-500 block uppercase">Mastery State</span>
                  <span className={`text-sm font-mono font-bold ${
                    selectedNode.mastery > 80 ? 'text-neon-emerald' : selectedNode.mastery > 40 ? 'text-neon-amber' : 'text-neon-red'
                  }`}>
                    {selectedNode.mastery}%
                  </span>
                </div>
              </div>

              <p className="text-xs text-neutral-400 leading-relaxed font-sans">{selectedNode.description}</p>

              <div className="flex items-center justify-between border-t border-neutral-900 pt-2.5 mt-1">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-neutral-500">
                  <Activity className="w-3.5 h-3.5 text-neon-amber" />
                  <span>Retention Integrity: {selectedNode.decay}%</span>
                </div>

                {['coding', 'systemDesign', 'mathematics', 'cybersecurity'].includes(selectedNode.id) ? (
                  <button
                    onClick={() => onSelectChallenge(selectedNode.id)}
                    className={`px-3 py-1.5 text-[10px] font-mono font-bold uppercase rounded transition-all duration-200 flex items-center gap-1 cursor-pointer ${
                      activeChallengeId === selectedNode.id
                        ? 'bg-neon-emerald/20 border border-neon-emerald text-neon-emerald'
                        : 'bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-neutral-100'
                    }`}
                  >
                    <BookOpen className="w-3 h-3" />
                    {activeChallengeId === selectedNode.id ? 'ACTIVE TRAINING' : 'LOAD TO ARENA'}
                  </button>
                ) : (
                  <span className="text-[9px] font-mono text-neutral-600 uppercase">PREREQ UNIT - ALWAYS ARMED</span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
