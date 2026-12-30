import type { AchievementBadge, AvatarKey, CodingQuest, QuizDeck } from '../types/arcade';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_arcade_ai_banner_1798569814354.jpg';
export const AVATAR_BOT_IMAGE = '/src/assets/images/avatar_coder_bot_1798569814800.jpg';
export const TROPHY_BADGE_IMAGE = '/src/assets/images/trophy_arcade_badge_1798569815046.jpg';

export const AVATAR_OPTIONS: {
  key: AvatarKey;
  label: string;
  bg: string;
  border: string;
  body: string;
  visor: string;
}[] = [
  { key: 'bot_cyan', label: 'Byte Bot', bg: '#162844', border: '#4CC9F0', body: '#4CC9F0', visor: '#FFD166' },
  { key: 'bot_gold', label: 'Goldie', bg: '#2B2412', border: '#FFD166', body: '#FFD166', visor: '#0B0D17' },
  { key: 'bot_mint', label: 'Minty', bg: '#122E27', border: '#38E8A5', body: '#38E8A5', visor: '#0B0D17' },
  { key: 'bot_coral', label: 'Arcade', bg: '#2E1622', border: '#FF5D73', body: '#FF5D73', visor: '#FFD166' },
  { key: 'bot_violet', label: 'Nova', bg: '#23193B', border: '#A78BFA', body: '#A78BFA', visor: '#38E8A5' },
];

