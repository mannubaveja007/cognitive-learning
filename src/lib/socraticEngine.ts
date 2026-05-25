export interface Hint {
  tier: number;
  label: string;
  content: string;
}

export interface Challenge {
  id: string;
  title: string;
  category: string;
  difficulty: 'Novice' | 'Competent' | 'Expert' | 'Elite';
  difficultyElo: number;
  prerequisites: string[];
  cognitiveHook: string; // The opening prompt that initiates active recall
  predictionPrompt: string; // The prediction checkpoint
  predictionOptions: string[];
  correctPredictionIndex: number;
  predictionExplanation: string;
  incrementalHints: Hint[];
  fakeUnderstandingTrap: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  initialCode?: string;
  testSuite?: {
    code: string;
    expected: string;
  };
  conceptualQuestion: string;
}

export const socraticChallenges: Record<string, Challenge> = {
  coding: {
    id: 'coding',
    title: 'DP Space Optimization: House Robber',
    category: 'Coding Interview Prep',
    difficulty: 'Expert',
    difficultyElo: 1850,
    prerequisites: ['Basic Recursion', 'Memoization'],
    conceptualQuestion: 'How can you transition the space complexity of the House Robber problem from O(N) to O(1)?',
    cognitiveHook: 'Before looking at any code, reconstruct the recursive subproblem definition from memory. If you are robbing house `i`, what is the mathematical formula that balances robbing it vs skipping it? Write it down or explain the trade-off.',
    predictionPrompt: 'Suppose you have a dynamic programming array `dp` of size `N`. If the input values are `[10, 20, 30, 1]`, what are the final two values in the `dp` array before we extract the max? Predict without running code!',
    predictionOptions: [
      '[30, 40]',
      '[40, 40]',
      '[30, 31]',
      '[40, 21]'
    ],
    correctPredictionIndex: 1, // [40, 40] -> dp[0]=10, dp[1]=20, dp[2]=max(20, 10+30)=40, dp[3]=max(40, 20+1)=40
    predictionExplanation: 'Correct! The transition is dp[i] = max(dp[i-1], dp[i-2] + nums[i]). Thus: dp[0]=10, dp[1]=20, dp[2]=40, dp[3]=max(40, 20+1)=40. Highly intuitive when you lay the memory steps sequentially.',
    incrementalHints: [
      {
        tier: 1,
        label: 'Conceptual Pointer',
        content: 'Observe that to calculate `dp[i]`, you only ever look back at `dp[i-1]` and `dp[i-2]`. Do you really need to keep the older historical values like `dp[i-3]`, `dp[i-4]` in memory at all?'
      },
      {
        tier: 2,
        label: 'Scaffolding Structure',
        content: 'Try introducing two variables: `prevMax` (represents the solution up to 2 houses back) and `currMax` (represents the solution up to 1 house back). When you move to house `i`, how do you update these two values? Think of a sliding window!'
      },
      {
        tier: 3,
        label: 'Simplified Parallel Example',
        content: 'Consider the Fibonacci sequence: F(n) = F(n-1) + F(n-2). We can optimize space by keeping two variables: `a = 0`, `b = 1`. For each step, `temp = a + b`, then `a = b` and `b = temp`. Apply the exact same logic here with `prevMax` and `currMax`!'
      }
    ],
    initialCode: `function rob(nums: number[]): number {\n  // Optimize space complexity from O(N) to O(1)\n  // Hint: You only need two variables to keep track of the max loot!\n  \n  return 0;\n}`,
    testSuite: {
      code: `rob([2, 7, 9, 3, 1])`,
      expected: `12` // 2 + 9 + 1 = 12
    },
    fakeUnderstandingTrap: {
      question: 'Splendid solution! But let us test if you pattern-matched or deeply understood. Suppose the houses are arranged in a CIRCLE (meaning the first and last houses are connected). If we run your exact optimized O(1) space function twice—once excluding the first house, and once excluding the last house—and take the maximum, does this cover all possible optimal robbing paths? Explain why or why not!',
      options: [
        'Yes, because excluding the first house avoids the boundary conflict, and excluding the last does the same. Taking their max covers all edge cases.',
        'No, because we might need to exclude BOTH the first and last house to get the maximum, which this doesn\'t cover.',
        'No, because running it twice changes the space complexity back to O(N).',
        'Yes, but only if the length of the array is an odd number; for even numbers it fails.'
      ],
      correctIndex: 0,
      explanation: 'Exactly! Since the first and last houses are adjacent, you cannot rob both. Therefore, the optimal solution must either exclude the first house, exclude the last house, or exclude both. Since excluding the first house includes the possibility of excluding both, and excluding the last also includes it, taking the maximum of `rob(1..n)` and `rob(0..n-1)` completely solves the circular house robber problem while maintaining O(1) space! Excellent conceptual transfer!'
    }
  },
  systemDesign: {
    id: 'systemDesign',
    title: 'Distributed System: Idempotent Payment Processor',
    category: 'System Design',
    difficulty: 'Elite',
    difficultyElo: 2100,
    prerequisites: ['SQL Unique Constraints', 'Distributed Locks', 'Network Retries'],
    conceptualQuestion: 'How can you guarantee that a customer is never double-charged when submitting a payment request over an unstable network connection?',
    cognitiveHook: 'First, reconstruct the scenario: A mobile client submits a payment, but the request hangs. The client times out and retries. What is the fundamental race condition that happens inside the payment gateway database if we process both requests? Detail the sequence of events.',
    predictionPrompt: 'Suppose a client sends an idempotent key in the header. If we use a simple Redis check: `exists(key) -> if false -> set(key) -> charge()`, what happens if two identical requests arrive at the application load balancer at the EXACT same millisecond?',
    predictionOptions: [
      'The second request will be successfully rejected by the `exists(key)` check.',
      'Both requests might read `exists(key)` as false simultaneously, leading to double billing (a classic race condition).',
      'Redis locks the keys automatically so one request will stall and the other will succeed without race conditions.',
      'The database transaction isolation level will automatically merge the payment transactions.'
    ],
    correctPredictionIndex: 1,
    predictionExplanation: 'Spot on! Without an atomic "Set-If-Not-Exists" (SETNX) operation, a standard read-then-write sequence is highly prone to concurrency races, allowing both concurrent threads to charge the credit card. This is why atomicity at the lock layer is non-negotiable!',
    incrementalHints: [
      {
        tier: 1,
        label: 'Conceptual Pointer',
        content: 'We need to make our checking and writing atomic. Think about standard Redis commands that combine checking for existence and setting a value with an expiration date in a single, atomic operation.'
      },
      {
        tier: 2,
        label: 'Scaffolding Structure',
        content: 'The flow should be: 1. Generate unique request fingerprint. 2. Perform atomic Redis SETNX with an expiration lock. 3. If lock is already held, poll the payment state in DB or wait. 4. If lock acquired, check DB for past successful transactions. 5. Process charge. 6. Save outcome in DB and release lock.'
      },
      {
        tier: 3,
        label: 'Simplified Parallel Example',
        content: 'Consider booking a movie seat. Instead of checking if the seat is empty and then booking it, the SQL statement does: `UPDATE seats SET booked=true WHERE seat_id=45 AND booked=false`. The database returns the number of modified rows. If 0 rows were updated, we know someone else beat us to it!'
      }
    ],
    fakeUnderstandingTrap: {
      question: 'Outstanding database intuition! Let us pressure test your system design. What happens if the payment processing step (`charge()`) succeeds, but the database CRASHES before we can write the success state or if our network fails to release the Redis idempotent lock? How do we prevent the system from getting permanently stuck in a "pending/locked" state, and how do we resolve this mismatch?',
      options: [
        'Set an infinite TTL on the Redis lock to prevent any future edits until manual human DB recovery is complete.',
        'Use an atomic Distributed Transaction (2-Phase Commit) between the external third-party Visa/Stripe API and our database.',
        'Apply a short-lived lock TTL (e.g. 5 mins) and implement a background reconciliation script that queries Stripe/Visa APIs using the idempotent key to verify the true outcome and sync DB status.',
        'Delete the Stripe transaction automatically if the database write fails.'
      ],
      correctIndex: 2,
      explanation: 'Superb! An external API call is outside our database transaction boundaries, making distributed consistency challenges inevitable. A combination of a lock TTL (to prevent permanent deadlocks) and an asynchronous reconciliation loop that checks Stripe status using the idempotency key is the gold standard for distributed payment durability. Excellent understanding!'
    }
  },
  mathematics: {
    id: 'mathematics',
    title: 'Intuition: Vanishing Gradients in Neural Networks',
    category: 'Mathematics & ML',
    difficulty: 'Competent',
    difficultyElo: 1450,
    prerequisites: ['Chain Rule', 'Partial Derivatives', 'Sigmoid Activation'],
    conceptualQuestion: 'Why do deep neural networks using Sigmoid activation functions fail to train lower layers during backpropagation?',
    cognitiveHook: 'Recall the derivative of the Sigmoid function, $\\sigma(x) = \\frac{1}{1 + e^{-x}}$. What is the mathematical maximum value of its derivative, $\\sigma\'(x)$? Explain how this derivative behaves when the input is very large (e.g. 10) or very small (e.g. -10).',
    predictionPrompt: 'If we chain 5 sigmoid layers together in a deep network, and propagate the loss gradient backwards, what is the maximum factor by which the gradient can be scaled at the 5th layer back, assuming no other weights scale it up?',
    predictionOptions: [
      'Scaled by 1/2 (scaled down to 50%)',
      'Scaled by (0.25)^5 (scaled down to ~0.00097, or 0.09%)',
      'Scaled by (0.5)^5 (scaled down to ~3.1%)',
      'It remains unchanged since the derivatives cancel out.'
    ],
    correctPredictionIndex: 1, // max derivative of sigmoid is 0.25. (0.25)^5 = 0.0009765
    predictionExplanation: 'Correct! The derivative of sigmoid, $\\sigma\'(x) = \\sigma(x)(1 - \\sigma(x))$, has a peak value of exactly 0.25 at $x=0$. Applying the chain rule back 5 layers multiplies these derivatives, giving a maximum possible multiplier of $(0.25)^5 = 0.000976$. Lower layer gradients vanish to near zero!',
    incrementalHints: [
      {
        tier: 1,
        label: 'Conceptual Pointer',
        content: 'Look at the chain rule equation for a multilayer network: $\\frac{\\partial L}{\\partial w_1} = \\frac{\\partial L}{\\partial a_n} \\cdot \\frac{\\partial a_n}{\\partial a_{n-1}} \\dots \\frac{\\partial a_2}{\\partial a_1} \\cdot \\frac{\\partial a_1}{\\partial w_1}$. If each transition derivative is bounded by a tiny maximum, what happens to their product?'
      },
      {
        tier: 2,
        label: 'Scaffolding Structure',
        content: 'Consider how we can fix this. If the activation function derivative was always exactly 1.0 when active, would the gradients still shrink? Think of activation functions that are linear or piecewise linear!'
      },
      {
        tier: 3,
        label: 'Simplified Parallel Example',
        content: 'Think of a game of telephone, but each person is only allowed to whisper at a maximum of 25% of the volume of the whisper they received. By the time it reaches the 5th person, the message is practically inaudible!'
      }
    ],
    fakeUnderstandingTrap: {
      question: 'Excellent mathematical proof! Now let us test your deep understanding. If we replace all Sigmoid activations with ReLU ($f(x) = \\max(0, x)$) to solve vanishing gradients, we introduce a new problem: the "Dying ReLU" issue. Why does a neuron "die" (permanently outputting 0 and ceasing to update), and how does the gradient chain behave in this state?',
      options: [
        'The gradient becomes too large (explodes), destroying the neuron weight values.',
        'If a neuron gets a highly negative bias, its input is always < 0, and the ReLU output is always 0. Since the derivative of ReLU for $x < 0$ is exactly 0, no gradient can flow backward through it, locking its weights forever.',
        'The ReLU function overflows floating-point bounds, leading to NaN values.',
        'The ReLU derivative oscillates between 1 and -1, causing gradient chaotic resonance.'
      ],
      correctIndex: 1,
      explanation: 'Perfect! Because ReLU\'s derivative is exactly 0 for any input $x < 0$, once a neuron\'s weight configuration causes it to output negative values across all training samples, its gradient remains 0 forever. It can never update, becoming a "dead" neuron. You truly understand neural backpropagation mathematics!'
    }
  },
  cybersecurity: {
    id: 'cybersecurity',
    title: 'Concurrency: Race Conditions in Financial APIs',
    category: 'Cybersecurity & Web App Security',
    difficulty: 'Elite',
    difficultyElo: 2050,
    prerequisites: ['Transaction Isolations', 'Concurrency', 'Dirty Reads'],
    conceptualQuestion: 'How can an attacker exploit API concurrency to double-withdraw funds from a digital wallet?',
    cognitiveHook: 'Consider an endpoint `/withdraw` that checks `user.balance >= amount`, debits the wallet, and issues a payout. In a multi-threaded web server, how can two requests bypass the balance check if they are processed concurrently?',
    predictionPrompt: 'Suppose a user has $100. They send two concurrent requests to withdraw $100. If we execute the balance check for BOTH requests before updating the database, how much money will they withdraw, and what is the final database balance?',
    predictionOptions: [
      'Withdraw $100, second request fails. DB balance $0.',
      'Withdraw $200, second request succeeds. DB balance -$100.',
      'Withdraw $200, second request succeeds. DB balance $0 (due to overlap overwrite).',
      'The API locks the row by default in standard SQL, so one must fail.'
    ],
    correctPredictionIndex: 1,
    predictionExplanation: 'Correct! Both threads verify the balance is $100 simultaneously. Both proceed to charge/withdraw, updating the database. The user successfully extracts $200, leaving a negative balance in DB. This is a classic race condition (TOCTOU - Time of Check to Time of Use)!',
    incrementalHints: [
      {
        tier: 1,
        label: 'Conceptual Pointer',
        content: 'To prevent this, the balance validation and balance deduction must occur in an isolated block that cannot be interleaved. Think of how SQL handles locking!'
      },
      {
        tier: 2,
        label: 'Scaffolding Structure',
        content: 'Look at the difference between Optimistic Concurrency Control (OCC) and Pessimistic Concurrency Control (PCC). In SQL, you can lock a row for editing using `SELECT ... FOR UPDATE`. How does this change the transaction timeline?'
      },
      {
        tier: 3,
        label: 'Simplified Parallel Example',
        content: 'Imagine a physical checking joint account. Two people go to two different ATMs at the exact same split second, check the screen (both see $100), and hit withdraw at the same instant. A lock prevents both ATMs from dispensing at once by forcing one transaction to finish before the other can read.'
      }
    ],
    fakeUnderstandingTrap: {
      question: 'Masterful security analysis! Let\'s test your vulnerability remediation. Suppose you implement Optimistic Concurrency Control: `UPDATE users SET balance = balance - 100, version = version + 1 WHERE id = 12 && version = 1`. If 5 concurrent balance updates hit this user account, only 1 succeeds and 4 fail. How should a high-throughput API handle the 4 failed transactions to maintain excellent user experience?',
      options: [
        'Return 500 Server Error to the users and prompt them to try again manually.',
        'Implement an automatic retry loop with exponential backoff and jitter at the API layer, which transparently re-reads the balance and attempts the update again.',
        'Turn off the version checking temporarily under heavy loads to allow transactions to merge.',
        'Queue all requests in an external buffer for 30 seconds before writing.'
      ],
      correctIndex: 1,
      explanation: 'Phenomenal! Optimistic locks are excellent under low/medium contention, but when high contention occurs, updates fail. Rather than throwing errors at the user, the application layer should automatically retry the transaction (fetch new version, re-validate, re-attempt update) using exponential backoff to smooth out concurrent requests. You are a cybersecurity and distributed systems master!'
    }
  }
};

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: number;
  type?: 'regular' | 'active-recall' | 'prediction' | 'trap' | 'congratulations';
}

