import { useState, useEffect, useRef } from 'react';

export interface CognitiveTelemetry {
  hesitationMs: number;
  retriesCount: number;
  backspaceCount: number;
  keystrokeCount: number;
  avgConfidence: number;
  frustrationScore: number; // 0 to 100
  predictionCount: number;
  predictionCorrectCount: number;
  lastActiveTime: number;
}

export function useCognitiveSignals() {
  const [telemetry, setTelemetry] = useState<CognitiveTelemetry>({
    hesitationMs: 0,
    retriesCount: 0,
    backspaceCount: 0,
    keystrokeCount: 0,
    avgConfidence: 3, // Initial neutral confidence (1-5)
    frustrationScore: 0,
    predictionCount: 0,
    predictionCorrectCount: 0,
    lastActiveTime: typeof Date !== 'undefined' ? Date.now() : 0,
  });

  const lastKeyTimeRef = useRef<number>(Date.now());
  const hesitationTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Monitor typing pauses to track genuine "hesitation/deep-thinking"
  const trackKeyPress = (key: string) => {
    const now = Date.now();
    const gap = now - lastKeyTimeRef.current;
    
    setTelemetry(prev => {
      let extraHesitation = 0;
      // If gap between keystrokes is more than 1.5 seconds, consider it a cognitive reflection pause
      if (gap > 1500 && gap < 12000) {
        extraHesitation = gap;
      }
      
      const newKeystrokeCount = prev.keystrokeCount + 1;
      const isBackspace = key === 'Backspace' || key === 'Delete';
      const newBackspaceCount = prev.backspaceCount + (isBackspace ? 1 : 0);

      // Frustration indicator: High backspace ratio combined with rapid keystrokes or repeated retries
      const backspaceRatio = newBackspaceCount / Math.max(1, newKeystrokeCount);
      const isFrustratedSpeed = gap < 120 && isBackspace; // fast frantic backspacing
      
      let frustrationDelta = 0;
      if (isBackspace) {
        frustrationDelta = isFrustratedSpeed ? 4 : 1;
      } else if (gap > 5000) {
        // Pausing after typing can mean deep thinking, reducing frustration score slightly
        frustrationDelta = -2;
      }

      const nextFrustration = Math.min(100, Math.max(0, prev.frustrationScore + frustrationDelta));

      return {
        ...prev,
        keystrokeCount: newKeystrokeCount,
        backspaceCount: newBackspaceCount,
        hesitationMs: prev.hesitationMs + extraHesitation,
        frustrationScore: nextFrustration,
        lastActiveTime: now,
      };
    });

    lastKeyTimeRef.current = now;
  };

  const incrementRetries = () => {
    setTelemetry(prev => {
      // Retrying a problem increases productive struggle markers and increases frustration slightly
      const nextFrustration = Math.min(100, Math.max(0, prev.frustrationScore + 8));
      return {
        ...prev,
        retriesCount: prev.retriesCount + 1,
        frustrationScore: nextFrustration,
      };
    });
  };

  const recordConfidence = (rating: number) => {
    setTelemetry(prev => ({
      ...prev,
      avgConfidence: rating,
    }));
  };

  const recordPrediction = (correct: boolean) => {
    setTelemetry(prev => ({
      ...prev,
      predictionCount: prev.predictionCount + 1,
      predictionCorrectCount: prev.predictionCorrectCount + (correct ? 1 : 0),
    }));
  };

  const resetTelemetry = () => {
    setTelemetry({
      hesitationMs: 0,
      retriesCount: 0,
      backspaceCount: 0,
      keystrokeCount: 0,
      avgConfidence: 3,
      frustrationScore: 0,
      predictionCount: 0,
      predictionCorrectCount: 0,
      lastActiveTime: Date.now(),
    });
  };

  // Derive "Learning Signal Score" (0-100)
  // Higher score = optimal productive struggle.
  // Spoon-feeding/instant answers = 0. Passive skimming = low. Solid thinking & debugging = high.
  const calculateLearningScore = (): number => {
    const { keystrokeCount, backspaceCount, hesitationMs, retriesCount, predictionCount, predictionCorrectCount } = telemetry;
    
    // Effort factor: combination of active editing and time spent pausing (active thinking)
    const activeTimeSeconds = Math.max(2, hesitationMs / 1000);
    const effortScore = Math.min(30, (keystrokeCount * 0.05) + (activeTimeSeconds * 0.2));
    
    // Correction/Debugging factor: user actively refactoring and fixing code
    const correctionScore = Math.min(25, (backspaceCount * 0.5) + (retriesCount * 5));

    // Retrieval practice & Prediction factor: user submitting hypotheses
    const predictionScore = Math.min(25, (predictionCount * 8) + (predictionCorrectCount * 5));

    // Cognitive Pace factor: speed vs correctness balance
    // Rapid answers with zero hesitations score lower, indicating pattern copying.
    // Optimal learning zone has mid-range pace with healthy hesitation pauses.
    const averageKeystrokeInterval = keystrokeCount > 0 ? (activeTimeSeconds * 1000) / keystrokeCount : 0;
    let paceScore = 20; // Start with full credit
    if (averageKeystrokeInterval < 150 && keystrokeCount > 10) {
      // Too fast - copying or brainless pasting
      paceScore = 5;
    } else if (averageKeystrokeInterval > 1500) {
      // Extremely slow, long gaps
      paceScore = 15;
    }

    const totalScore = Math.round(effortScore + correctionScore + predictionScore + paceScore);
    return Math.min(100, Math.max(5, totalScore));
  };

  const learningSignalScore = calculateLearningScore();

  return {
    telemetry,
    learningSignalScore,
    trackKeyPress,
    incrementRetries,
    recordConfidence,
    recordPrediction,
    resetTelemetry,
  };
}