export const CODING_QUESTS: CodingQuest[] = [
  {
    id: 'quest-pattern-sorter',
    order: 1,
    title: 'Shape Sorter Bot',
    topic: 'Classification',
    difficulty: 'Starter',
    xpReward: 120,
    duration: '5 min',
    image: '/src/assets/images/quest_pattern_bot_1798569814038.jpg',
    accent: 'sky',
    kind: 'sorter',
    summary: 'Teach a helper robot how to sort apples and bananas using a simple size rule.',
    goal: 'Tune the split rule so the robot scores at least 90% accuracy sorting big apples from small bananas.',
    hint: 'Apples in this crate have width 6 or larger. Try setting the threshold between 5 and 7.',
    codeTemplate: [
      'def sort_fruit(width, weight):',
      '    if width >= {threshold} and weight >= {minWeight}:',
      '        return "apple"',
      '    return "banana"',
    ],
    params: [
      { key: 'threshold', label: 'Width cutoff', type: 'number', min: 2, max: 10, step: 1, defaultValue: 3, unit: 'cm' },
      { key: 'minWeight', label: 'Weight cutoff', type: 'number', min: 40, max: 180, step: 10, defaultValue: 60, unit: 'g' },
    ],
    evaluate: (values) => {
      const t = Number(values.threshold);
      const w = Number(values.minWeight);
      const dataset = [
        { name: 'Red Apple', width: 7, weight: 130, label: 'apple' },
        { name: 'Green Apple', width: 8, weight: 150, label: 'apple' },
        { name: 'Honey Apple', width: 6, weight: 120, label: 'apple' },
        { name: 'Tiny Banana', width: 3, weight: 90, label: 'banana' },
        { name: 'Curved Banana', width: 4, weight: 100, label: 'banana' },
        { name: 'Sweet Banana', width: 4, weight: 110, label: 'banana' },
        { name: 'Crisp Apple', width: 7, weight: 140, label: 'apple' },
        { name: 'Lunch Banana', width: 3, weight: 80, label: 'banana' },
      ];
      let hits = 0;
      const lines = dataset.map((item) => {
        const pred = item.width >= t && item.weight >= w ? 'apple' : 'banana';
        const ok = pred === item.label;
        if (ok) hits++;
        return `${ok ? 'PASS' : 'MISS'}  ${item.name.padEnd(14)} -> predicted ${pred}`;
      });
      const accuracy = Math.round((hits / dataset.length) * 100);
      const passed = accuracy >= 90;
      return {
        passed,
        accuracy,
        outputLines: lines,
        visualScore: accuracy,
        feedback: passed
          ? 'Awesome! Your robot learned a clean boundary rule for apples vs bananas.'
          : 'Some fruit landed in the wrong crate. Adjust the width and weight cutoffs.',
      };
    },
  },
  {
    id: 'quest-neural-maze',
    order: 2,
    title: 'Power Up a Neuron',
    topic: 'Neural Networks',
    difficulty: 'Starter',
    xpReward: 150,
    duration: '6 min',
    image: '/src/assets/images/quest_neural_maze_1798569816135.jpg',
    accent: 'mint',
    kind: 'neuron',
    summary: 'Balance two input weights and a bias so an artificial neuron predicts when to wear a jacket.',
    goal: 'Make the neuron fire (score >= 1.0) on cold rainy days and stay quiet (< 1.0) on warm sunny days.',
    hint: 'Give Cold a positive weight (around 0.8 to 1.2), keep Bias around -0.4 to -0.1, and test!',
    codeTemplate: [
      'def wear_jacket(cold, rain):',
      '    score = (cold * {wCold}) + (rain * {wRain}) + ({bias})',
      '    return score >= 1.0',
    ],
    params: [
      { key: 'wCold', label: 'Cold weight', type: 'number', min: -1, max: 2, step: 0.2, defaultValue: 0.2 },
      { key: 'wRain', label: 'Rain weight', type: 'number', min: -1, max: 2, step: 0.2, defaultValue: 0.2 },
      { key: 'bias', label: 'Neuron bias', type: 'number', min: -1, max: 1, step: 0.1, defaultValue: 0 },
    ],
    evaluate: (values) => {
      const wCold = Number(values.wCold);
      const wRain = Number(values.wRain);
      const bias = Number(values.bias);
      const cases = [
        { name: 'Sunny & Warm', cold: 0, rain: 0, expect: false },
        { name: 'Warm Drizzle', cold: 0, rain: 1, expect: false },
        { name: 'Freezing Clear', cold: 1, rain: 0, expect: true },
        { name: 'Cold Storm', cold: 1, rain: 1, expect: true },
      ];
      let hits = 0;
      const lines = cases.map((c) => {
        const raw = c.cold * wCold + c.rain * wRain + bias;
        const pred = raw >= 1.0;
        const ok = pred === c.expect;
        if (ok) hits++;
        return `${ok ? 'PASS' : 'MISS'}  ${c.name.padEnd(15)} score=${raw.toFixed(1)} -> ${pred ? 'JACKET' : 'NO JACKET'}`;
      });
      const accuracy = Math.round((hits / cases.length) * 100);
      const passed = accuracy === 100;
      return {
        passed,
        accuracy,
        outputLines: lines,
        visualScore: accuracy,
        feedback: passed
          ? 'Neuron calibrated! That is exactly how weights and bias shape decisions.'
          : 'Try increasing Cold weight so freezing weather crosses 1.0 while warm rain stays below 1.0.',
      };
    },
  },
  {
    id: 'quest-vision-scanner',
    order: 3,
    title: 'Pixel Vision Detector',
    topic: 'Computer Vision',
    difficulty: 'Core',
    xpReward: 180,
    duration: '7 min',
    image: '/src/assets/images/quest_vision_scanner_1798569813890.jpg',
    accent: 'gold',
    kind: 'classifier',
    summary: 'Help the scanner spot orange tabby cats from green frogs using brightness and red-channel clues.',
    goal: 'Choose the right color channel check and confidence gate to reach 100% accuracy.',
    hint: 'Cats in our pixel set are bright in the red channel (threshold around 140 to 170).',
    codeTemplate: [
      'def scan_pixels(red, green):',
      '    diff = red - green',
      '    if {mode} and diff >= {minDiff}:',
      '        return "cat"',
      '    return "frog"',
    ],
    params: [
      {
        key: 'mode',
        label: 'Feature filter',
        type: 'select',
        defaultValue: 'green_gt_red',
        options: [
          { value: 'red_gt_120', label: 'red > 120' },
          { value: 'green_gt_red', label: 'green > red' },
          { value: 'red_gt_220', label: 'red > 220' },
        ],
      },
      { key: 'minDiff', label: 'Color gap', type: 'number', min: 10, max: 120, step: 10, defaultValue: 90 },
    ],
    evaluate: (values) => {
      const mode = String(values.mode);
      const minDiff = Number(values.minDiff);
      const samples = [
        { name: 'Tabby Cat', r: 210, g: 130, label: 'cat' },
        { name: 'Ginger Kitten', r: 195, g: 115, label: 'cat' },
        { name: 'Arcade Frog', r: 60, g: 205, label: 'frog' },
        { name: 'Pond Frog', r: 80, g: 185, label: 'frog' },
      ];
      let hits = 0;
      const lines = samples.map((s) => {
        const cond =
          mode === 'red_gt_120' ? s.r > 120 : mode === 'green_gt_red' ? s.g > s.r : s.r > 220;
        const pred = cond && s.r - s.g >= minDiff ? 'cat' : 'frog';
        const ok = pred === s.label;
        if (ok) hits++;
        return `${ok ? 'PASS' : 'MISS'}  ${s.name.padEnd(14)} R=${s.r} G=${s.g} -> ${pred}`;
      });
      const accuracy = Math.round((hits / samples.length) * 100);
      const passed = accuracy === 100;
      return {
        passed,
        accuracy,
        outputLines: lines,
        visualScore: accuracy,
        feedback: passed
          ? 'Vision online! Comparing color channels is a classic computer vision trick.'
          : 'Check which channel is stronger in orange cats than in green frogs.',
      };
    },
  },
  {
    id: 'quest-sentiment-reader',
    order: 4,
    title: 'Mood Reader Code',
    topic: 'Language AI',
    difficulty: 'Core',
    xpReward: 180,
    duration: '6 min',
    accent: 'coral',
    kind: 'sentiment',
    summary: 'Build a simple sentiment analyzer that tells happy game reviews from grumpy ones.',
    goal: 'Pick the word bonus and negative penalty so all 4 student reviews are classified accurately.',
    hint: 'Positive words should add +2 or more, negative words should subtract -2 or more.',
    codeTemplate: [
      'def mood_score(pos_words, neg_words):',
      '    score = (pos_words * {posWeight}) - (neg_words * {negWeight})',
      '    if score > 0: return "positive"',
      '    return "negative"',
    ],
    params: [
      { key: 'posWeight', label: 'Happy word boost', type: 'number', min: 1, max: 5, step: 1, defaultValue: 1 },
      { key: 'negWeight', label: 'Sad word penalty', type: 'number', min: 0, max: 5, step: 1, defaultValue: 0 },
    ],
    evaluate: (values) => {
      const p = Number(values.posWeight);
      const n = Number(values.negWeight);
      const reviews = [
        { text: 'Best game! So fun and cool', pos: 3, neg: 0, expect: 'positive' },
        { text: 'Buggy and slow, not fun', pos: 1, neg: 2, expect: 'negative' },
        { text: 'Hard level but awesome win', pos: 2, neg: 1, expect: 'positive' },
        { text: 'Boring lag ruins the match', pos: 0, neg: 2, expect: 'negative' },
      ];
      let hits = 0;
      const lines = reviews.map((r) => {
        const s = r.pos * p - r.neg * n;
        const pred = s > 0 ? 'positive' : 'negative';
        const ok = pred === r.expect;
        if (ok) hits++;
        return `${ok ? 'PASS' : 'MISS'}  score=${String(s).padStart(2)}  "${r.text}"`;
      });
      const accuracy = Math.round((hits / reviews.length) * 100);
      const passed = accuracy === 100;
      return {
        passed,
        accuracy,
        outputLines: lines,
        visualScore: accuracy,
        feedback: passed
          ? 'Nice work! Real sentiment models weigh positive and negative clues just like this.'
          : 'Make sure negative words pull the score down enough to catch mixed reviews.',
      };
    },
  },
  {
    id: 'quest-decision-path',
    order: 5,
    title: 'Smart Maze Rover',
    topic: 'Decision Trees',
    difficulty: 'Core',
    xpReward: 200,
    duration: '8 min',
    accent: 'amber',
    kind: 'decision',
    summary: 'Program a mini Mars rover AI with safe obstacle and battery decision branches.',
    goal: 'Order your rules so the rover never hits a rock and charges when power is low.',
    hint: 'Check low battery first, then obstacles ahead, before zooming forward!',
    codeTemplate: [
      'def choose_move(battery, obstacle):',
      '    if battery <= {chargeAt}:',
      '        return "charge"',
      '    if obstacle == True:',
      '        return "{avoidMove}"',
      '    return "forward"',
    ],
    params: [
      { key: 'chargeAt', label: 'Charge level', type: 'number', min: 5, max: 60, step: 5, defaultValue: 5 },
      {
        key: 'avoidMove',
        label: 'Obstacle move',
        type: 'select',
        defaultValue: 'forward',
        options: [
          { value: 'forward', label: 'keep going' },
          { value: 'turn_left', label: 'turn_left' },
          { value: 'sleep', label: 'sleep' },
        ],
      },
    ],
    evaluate: (values) => {
      const chargeAt = Number(values.chargeAt);
      const avoidMove = String(values.avoidMove);
      const checks = [
        { name: 'Low battery (15%)', battery: 15, obstacle: false, expect: 'charge' },
        { name: 'Rock ahead (80%)', battery: 80, obstacle: true, expect: 'turn_left' },
        { name: 'Clear path (70%)', battery: 70, obstacle: false, expect: 'forward' },
        { name: 'Low + Rock (20%)', battery: 20, obstacle: true, expect: 'charge' },
      ];
      let hits = 0;
      const lines = checks.map((c) => {
        const pred = c.battery <= chargeAt ? 'charge' : c.obstacle ? avoidMove : 'forward';
        const ok = pred === c.expect;
        if (ok) hits++;
        return `${ok ? 'PASS' : 'MISS'}  ${c.name.padEnd(19)} -> ${pred}`;
      });
      const accuracy = Math.round((hits / checks.length) * 100);
      const passed = accuracy === 100;
      return {
        passed,
        accuracy,
        outputLines: lines,
        visualScore: accuracy,
        feedback: passed
          ? 'Rover safe! Decision trees keep autonomous robots smart and predictable.'
          : 'Try charging at 20% to 35% battery and turning left when a rock blocks the road.',
      };
    },
  },
  {
    id: 'quest-prompt-boss',
    order: 6,
    title: 'Boss Stage: Study Buddy Prompt',
    topic: 'Prompt Craft',
    difficulty: 'Boss',
    xpReward: 250,
    duration: '8 min',
    accent: 'violet',
    kind: 'prompt',
    summary: 'Design a crystal-clear AI tutor prompt that helps a 6th grader understand fractions without spoiling answers.',
    goal: 'Combine the right role, tone, and output constraint to score 100% on the prompt rubric.',
    hint: 'Pick a helpful tutor role, ask for step-by-step hints, and limit length so it stays easy to read.',
    codeTemplate: [
      'prompt = {',
      '    "role": "{role}",',
      '    "strategy": "{strategy}",',
      '    "format": "{format}"',
      '}',
    ],
    params: [
      {
        key: 'role',
        label: 'AI Role',
        type: 'select',
        defaultValue: 'mystery',
        options: [
          { value: 'mystery', label: 'No role specified' },
          { value: 'tutor', label: 'Friendly middle-school math tutor' },
          { value: 'pirate', label: 'Silly pirate captain' },
        ],
      },
      {
        key: 'strategy',
        label: 'Teaching rule',
        type: 'select',
        defaultValue: 'spoil',
        options: [
          { value: 'spoil', label: 'Give final answer right away' },
          { value: 'hints', label: 'Ask guiding questions and give hints' },
          { value: 'jargon', label: 'Use college math terms' },
        ],
      },
      {
        key: 'format',
        label: 'Reply format',
        type: 'select',
        defaultValue: 'essay',
        options: [
          { value: 'essay', label: 'One long 5-page essay' },
          { value: 'steps', label: '3 short bullet steps with an example' },
        ],
      },
    ],
    evaluate: (values) => {
      const role = String(values.role);
      const strategy = String(values.strategy);
      const format = String(values.format);
      let score = 0;
      const lines: string[] = [];
      if (role === 'tutor') {
        score += 34;
        lines.push('PASS  Role sets age-appropriate math tutor context.');
      } else {
        lines.push('MISS  Role should match a helpful school tutor.');
      }
      if (strategy === 'hints') {
        score += 33;
        lines.push('PASS  Guiding hints help students actually learn.');
      } else {
        lines.push('MISS  Avoid spoiling answers or hard jargon.');
      }
      if (format === 'steps') {
        score += 33;
        lines.push('PASS  Short step-by-step format keeps reading light.');
      } else {
        lines.push('MISS  Long essays overwhelm younger learners.');
      }
      const passed = score === 100;
      return {
        passed,
        accuracy: score,
        outputLines: lines,
        visualScore: score,
        feedback: passed
          ? 'Boss defeated! Clear roles, rules, and formats make AI far more helpful.'
          : 'Tweak the role, teaching rule, and reply format to build the best tutor prompt.',
      };
    },
  },
];