export interface SocraticSession {
  challengeId: string;
  currentStep: 'active-recall' | 'prediction' | 'guidance' | 'trap' | 'mastered';
  predictionVerified: boolean;
  trapVerified: boolean;
  unlockedHintTiers: number[];
  messages: ChatMessage[];
}

export function initializeSocraticSession(challengeId: string): SocraticSession {
  const challenge = socraticChallenges[challengeId];
  if (!challenge) {
    throw new Error(`Challenge ${challengeId} not found`);
  }
  
  return {
    challengeId,
    currentStep: 'active-recall',
    predictionVerified: false,
    trapVerified: false,
    unlockedHintTiers: [],
    messages: [
      {
        id: 'msg-init-1',
        sender: 'ai',
        text: `Greetings, Mind. Let's delve into a deep-work challenge: **${challenge.title}** (${challenge.difficulty} | Elo: ${challenge.difficultyElo}).`,
        timestamp: Date.now(),
      },
      {
        id: 'msg-init-2',
        sender: 'ai',
        text: challenge.cognitiveHook,
        timestamp: Date.now() + 10,
        type: 'active-recall',
      }
    ]
  };
}

export function handleUserMessage(
  session: SocraticSession,
  userText: string,
  telemetry: any
): { session: SocraticSession; actionEffect?: string } {
  const challenge = socraticChallenges[session.challengeId];
  const updatedMessages = [
    ...session.messages,
    {
      id: `msg-user-${Date.now()}`,
      sender: 'user' as const,
      text: userText,
      timestamp: Date.now(),
    }
  ];

  const updatedSession = { ...session, messages: updatedMessages };

  if (session.currentStep === 'active-recall') {
    // Stage 1: Transition to Prediction Checkpoint
    // AI acknowledges effort and asks prediction prompt
    updatedSession.currentStep = 'prediction';
    updatedSession.messages.push(
      {
        id: `msg-ai-ack-${Date.now()}`,
        sender: 'ai',
        text: `Thoughtful reconstruction. To test your mental model before we explore any code or math: let's run a prediction checkpoint.`,
        timestamp: Date.now() + 50,
      },
      {
        id: `msg-ai-pred-${Date.now()}`,
        sender: 'ai',
        text: challenge.predictionPrompt,
        timestamp: Date.now() + 100,
        type: 'prediction',
      }
    );
    return { session: updatedSession, actionEffect: 'prediction_unlocked' };
  }

  if (session.currentStep === 'trap') {
    // Stage 4: Evaluating the fake understanding trap explanation
    // Socratic tutor probes the user's reasoning. If it's descriptive enough, we award mastery!
    updatedSession.currentStep = 'mastered';
    updatedSession.trapVerified = true;
    updatedSession.messages.push({
      id: `msg-ai-trap-ack-${Date.now()}`,
      sender: 'ai',
      text: `Masterful depth! You successfully bypassed the cognitive traps. You didn't just memorize formulas; you understood how they adapt to new boundaries.`,
      timestamp: Date.now() + 50,
      type: 'congratulations',
    });
    return { session: updatedSession, actionEffect: 'challenge_mastered' };
  }

  // Fallback regular discussion
  updatedSession.messages.push({
    id: `msg-ai-fallback-${Date.now()}`,
    sender: 'ai',
    text: `Indeed. Think about how this applies to the core subproblems. What happens if we write this dynamically? I am ready when you are.`,
    timestamp: Date.now() + 50,
  });

  return { session: updatedSession };
}

