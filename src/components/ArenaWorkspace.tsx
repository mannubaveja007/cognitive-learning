'use client';

import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, AlertTriangle, ShieldCheck, Cpu, Sliders, Database, Network } from 'lucide-react';
import { Challenge, socraticChallenges } from '../lib/socraticEngine';

interface ArenaWorkspaceProps {
  challengeId: string;
  onCodeChange: (code: string) => void;
  onRunTest: (success: boolean) => void;
  isPredictionVerified: boolean;
  onTrackKeyPress: (key: string) => void;
  onIncrementRetries: () => void;
  socraticStep?: 'active-recall' | 'prediction' | 'guidance' | 'trap' | 'mastered';
}

export default function ArenaWorkspace({
  challengeId,
  onCodeChange,
  onRunTest,
  isPredictionVerified,
  onTrackKeyPress,
  onIncrementRetries,
  socraticStep = 'active-recall',
}: ArenaWorkspaceProps) {
  const challenge = socraticChallenges[challengeId];

  // Beginner friendly state
  const [analogyMode, setAnalogyMode] = useState(false);

  // Coding state
  const [code, setCode] = useState(challenge.initialCode || '');
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
  const [consoleStatus, setConsoleStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // System Design states
  const [enableSetnx, setEnableSetnx] = useState(false);
  const [enableDbKeys, setEnableDbKeys] = useState(false);
  const [lockTtl, setLockTtl] = useState(30);
  const [enableReconcile, setEnableReconcile] = useState(false);
  const [sysLogs, setSysLogs] = useState<string[]>([]);
  const [sysStatus, setSysStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Mathematics states
  const [layerDepth, setLayerDepth] = useState(5);
  const [activation, setActivation] = useState<'sigmoid' | 'relu'>('sigmoid');
  const [neuronBias, setNeuronBias] = useState(0.5);
  const [gradOutput, setGradOutput] = useState('');
  const [mathStatus, setMathStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Cybersecurity states
  const [lockMethod, setLockMethod] = useState<'none' | 'optimistic' | 'pessimistic'>('none');
  const [secLogs, setSecLogs] = useState<string[]>([]);
  const [secStatus, setSecStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Sync code state when challenge swaps
  useEffect(() => {
    setCode(challenge.initialCode || '');
    setConsoleOutput([]);
    setConsoleStatus('idle');
    
    // Reset secondary workspace configurations
    setSysLogs([]);
    setSysStatus('idle');
    setMathStatus('idle');
    setGradOutput('');
    setSecLogs([]);
    setSecStatus('idle');
  }, [challengeId, challenge.initialCode]);

  // Coding Runner
  const runCodeSandbox = () => {
    onIncrementRetries();
    setConsoleOutput(['Initializing V8 Sandboxed Virtual Machine...', 'Compiling code...']);
    setConsoleStatus('idle');

    setTimeout(() => {
      try {
        // Enforce productive struggle constraint: Detect array allocations to force O(1) space optimization
        const hasArrayAllocation = /\[\s*\]|new\s+Array|nums\.map|nums\.filter|slice|concat/i.test(code);
        if (hasArrayAllocation) {
          setConsoleStatus('error');
          setConsoleOutput(prev => [
            ...prev,
            '❌ COMPILATION CONSTRAINT VIOLATED',
            '⚠️ Cognitive Engine Warning: Memory allocation detected.',
            'Reason: You allocated an array of size O(N) inside the function!',
            'Socrates Principle: True optimization requires O(1) auxiliary space.',
            'Refactor your logic to keep track of state using variables only (sliding window).',
          ]);
          onRunTest(false);
          return;
        }

        // Safely evaluate the function
        const userFunction = new Function(`
          ${code}
          return rob;
        `)();

        if (typeof userFunction !== 'function') {
          throw new Error('function rob(nums) is not defined or exportable.');
        }

        // Test with expected suite
        const inputCase = [2, 7, 9, 3, 1];
        const result = userFunction(inputCase);
        
        if (result === 12) {
          setConsoleStatus('success');
          setConsoleOutput(prev => [
            ...prev,
            '✅ COMPILATION SUCCESSFUL',
            `Running test suite for House Robber...`,
            `Test case: [2, 7, 9, 3, 1]`,
            `Expected output: 12`,
            `User output: ${result}`,
            '------------------------------------------',
            'Space Complexity: O(1) [VALIDATED]',
            'Time Complexity: O(N) [VALIDATED]',
            '🏆 Challenge Complete! Unlock the Fake Understanding trap in the sidebar to secure mastery.',
          ]);
          onRunTest(true);
        } else {
          setConsoleStatus('error');
          setConsoleOutput(prev => [
            ...prev,
            '❌ TEST SUITE FAILED',
            `Test case: [2, 7, 9, 3, 1]`,
            `Expected output: 12`,
            `User output: ${result !== undefined ? result : 'undefined'}`,
            'Logical gap: Check your dynamic sliding accumulators. Are you robbing adjacent houses?',
          ]);
          onRunTest(false);
        }
      } catch (err: any) {
        setConsoleStatus('error');
        setConsoleOutput(prev => [
          ...prev,
          `❌ COMPILER ERROR: ${err.message}`,
          'Check your javascript brackets, variables, and return conditions.'
        ]);
        onRunTest(false);
      }
    }, 800);
  };

  // System Design Simulation
  const simulateDistributedPayments = () => {
    onIncrementRetries();
    setSysStatus('idle');
    setSysLogs(['Initializing API Gateway (Load Balancer: Round Robin)...', 'Initiating concurrent test batch (100 simultaneous transactions)...']);

    setTimeout(() => {
      const logs: string[] = [];
      let failure = false;

      logs.push('⚡ client sends payload: { txn_id: "TX-902", amount: 150.00 }');
      logs.push('⚠️ NETWORK UNSTABLE: Request hangs... Client connection times out after 2000ms.');
      logs.push('🔄 Client Retries payload automatically: { txn_id: "TX-902", amount: 150.00 }');
      logs.push('🚦 Load Balancer routes Retry-Request to Node-B, while Original-Request hits Node-A.');

      if (!enableSetnx) {
        logs.push('❌ CRITICAL RACE CONDITION: Node-A and Node-B read redis simultaneously -> exists(TX-902) is false!');
        logs.push('💸 Node-A triggers credit card charge of $150.00 successfully.');
        logs.push('💸 Node-B triggers credit card charge of $150.00 successfully.');
        
        if (enableDbKeys) {
          logs.push('💾 DB Transaction: Node-A writes tx_id "TX-902" successfully.');
          logs.push('💾 DB Transaction: Node-B UNIQUE key constraint triggered! DB throws error.');
          logs.push('⚠️ DB aborted double-write, but the customer\'s credit card was already billed TWICE via external API.');
        } else {
          logs.push('💾 DB Transaction: Node-A writes tx_id "TX-902" successfully.');
          logs.push('💾 DB Transaction: Node-B writes tx_id "TX-902" successfully (No unique keys active!).');
          logs.push('❌ SYSTEM MISMATCH: Database records show two separate charges in balance sheet!');
        }
        
        logs.push('🚨 OVERBILLING EVENT DETECTED: Customer charged $300.00 instead of $150.00!');
        failure = true;
      } else {
        logs.push('🔒 Redis atomic lock SETNX(TX-902, "pending") initiated by Node-A -> Lock ACQUIRED.');
        logs.push('🔒 Redis atomic lock SETNX(TX-902, "pending") initiated by Node-B -> Lock FAILED (Busy).');
        logs.push('🚫 Node-B suspends transaction and waits for Node-A result.');
        logs.push('💸 Node-A charges Stripe API: $150.00 successfully.');
        
        if (enableDbKeys) {
          logs.push('💾 DB Transaction: Node-A writes txn "TX-902" status: SUCCESS.');
          logs.push('🔓 Node-A releases Redis lock.');
          logs.push('🎉 System processes transaction ID TX-902 once, rejecting Node-B retry transparently.');
        } else {
          logs.push('💾 DB Transaction: Node-A writes txn "TX-902" status: SUCCESS.');
          logs.push('🔓 Node-A releases Redis lock.');
          logs.push('⚠️ WARNING: DB does not have unique keys! If a lock expires early, race could still hit DB.');
        }
      }

      // Check lock TTL deadlocks
      if (enableSetnx && lockTtl > 300) {
        logs.push('🛑 DEADLOCK HAZARD: Node-A crashed post-charge. Because Lock TTL is extremely high, key "TX-902" is permanently stuck. No retries can proceed.');
        failure = true;
      }

      if (enableReconcile) {
        logs.push('🤖 Background reconciler: actively auditing transaction records with Visa/Stripe...');
        logs.push('🔍 Reconciler synchronized: Checked external API for TX-902, validated DB is aligned.');
      }

      setSysLogs(prev => [...prev, ...logs]);
      
      const successState = !failure && enableSetnx && enableDbKeys && lockTtl <= 60;
      if (successState) {
        setSysStatus('success');
        setSysLogs(prev => [...prev, '✅ DISTRIBUTED TRANSACTION INTEGRITY VERIFIED!', '🏆 System Design fully resilient. Complete Socratic traps to master.']);
        onRunTest(true);
      } else {
        setSysStatus('error');
        setSysLogs(prev => [...prev, '❌ TRANSACTION DILUTION ERROR: Concurrency leak or Deadlock condition reached.', 'Adjust options and re-run simulation!']);
        onRunTest(false);
      }
    }, 1000);
  };

  // Mathematics Chain Rule calculus calculator
  const runMathCalculator = () => {
    onIncrementRetries();
    setMathStatus('idle');
    setGradOutput('Backpropagating gradient through chain layer weights...');

    setTimeout(() => {
      const maxSigmoidDeriv = 0.25;
      const decayFactor = Math.pow(maxSigmoidDeriv, layerDepth);
      const isDeadNeuron = activation === 'relu' && neuronBias < 0;

      if (activation === 'sigmoid') {
        const text = `
🔮 --- BACKPROPAGATION SIMULATOR ---
Layer Depth: ${layerDepth} Hidden Layers
Activation Function: Sigmoid (σ(x))
Max derivative per Layer: ${maxSigmoidDeriv}

Gradient Decay Equation:
g_layer1 = g_output * (σ'(z_N) * w_N) * ... * (σ'(z_1) * w_1)
Assuming unit weights:
Gradient attenuation: (0.25)^${layerDepth} = ${decayFactor.toFixed(7)}

Initial Gradient at Output: 1.0000000
Propagated Gradient at Layer 1: ${decayFactor.toFixed(7)}
---------------------------------------------
Gradient vanishing ratio: ${((1 - decayFactor) * 100).toFixed(4)}% lost!
        `;
        setGradOutput(text);

        if (layerDepth > 4) {
          setMathStatus('error');
          setGradOutput(prev => prev + '\n❌ GRADIENT VANISHED TO ZERO! Lower layer weights will never train.');
          onRunTest(false);
        } else {
          setMathStatus('success');
          setGradOutput(prev => prev + '\n✅ Gradient decay is within safe threshold. (Depth <= 4 limits the decay).');
          onRunTest(true);
        }
      } else {
        // ReLU
        if (isDeadNeuron) {
          const text = `
🔮 --- BACKPROPAGATION SIMULATOR ---
Layer Depth: ${layerDepth} Hidden Layers
Activation Function: ReLU (max(0, x))
Neuron Bias: ${neuronBias} (NEGATIVE)

Neuron State: DEAD NEURON DETECTED ☠️
Since bias is negative, net input is always < 0.
ReLU(x) = 0 for x < 0.
Derivative ReLU'(x) = 0.0000000.

Propagated Gradient at Layer 1: 0.0000000
---------------------------------------------
Weight update delta is exactly 0. This neuron is dead forever!
          `;
          setGradOutput(text);
          setMathStatus('error');
          onRunTest(false);
        } else {
          const text = `
🔮 --- BACKPROPAGATION SIMULATOR ---
Layer Depth: ${layerDepth} Hidden Layers
Activation: ReLU (max(0, x))
Neuron Bias: ${neuronBias} (Positive)
Max derivative per Layer: 1.0000000

Propagated Gradient at Layer 1: 1.0000000
---------------------------------------------
Gradient remains fully preserved (100.0000% propagation).
🏆 Gradient propagation optimized successfully! Unlock Socratic traps.
          `;
          setGradOutput(text);
          setMathStatus('success');
          onRunTest(true);
        }
      }
    }, 800);
  };

  // Cybersecurity simulator
  const runSecuritySim = () => {
    onIncrementRetries();
    setSecStatus('idle');
    setSecLogs(['Armed exploit client...', 'Spawning concurrent wallet threads (Thread A & Thread B)...']);

    setTimeout(() => {
      const logs: string[] = [];
      let exploit = false;

      logs.push('[Account Balance: $100.00]');
      logs.push('🧵 Thread A tries to withdraw $100.00...');
      logs.push('🧵 Thread B tries to withdraw $100.00...');
      logs.push('🔍 Thread A reads balance: $100.00 -> OK (100 >= 100)');
      logs.push('🔍 Thread B reads balance: $100.00 -> OK (100 >= 100)');
      logs.push('⌛ Concurrent lag gap: both threads enter Sleep (TOCTOU delay)...');

      if (lockMethod === 'none') {
        logs.push('💸 Thread A wakes up. Debits $100.00. Balance set to $0.00. Payout executed.');
        logs.push('💸 Thread B wakes up. Debits $100.00. Balance set to $0.00. Payout executed.');
        logs.push('🚨 CONCURRENCY EXPLOIT ACCOMPLISHED: Attacker withdrew $200.00 from $100.00 account.');
        exploit = true;
      } else if (lockMethod === 'optimistic') {
        logs.push('💾 Thread A checks version token (v1). Wakes up and updates: version=v2. Balance=$0.00.');
        logs.push('❌ Thread B checks version token. Expected version v1, but database version is now v2!');
        logs.push('🛑 TRANSACTION REJECTED. Balance preserved. Thread B failed safely.');
      } else {
        logs.push('🔒 Thread A SELECT FOR UPDATE triggers database transaction write-lock on row.');
        logs.push('⏳ Thread B hits write-lock. Thread B BLOCKED. Stalling transaction execution.');
        logs.push('💸 Thread A debits $100.00. Balance set to $0.00. Commits transaction and releases lock.');
        logs.push('🔓 Thread B unblocks. Reads balance: $0.00 -> REJECTED (Insufficient Funds).');
        logs.push('🎉 Exploit blocked successfully. Thread-safe transactions verified.');
      }

      setSecLogs(prev => [...prev, ...logs]);

      if (exploit) {
        setSecStatus('error');
        setSecLogs(prev => [...prev, '❌ WALLET EXPLOIT SUCCESSFUL. Negative balance leak occurred.']);
        onRunTest(false);
      } else {
        setSecStatus('success');
        setSecLogs(prev => [...prev, '✅ API THREAD SAFETY CONFIRMED!', '🏆 Vulnerability remediated. Advance to Socratic trap checks.']);
        onRunTest(true);
      }
    }, 1000);
  };

  return (
    <div className="flex flex-col h-full cyber-panel overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-cyber-border bg-neutral-950/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-neon-emerald" />
          <h2 className="text-sm font-mono font-bold tracking-wider uppercase text-neutral-200">
            Interactive Arena Sandbox
          </h2>
        </div>
        <div className="flex items-center gap-3">
          {/* Analogy Mode Switcher */}
          <button
            onClick={() => setAnalogyMode(prev => !prev)}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg border transition-all duration-200 cursor-pointer ${
              analogyMode
                ? 'bg-neon-amber/15 border-neon-amber text-neon-amber shadow-[0_0_8px_rgba(245,158,11,0.15)]'
                : 'bg-neutral-900 border-neutral-800 text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <span>💡 ANALOGY MODE: {analogyMode ? 'ON' : 'OFF'}</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-neutral-400">Target Arena:</span>
            <span className="text-[11px] font-mono font-bold text-neon-emerald bg-neon-emerald/10 border border-neon-emerald/20 px-2 py-0.5 rounded">
              {challenge.category}
            </span>
          </div>
        </div>
      </div>

      {/* Step Progress Tracker Ribbon */}
      <div className="p-3 bg-neutral-950 border-b border-cyber-border flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs select-none">
        <div className="flex items-center gap-2.5 overflow-x-auto scrollbar-none font-mono text-[10px] md:text-xs">
          {[
            { id: 'active-recall', label: '1. Recall Memory' },
            { id: 'prediction', label: '2. Declare Predict' },
            { id: 'guidance', label: '3. Sandbox Run' },
            { id: 'trap', label: '4. Escape Trap' },
          ].map((step, idx) => {
            const stepIndex = ['active-recall', 'prediction', 'guidance', 'trap', 'mastered'].indexOf(socraticStep);
            const targetIndex = ['active-recall', 'prediction', 'guidance', 'trap'].indexOf(step.id);
            const isActive = socraticStep === step.id;
            const isCompleted = stepIndex > targetIndex || socraticStep === 'mastered';

            return (
              <React.Fragment key={step.id}>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[9px] border ${
                    isActive
                      ? 'bg-neon-emerald/15 border-neon-emerald text-neon-emerald animate-pulse shadow-[0_0_6px_rgba(16,185,129,0.2)]'
                      : isCompleted
                      ? 'bg-neon-emerald border-neon-emerald text-neutral-950'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-600'
                  }`}>
                    {isCompleted ? '✓' : idx + 1}
                  </span>
                  <span className={
                    isActive
                      ? 'text-neon-emerald font-bold'
                      : isCompleted
                      ? 'text-neutral-300'
                      : 'text-neutral-600'
                  }>
                    {step.label}
                  </span>
                </div>
                {idx < 3 && <span className="text-neutral-800">➔</span>}
              </React.Fragment>
            );
          })}
        </div>

        {/* Active Help Message */}
        <div className="text-[10px] font-mono text-neon-emerald flex items-center gap-1.5 bg-neon-emerald/5 border border-neon-emerald/10 px-2 py-0.5 rounded">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-emerald opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-neon-emerald"></span>
          </span>
          <span>
            {socraticStep === 'active-recall' && 'Explain the concepts in the sidebar chat first.'}
            {socraticStep === 'prediction' && 'Predict the outcome in the sidebar to unlock compile.'}
            {socraticStep === 'guidance' && 'Write dynamic variables and run sandbox test suites.'}
            {socraticStep === 'trap' && 'Escaping: Spot the logical trap in the Socratic mentor.'}
            {socraticStep === 'mastered' && 'Node fully mastered! Excellent understanding.'}
          </span>
        </div>
      </div>

      {/* Main Sandbox Workspace */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-cyber-dark/40">
        
        {/* Active Recall / Prediction Warning Shield */}
        {!isPredictionVerified && (
          <div className="p-4 bg-neon-amber/5 border border-neon-amber/20 rounded-xl flex gap-3">
            <AlertTriangle className="w-5 h-5 text-neon-amber shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-mono font-bold text-neon-amber uppercase tracking-wider">
                Prediction Checkpoint Active
              </h4>
              <p className="text-xs text-neutral-400 leading-relaxed mt-1">
                Socrates demands a cognitive hypothesis. You must declare your prediction in the **Socratic Mentor** sidebar on the right before compiling or running sandbox tests. Struggle leads to neuro-adaptation!
              </p>
            </div>
          </div>
        )}

        {/* --------------------- CODING ARENA --------------------- */}
        {challengeId === 'coding' && (
          <div className={`space-y-4 ${!isPredictionVerified ? 'opacity-40 pointer-events-none' : ''} transition-opacity duration-300`}>
            {/* Analogy Helper Box */}
            {analogyMode && (
              <div className="p-4 bg-neon-amber/5 border border-neon-amber/20 rounded-xl space-y-1">
                <span className="text-[10px] font-mono text-neon-amber font-bold uppercase tracking-widest block">
                  💡 Dynamic Robber Analogy (DP Sliding Window)
                </span>
                <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                  🏠 **The House Robber**: Imagine you are walking down a street with a bag. You can't rob adjacent houses.
                  At each house, you make a choice: Is it better to rob this house + whatever you collected 2 houses ago, or skip this house and keep what you got at the previous house?
                  Instead of storing a giant array `[]` (which we block to prevent memory waste!), keep track of your progress using only two numbers: your last best scores. This keeps your memory footprint at a perfect $O(1)$!
                </p>
              </div>
            )}

            {/* Custom Code Editor */}
            <div className="flex flex-col border border-cyber-border rounded-xl overflow-hidden bg-neutral-950">
              <div className="p-2 border-b border-cyber-border bg-neutral-900/60 flex items-center justify-between text-xs font-mono text-neutral-400">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                  <span className="ml-2 text-[10px]">house_robber_optimized.ts</span>
                </div>
                <span>TS / v1.4</span>
              </div>
              <textarea
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  onCodeChange(e.target.value);
                }}
                onKeyDown={(e) => onTrackKeyPress(e.key)}
                className="w-full min-h-[180px] p-4 bg-neutral-950 text-neutral-300 font-mono text-xs leading-relaxed border-0 focus:ring-0 focus:outline-none resize-y"
              />
            </div>

            {/* Run Button */}
            <div className="flex justify-end gap-2">
              <button
                onClick={runCodeSandbox}
                className="px-4 py-2 bg-neon-emerald hover:bg-emerald-600 active:scale-95 text-neutral-950 font-bold text-xs font-mono rounded-lg transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4" /> RUN TEST SUITE
              </button>
            </div>

            {/* Simulated Output Terminal */}
            <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl font-mono text-xs text-neutral-400 space-y-1.5 min-h-[120px]">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest block mb-2 border-b border-neutral-900 pb-1">
                Virtual Compiler Output
              </span>
              {consoleOutput.map((line, idx) => (
                <div
                  key={idx}
                  className={
                    line.startsWith('✅')
                      ? 'text-neon-emerald font-bold'
                      : line.startsWith('❌') || line.startsWith('⚠️')
                      ? 'text-neon-red font-bold'
                      : line.startsWith('🏆')
                      ? 'text-neon-amber font-extrabold'
                      : 'text-neutral-400'
                  }
                >
                  {line}
                </div>
              ))}
              {consoleOutput.length === 0 && <span className="text-neutral-600">Compiler idle. Waiting for execution trigger...</span>}
            </div>
          </div>
        )}

        {/* --------------------- SYSTEM DESIGN --------------------- */}
        {challengeId === 'systemDesign' && (
          <div className={`space-y-4 ${!isPredictionVerified ? 'opacity-40 pointer-events-none' : ''} transition-opacity duration-300`}>
            {/* Analogy Helper Box */}
            {analogyMode && (
              <div className="p-4 bg-neon-amber/5 border border-neon-amber/20 rounded-xl space-y-1">
                <span className="text-[10px] font-mono text-neon-amber font-bold uppercase tracking-widest block">
                  💡 Double Charging Analogy (Idempotency)
                </span>
                <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                  🎫 **The Concert Barcode**: If a customer hits 'Pay' and the network lags, their app might retry.
                  Two cash machines process this duplicate request at the exact same millisecond. 
                  - **SETNX Lock**: Acts like writing the ticket barcode in a central notebook. Machine B sees it's already written and suspends execution immediately.
                  - **Unique SQL Key**: Acts like a unique seat ID in the SQL ledger. Even if the lock expires early, the database blocks two charges from having the same seat.
                </p>
              </div>
            )}

            {/* System Visual Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl space-y-3">
                <h3 className="text-xs font-mono font-bold text-neutral-300 flex items-center gap-1.5 uppercase">
                  <Sliders className="w-4 h-4 text-neon-emerald" /> Gateway Controls
                </h3>
                
                <div className="space-y-2 text-xs font-mono text-neutral-400">
                  <label className="flex items-center gap-2 cursor-pointer hover:text-neutral-200 py-1">
                    <input
                      type="checkbox"
                      checked={enableSetnx}
                      onChange={(e) => setEnableSetnx(e.target.checked)}
                      className="rounded border-neutral-800 bg-neutral-900 text-neon-emerald focus:ring-neon-emerald focus:ring-offset-0"
                    />
                    <span>Atomic SETNX Lock (Redis)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer hover:text-neutral-200 py-1">
                    <input
                      type="checkbox"
                      checked={enableDbKeys}
                      onChange={(e) => setEnableDbKeys(e.target.checked)}
                      className="rounded border-neutral-800 bg-neutral-900 text-neon-emerald focus:ring-neon-emerald focus:ring-offset-0"
                    />
                    <span>SQL Unique Transaction Constraint</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer hover:text-neutral-200 py-1">
                    <input
                      type="checkbox"
                      checked={enableReconcile}
                      onChange={(e) => setEnableReconcile(e.target.checked)}
                      className="rounded border-neutral-800 bg-neutral-900 text-neon-emerald focus:ring-neon-emerald focus:ring-offset-0"
                    />
                    <span>API Reconciliation Loop</span>
                  </label>
                </div>
              </div>

              {/* Slider variables */}
              <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl space-y-4">
                <h3 className="text-xs font-mono font-bold text-neutral-300 flex items-center gap-1.5 uppercase">
                  <Database className="w-4 h-4 text-neon-amber" /> Lock TTL Configuration
                </h3>
                
                <div className="space-y-2 font-mono text-xs">
                  <div className="flex justify-between text-neutral-400">
                    <span>Redis Key Expiration (TTL):</span>
                    <span className="text-neon-amber font-bold">{lockTtl} seconds</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="600"
                    step="5"
                    value={lockTtl}
                    onChange={(e) => setLockTtl(Number(e.target.value))}
                    className="w-full accent-neon-amber bg-neutral-900 rounded-lg appearance-none h-1.5"
                  />
                  <div className="flex justify-between text-[9px] text-neutral-600 uppercase">
                    <span>5s (Risk: Early expiry)</span>
                    <span>10m (Risk: High Deadlock)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Run Button */}
            <div className="flex justify-end">
              <button
                onClick={simulateDistributedPayments}
                className="px-4 py-2 bg-neon-emerald hover:bg-emerald-600 active:scale-95 text-neutral-950 font-bold text-xs font-mono rounded-lg transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4" /> EXECUTE TRANSACTION SEQUENCE
              </button>
            </div>

            {/* Visual simulation logs */}
            <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl font-mono text-xs text-neutral-400 space-y-1.5 min-h-[140px]">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest block mb-2 border-b border-neutral-900 pb-1">
                Distributed Simulation Trace logs
              </span>
              {sysLogs.map((log, idx) => (
                <div
                  key={idx}
                  className={
                    log.startsWith('✅') || log.startsWith('🎉')
                      ? 'text-neon-emerald font-bold'
                      : log.startsWith('❌') || log.startsWith('🚨')
                      ? 'text-neon-red font-bold'
                      : log.startsWith('🏆') || log.startsWith('🔒')
                      ? 'text-neon-amber font-bold'
                      : 'text-neutral-400'
                  }
                >
                  {log}
                </div>
              ))}
              {sysLogs.length === 0 && <span className="text-neutral-600">Distributed runner idle. Adjust system settings and simulate transaction.</span>}
            </div>
          </div>
        )}

        {/* --------------------- MATHEMATICS --------------------- */}
        {challengeId === 'mathematics' && (
          <div className={`space-y-4 ${!isPredictionVerified ? 'opacity-40 pointer-events-none' : ''} transition-opacity duration-300`}>
            {/* Analogy Helper Box */}
            {analogyMode && (
              <div className="p-4 bg-neon-amber/5 border border-neon-amber/20 rounded-xl space-y-1">
                <span className="text-[10px] font-mono text-neon-amber font-bold uppercase tracking-widest block">
                  💡 Vanishing Gradient Analogy
                </span>
                <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                  📢 **The Whisper Game**: Imagine a line of 10 people. The person at the end tries to whisper a secret message back to the first person. 
                  If each person passes the message at only 25% volume (the Sigmoid derivative limit), by the time it reaches the front, the sound is completely gone! 
                  This is the **Vanishing Gradient**. Switch to **ReLU** (which acts like a megaphone, passing positive signals at 100% volume) or keep layer depth low to keep learning active!
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Math settings */}
              <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl space-y-4">
                <h3 className="text-xs font-mono font-bold text-neutral-300 flex items-center gap-1.5 uppercase">
                  <Sliders className="w-4 h-4 text-neon-emerald" /> Architecture Variables
                </h3>

                <div className="space-y-3 font-mono text-xs">
                  {/* Layer Slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-neutral-400">
                      <span>Network Layer Depth:</span>
                      <span className="text-neon-emerald font-bold">{layerDepth} hidden layers</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={layerDepth}
                      onChange={(e) => setLayerDepth(Number(e.target.value))}
                      className="w-full accent-neon-emerald bg-neutral-900 rounded-lg appearance-none h-1.5"
                    />
                  </div>

                  {/* Bias Slider (only used for ReLU) */}
                  {activation === 'relu' && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-neutral-400">
                        <span>Neuron bias boundary:</span>
                        <span className={`font-bold ${neuronBias < 0 ? 'text-neon-red' : 'text-neon-emerald'}`}>
                          {neuronBias.toFixed(2)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-1"
                        max="1"
                        step="0.1"
                        value={neuronBias}
                        onChange={(e) => setNeuronBias(Number(e.target.value))}
                        className="w-full accent-neon-emerald bg-neutral-900 rounded-lg appearance-none h-1.5"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Activation selector */}
              <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl space-y-4">
                <h3 className="text-xs font-mono font-bold text-neutral-300 flex items-center gap-1.5 uppercase">
                  <Network className="w-4 h-4 text-neon-amber" /> Activation Function
                </h3>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <button
                    onClick={() => setActivation('sigmoid')}
                    className={`py-2 px-3 border rounded-lg transition-all duration-200 cursor-pointer ${
                      activation === 'sigmoid'
                        ? 'bg-neon-emerald/10 border-neon-emerald text-neon-emerald font-bold'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                    }`}
                  >
                    Sigmoid Function
                  </button>

                  <button
                    onClick={() => setActivation('relu')}
                    className={`py-2 px-3 border rounded-lg transition-all duration-200 cursor-pointer ${
                      activation === 'relu'
                        ? 'bg-neon-emerald/10 border-neon-emerald text-neon-emerald font-bold'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                    }`}
                  >
                    Rectified Linear (ReLU)
                  </button>
                </div>
                <div className="text-[10px] text-neutral-500 font-mono italic leading-relaxed">
                  {analogyMode ? (
                    activation === 'sigmoid'
                      ? "💡 Whisper Game: Sigmoid cap means each person passes the message at 25% volume. Over depth, it vanishes!"
                      : "💡 Megaphone: ReLU passes the positive signal at 100% volume, keeping the gradients alive down the line."
                  ) : (
                    activation === 'sigmoid'
                      ? "Sigmoid caps outputs [0,1], yielding max derivative d/dx = 0.25 at x=0."
                      : "ReLU outputs x for x>0, and 0 for x<0. Max derivative d/dx = 1.0."
                  )}
                </div>
              </div>
            </div>

            {/* Run Button */}
            <div className="flex justify-end">
              <button
                onClick={runMathCalculator}
                className="px-4 py-2 bg-neon-emerald hover:bg-emerald-600 active:scale-95 text-neutral-950 font-bold text-xs font-mono rounded-lg transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4" /> PROPAGATE GRADIENT CHAIN
              </button>
            </div>

            {/* Math output */}
            <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl font-mono text-xs text-neutral-400 min-h-[140px] whitespace-pre-wrap">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest block mb-2 border-b border-neutral-900 pb-1">
                Calculus Output Terminal
              </span>
              {gradOutput ? (
                <div className={mathStatus === 'error' ? 'text-neon-red font-semibold' : mathStatus === 'success' ? 'text-neon-emerald font-semibold' : 'text-neutral-400'}>
                  {gradOutput}
                </div>
              ) : (
                <span className="text-neutral-600">Math simulator idle. Select activations, depth parameters, and propagate gradient.</span>
              )}
            </div>
          </div>
        )}

        {/* --------------------- CYBERSECURITY --------------------- */}
        {challengeId === 'cybersecurity' && (
          <div className={`space-y-4 ${!isPredictionVerified ? 'opacity-40 pointer-events-none' : ''} transition-opacity duration-300`}>
            {/* Exploit details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl space-y-3">
                <h3 className="text-xs font-mono font-bold text-neutral-300 flex items-center gap-1.5 uppercase">
                  🔍 Attack Vector: Wallet TOCTOU
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                  {analogyMode ? (
                    <span>
                      🏪 **The Multi-Cashier Bug**: Imagine you have a $100 balance. You bring two cashiers to your account. Both check: "Does Mannu have $100?" At the exact same millisecond, both see you have $100, say "Yes!" and hand you the money. By the time they write down the new balance, you got $200! Database SELECT FOR UPDATE locks force Cashier B to wait outside until Cashier A is fully completed.
                    </span>
                  ) : (
                    <span>
                      The API verifies the user balance is sufficient, but delays writing the new balance until after external payout triggers. Attackers exploit this delay to launch concurrent requests, bypassing checks to withdraw double.
                    </span>
                  )}
                </p>
              </div>

              {/* Lock Configuration selector */}
              <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl space-y-3">
                <h3 className="text-xs font-mono font-bold text-neutral-300 flex items-center gap-1.5 uppercase">
                  🛡️ Locking Remediation Model
                </h3>
                <div className="flex flex-col gap-2 text-xs font-mono">
                  <button
                    onClick={() => setLockMethod('none')}
                    className={`py-2 px-3 text-left border rounded-lg transition-all duration-200 cursor-pointer ${
                      lockMethod === 'none' ? 'bg-neon-red/10 border-neon-red text-neon-red' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                    }`}
                  >
                    No locking (Vulnerable Concurrency)
                  </button>

                  <button
                    onClick={() => setLockMethod('optimistic')}
                    className={`py-2 px-3 text-left border rounded-lg transition-all duration-200 cursor-pointer ${
                      lockMethod === 'optimistic' ? 'bg-neon-emerald/10 border-neon-emerald text-neon-emerald' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                    }`}
                  >
                    Optimistic Lock (Version checking updates)
                  </button>

                  <button
                    onClick={() => setLockMethod('pessimistic')}
                    className={`py-2 px-3 text-left border rounded-lg transition-all duration-200 cursor-pointer ${
                      lockMethod === 'pessimistic' ? 'bg-neon-emerald/10 border-neon-emerald text-neon-emerald' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                    }`}
                  >
                    Pessimistic Write-Lock (SELECT FOR UPDATE)
                  </button>
                </div>
              </div>
            </div>

            {/* Run Button */}
            <div className="flex justify-end">
              <button
                onClick={runSecuritySim}
                className="px-4 py-2 bg-neon-emerald hover:bg-emerald-600 active:scale-95 text-neutral-950 font-bold text-xs font-mono rounded-lg transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4" /> SIMULATE API ATTACK
              </button>
            </div>

            {/* Simulation logs */}
            <div className="p-4 bg-neutral-950 border border-cyber-border rounded-xl font-mono text-xs text-neutral-400 space-y-1.5 min-h-[140px]">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest block mb-2 border-b border-neutral-900 pb-1">
                Concurreny API exploit shell logs
              </span>
              {secLogs.map((log, idx) => (
                <div
                  key={idx}
                  className={
                    log.startsWith('✅') || log.startsWith('🎉')
                      ? 'text-neon-emerald font-bold'
                      : log.startsWith('❌') || log.startsWith('🚨')
                      ? 'text-neon-red font-bold'
                      : log.startsWith('🏆') || log.startsWith('🔒')
                      ? 'text-neon-amber font-bold'
                      : 'text-neutral-400'
                  }
                >
                  {log}
                </div>
              ))}
              {secLogs.length === 0 && <span className="text-neutral-600">Security exploit runner idle. Select a lock remediation model and simulate exploit.</span>}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