export const QUIZ_DECKS: QuizDeck[] = [
  {
    id: 'quiz-ai-basics',
    title: 'AI Foundations',
    topic: 'Core Concepts',
    difficulty: 'Starter',
    xpReward: 120,
    passPercent: 60,
    accent: 'sky',
    description: 'Check how well you know data, training, patterns, and everyday AI tools.',
    questions: [
      {
        id: 'q1',
        prompt: 'What does an AI model mainly need to learn a new pattern?',
        options: ['Lots of example data', 'Extra screen brightness', 'Faster mouse clicks', 'A louder speaker'],
        correctIndex: 0,
        explanation: 'AI finds patterns by studying many labeled or unlabeled examples called training data.',
      },
      {
        id: 'q2',
        prompt: 'Which of these is a great real-world example of AI in daily life?',
        options: ['A wooden ruler', 'A music app suggesting new songs', 'A paper notebook', 'A bike bell'],
        correctIndex: 1,
        explanation: 'Recommendation systems notice what you like and suggest similar songs or videos.',
      },
      {
        id: 'q3',
        prompt: 'When you teach an AI with pictures already labeled "cat" or "dog", what is that called?',
        options: ['Supervised learning', 'Random guessing', 'Screen mirroring', 'File zipping'],
        correctIndex: 0,
        explanation: 'Supervised learning uses labeled examples—like flashcards with answers on the back.',
      },
      {
        id: 'q4',
        prompt: 'What happens if you train an AI using only pictures of red apples?',
        options: [
          'It might miss green apples',
          'It invents new fruit automatically',
          'It deletes your laptop',
          'It stops needing electricity',
        ],
        correctIndex: 0,
        explanation: 'Unbalanced training data creates bias—the model struggles with examples it never saw.',
      },
      {
        id: 'q5',
        prompt: 'Why should students double-check facts written by a chatbot?',
        options: [
          'AI can sound confident while making mistakes',
          'Chatbots refuse to use vowels',
          'Websites only work at night',
          'Keyboards change spelling randomly',
        ],
        correctIndex: 0,
        explanation: 'Language models predict likely words, not guaranteed truth—always verify important facts!',
      },
    ],
  },
  {
    id: 'quiz-neural-nets',
    title: 'Brainy Neural Nets',
    topic: 'Deep Learning',
    difficulty: 'Core',
    xpReward: 160,
    passPercent: 60,
    accent: 'mint',
    description: 'Explore artificial neurons, weights, layers, and how computers learn from mistakes.',
    questions: [
      {
        id: 'n1',
        prompt: 'In an artificial neuron, what does a "weight" control?',
        options: ['How important an input clue is', 'How heavy your computer feels', 'The monitor resolution', 'Wi-Fi speed'],
        correctIndex: 0,
        explanation: 'Higher weights let strong clues push the final decision harder.',
      },
      {
        id: 'n2',
        prompt: 'What do we call the layers sitting between the input and output of a neural network?',
        options: ['Hidden layers', 'Basement floors', 'Backup tabs', 'Pixel borders'],
        correctIndex: 0,
        explanation: 'Hidden layers combine simple clues into complex features like shapes or words.',
      },
      {
        id: 'n3',
        prompt: 'How does a neural network know how wrong its guess was during training?',
        options: ['Using a loss score', 'Checking the weather', 'Playing a buzzer sound', 'Counting browser tabs'],
        correctIndex: 0,
        explanation: 'The loss score measures the gap between the AI guess and the true answer.',
      },
      {
        id: 'n4',
        prompt: 'What simple job does "bias" do inside a neuron formula?',
        codeSnippet: 'score = (x * weight) + bias',
        options: [
          'Shifts the firing threshold up or down',
          'Turns the screen dark',
          'Saves a screenshot',
          'Copies the input twice',
        ],
        correctIndex: 0,
        explanation: 'Bias lets a neuron shift how easy or hard it is to activate even when inputs are zero.',
      },
      {
        id: 'n5',
        prompt: 'One full pass through the entire training dataset is called an:',
        options: ['Epoch', 'Emoji', 'Arcade token', 'IP address'],
        correctIndex: 0,
        explanation: 'Models typically train for several epochs, improving slightly on each pass.',
      },
    ],
  },
  {
    id: 'quiz-vision-code',
    title: 'Computer Vision Blitz',
    topic: 'Images & Pixels',
    difficulty: 'Core',
    xpReward: 160,
    passPercent: 60,
    accent: 'gold',
    description: 'Discover how computers turn colorful grids of numbers into recognized objects.',
    questions: [
      {
        id: 'v1',
        prompt: 'How does a computer actually "see" a photo?',
        options: ['As a grid of red, green, and blue numbers', 'With tiny glass eyes', 'By reading the filename aloud', 'Through Bluetooth waves'],
        correctIndex: 0,
        explanation: 'Every pixel stores numeric color values—usually Red, Green, and Blue (0–255).',
      },
      {
        id: 'v2',
        prompt: 'Which visual clue does a first layer of a vision model usually notice first?',
        options: ['Simple edges and lines', 'Full movie plots', 'Author birthdays', 'Battery percentages'],
        correctIndex: 0,
        explanation: 'Early layers detect edges and corners; deeper layers combine them into faces or wheels.',
      },
      {
        id: 'v3',
        prompt: 'What value range does one standard RGB color channel usually use?',
        options: ['0 to 255', '1 to 7', '1000 to 5000', '-100 to -10'],
        correctIndex: 0,
        explanation: '8-bit color channels represent 256 brightness levels, numbered 0 through 255.',
      },
      {
        id: 'v4',
        prompt: 'If a model keeps mistaking soccer balls for globes, what helps most?',
        options: ['Add more varied photos of both', 'Turn the volume up', 'Shrink the font size', 'Rename the folder'],
        correctIndex: 0,
        explanation: 'Diverse training examples help the model learn distinguishing textures and backgrounds.',
      },
    ],
  },
  {
    id: 'quiz-ethics-safety',
    title: 'Safe AI Hero',
    topic: 'Digital Ethics',
    difficulty: 'Boss',
    xpReward: 200,
    passPercent: 75,
    accent: 'coral',
    description: 'Level up your smart digital citizenship: privacy, fairness, and honest schoolwork.',
    questions: [
      {
        id: 'e1',
        prompt: 'Which information should you NEVER paste into a public AI tool?',
        options: ['Home address or passwords', 'A math fraction problem', 'A quiz review topic', 'A creative story idea'],
        correctIndex: 0,
        explanation: 'Always keep private personal data—addresses, phone numbers, and passwords—secret.',
      },
      {
        id: 'e2',
        prompt: 'What is the smartest way to use AI for school homework?',
        options: [
          'Ask for hints, quizzes, and explanations',
          'Copy-paste answers without reading',
          'Pretend the AI never made mistakes',
          'Skip learning the concept entirely',
        ],
        correctIndex: 0,
        explanation: 'Treating AI like a tutor builds real skills so you crush tests on your own.',
      },
      {
        id: 'e3',
        prompt: 'Why is fairness testing important before launching an AI app?',
        options: [
          'To make sure it works well for everyone',
          'To add extra blinking lights',
          'To make the logo taller',
          'To turn off dark mode',
        ],
        correctIndex: 0,
        explanation: 'Testing across diverse groups helps catch unfair errors before real people rely on it.',
      },
      {
        id: 'e4',
        prompt: 'If an AI-generated image looks suspiciously unreal online, what should you do?',
        options: [
          'Check trusted sources before sharing',
          'Repost it right away',
          'Trust it because it looks crisp',
          'Delete your browser',
        ],
        correctIndex: 0,
        explanation: 'Verify surprising news or images with reliable sources before passing them along.',
      },
    ],
  },
];

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    id: 'badge-first-quest',
    title: 'First Boot',
    description: 'Completed your very first interactive AI coding quest.',
    requirementText: 'Complete 1 Code Lab quest',
    xpBonus: 50,
    accent: 'sky',
    symbol: 'code',
    checkUnlocked: (s) => s.completedLessons.length >= 1,
  },
  {
    id: 'badge-triple-coder',
    title: 'Circuit Builder',
    description: 'Mastered three hands-on AI coding labs.',
    requirementText: 'Complete 3 Code Lab quests',
    xpBonus: 100,
    accent: 'mint',
    symbol: 'cpu',
    checkUnlocked: (s) => s.completedLessons.length >= 3,
  },
  {
    id: 'badge-all-quests',
    title: 'Grand Architect',
    description: 'Finished every single coding quest in the arcade.',
    requirementText: 'Complete all 6 Code Lab quests',
    xpBonus: 200,
    accent: 'gold',
    symbol: 'crown',
    checkUnlocked: (s) => s.completedLessons.length >= CODING_QUESTS.length,
  },
  {
    id: 'badge-first-quiz',
    title: 'Quiz Rookie',
    description: 'Passed your first arcade quiz deck.',
    requirementText: 'Pass 1 Quiz Arena deck',
    xpBonus: 50,
    accent: 'amber',
    symbol: 'bolt',
    checkUnlocked: (s) => s.completedQuizzes.length >= 1,
  },
  {
    id: 'badge-quiz-ace',
    title: 'Perfect 100',
    description: 'Scored a spotless 100% accuracy on any quiz.',
    requirementText: 'Score 100% on a quiz',
    xpBonus: 120,
    accent: 'gold',
    symbol: 'star',
    checkUnlocked: (s) => s.bestQuizScore >= 100,
  },
  {
    id: 'badge-quiz-master',
    title: 'Trivia Champion',
    description: 'Passed every quiz deck in the Quiz Arena.',
    requirementText: 'Pass all 4 quiz decks',
    xpBonus: 180,
    accent: 'violet',
    symbol: 'trophy',
    checkUnlocked: (s) => s.completedQuizzes.length >= QUIZ_DECKS.length,
  },
  {
    id: 'badge-xp-500',
    title: 'Coin Collector',
    description: 'Stacked up 500 XP across coding labs and quizzes.',
    requirementText: 'Reach 500 total XP',
    xpBonus: 75,
    accent: 'gold',
    symbol: 'flame',
    checkUnlocked: (s) => s.xp >= 500,
  },
  {
    id: 'badge-level-5',
    title: 'Arcade Veteran',
    description: 'Leveled your coder robot all the way to Level 5.',
    requirementText: 'Reach Level 5 (1000 XP)',
    xpBonus: 150,
    accent: 'coral',
    symbol: 'rocket',
    checkUnlocked: (s) => s.level >= 5,
  },
  {
    id: 'badge-neural-hero',
    title: 'Neuron Tamer',
    description: 'Calibrated weights and bias in the Neural Maze lab.',
    requirementText: 'Complete Power Up a Neuron',
    xpBonus: 60,
    accent: 'mint',
    symbol: 'brain',
    checkUnlocked: (s) => s.completedLessons.includes('quest-neural-maze'),
  },
  {
    id: 'badge-vision-scout',
    title: 'Pixel Eagle',
    description: 'Built an orange cat vs frog color detector.',
    requirementText: 'Complete Pixel Vision Detector',
    xpBonus: 60,
    accent: 'sky',
    symbol: 'eye',
    checkUnlocked: (s) => s.completedLessons.includes('quest-vision-scanner'),
  },
  {
    id: 'badge-ethics-guard',
    title: 'Safety Shield',
    description: 'Passed the Safe AI Hero digital citizenship quiz.',
    requirementText: 'Pass Safe AI Hero quiz',
    xpBonus: 80,
    accent: 'coral',
    symbol: 'shield',
    checkUnlocked: (s) => s.completedQuizzes.includes('quiz-ethics-safety'),
  },
  {
    id: 'badge-social-spark',
    title: 'Arcade Squad',
    description: 'Connected with a friend using a classmate Friend Code.',
    requirementText: 'Add 1 friend on Leaderboard',
    xpBonus: 75,
    accent: 'violet',
    symbol: 'heart',
    checkUnlocked: (s) => s.friendsCount >= 1,
  },
];