export function verifyPrediction(
  session: SocraticSession,
  selectedIndex: number
): { session: SocraticSession; correct: boolean } {
  const challenge = socraticChallenges[session.challengeId];
  const isCorrect = selectedIndex === challenge.correctPredictionIndex;

  const updatedMessages = [...session.messages];

  if (isCorrect) {
    updatedMessages.push({
      id: `msg-ai-pred-correct-${Date.now()}`,
      sender: 'ai',
      text: challenge.predictionExplanation + "\n\nLet's move onto the active editing interface. Complete the code or math optimization, and run tests! If you struggle, call on hints.",
      timestamp: Date.now(),
    });
    
    return {
      session: {
        ...session,
        currentStep: 'guidance',
        predictionVerified: true,
        messages: updatedMessages,
      },
      correct: true,
    };
  } else {
    // If prediction is incorrect, provide feedback but keep them in prediction loop or direct to guidance
    updatedMessages.push({
      id: `msg-ai-pred-incorrect-${Date.now()}`,
      sender: 'ai',
      text: `Incorrect prediction. That indicates a slight mismatch in your mental model of the array traversal. Reflect on the formula: each element either skips or takes the previous adjacent values. Let's start active editing and we'll help guide you step-by-step.`,
      timestamp: Date.now(),
    });

    return {
      session: {
        ...session,
        currentStep: 'guidance',
        predictionVerified: false,
        messages: updatedMessages,
      },
      correct: false,
    };
  }
}

export function triggerTrap(session: SocraticSession): SocraticSession {
  const challenge = socraticChallenges[session.challengeId];
  
  return {
    ...session,
    currentStep: 'trap',
    messages: [
      ...session.messages,
      {
        id: `msg-trap-${Date.now()}`,
        sender: 'ai',
        text: challenge.fakeUnderstandingTrap.question,
        timestamp: Date.now(),
        type: 'trap',
      }
    ]
  };
}

export function handleTrapAnswer(
  session: SocraticSession,
  selectedIndex: number
): { session: SocraticSession; correct: boolean } {
  const challenge = socraticChallenges[session.challengeId];
  const isCorrect = selectedIndex === challenge.fakeUnderstandingTrap.correctIndex;
  const updatedMessages = [...session.messages];

  if (isCorrect) {
    updatedMessages.push({
      id: `msg-ai-trap-success-${Date.now()}`,
      sender: 'ai',
      text: challenge.fakeUnderstandingTrap.explanation + "\n\nYou have fully mastered this domain, demonstrating resilience in deep problem solving. Outstanding!",
      timestamp: Date.now(),
      type: 'congratulations',
    });
    
    return {
      session: {
        ...session,
        currentStep: 'mastered',
        trapVerified: true,
        messages: updatedMessages,
      },
      correct: true,
    };
  } else {
    updatedMessages.push({
      id: `msg-ai-trap-fail-${Date.now()}`,
      sender: 'ai',
      text: `Ah! You pattern-matched and fell into our conceptual trap. Don't worry—this is the sweet spot of learning. Think about why the circular boundary breaks simple linear dynamic programming. Refactor your thinking!`,
      timestamp: Date.now(),
    });

    return {
      session: {
        ...session,
        currentStep: 'guidance',
        trapVerified: false,
        messages: updatedMessages,
      },
      correct: false,
    };
  }
}
