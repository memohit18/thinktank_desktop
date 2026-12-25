import type { Page, Request } from '@playwright/test';

const QUESTIONS = [
  ['Two Sum', 'Easy', 'Arrays'],
  ['Two Sum II', 'Medium', 'Two pointers'],
  ['Longest substring without repeats', 'Medium', 'Sliding window'],
  ['LRU cache', 'Medium', 'Design'],
  ['Merge k sorted lists', 'Hard', 'Heaps'],
  ['Valid parentheses', 'Easy', 'Stacks'],
] as const;

const items = QUESTIONS.map(([title, difficulty, category], index) => ({
  questionId: index + 1,
  title,
  difficulty,
  category,
  pattern: category,
  problemStatement: `${title} in one line.`,
  constraints: [],
  expectedTimeComplexity: 'O(n)',
  expectedSpaceComplexity: 'O(1)',
  tags: ['High frequency'],
  followUps: [],
  examples: [],
  hints: [],
  testcaseCount: 12,
  sampleTestcaseCount: 3,
  updatedAt: '2026-12-01T09:00:00Z',
}));

const progress = [
  [1, 'Solved'],
  [3, 'Mastered'],
  [4, 'Attempted'],
  [6, 'Solved'],
].map(([questionId, status]) => ({
  questionId,
  status,
  attempts: 1,
  confidence: 3,
  question: items[Number(questionId) - 1],
}));

const progressFilters = {
  statuses: ['Not Started', 'Attempted', 'Solved', 'Revised', 'Mastered'],
  countsByStatus: {
    'Not Started': 139,
    Attempted: 17,
    Solved: 63,
    Revised: 0,
    Mastered: 21,
  },
  totalQuestions: 240,
};

/** Filters like the server, but says that there are 240 without filters. */
function listQuestions(request: Request) {
  const { searchParams } = new URL(request.url());
  const search = searchParams.get('search')?.toLowerCase() ?? '';
  const difficulty = searchParams.get('difficulty');
  const category = searchParams.get('category');
  const found = items.filter(
    (item) =>
      item.title.toLowerCase().includes(search) &&
      (!difficulty || item.difficulty === difficulty) &&
      (!category || item.category === category),
  );
  const total = found.length === items.length ? 240 : found.length;
  return {
    items: found,
    meta: {
      page: Number(searchParams.get('page') ?? 1),
      limit: 20,
      total,
      totalPages: Math.ceil(total / 20),
    },
  };
}

export const SOLUTION = `def two_sum_ii(numbers, target):
    left, right = 0, len(numbers) - 1
    while left < right:
        total = numbers[left] + numbers[right]
        if total == target:
            return [left + 1, right + 1]
        if total < target:
            left += 1
        else:
            right -= 1`;

const sampleTestcases = [
  { numbers: [2, 7, 11, 15], target: 9, answer: [1, 2] },
  { numbers: [2, 3, 4], target: 6, answer: [1, 3] },
  { numbers: [-1, 0], target: -1, answer: [1, 2] },
].map(({ answer, ...input }) => ({
  input,
  expectedOutput: answer,
  isSample: true,
  isHidden: false,
}));

export const QUESTION = {
  ...items[1],
  problemStatement:
    'You get a sorted list of numbers and a target. Return the positions of the two numbers that add up to the target, counting from 1. There is exactly one answer.',
  constraints: [
    'The list has 2 to 30,000 numbers.',
    'Use constant extra space.',
  ],
  hints: ['Start with one pointer at each end.'],
  followUps: ['What changes when the list is not sorted?'],
  examples: [{ input: { numbers: [2, 7, 11, 15], target: 9 }, output: [1, 2] }],
  sampleTestcases,
};

const ACCEPTED = {
  submissionId: 'try-1',
  questionId: 2,
  language: 'python',
  code: SOLUTION,
  status: 'Accepted',
  passedTestCases: 4,
  totalTestCases: 4,
  executionTime: 48,
  memoryUsed: 17408,
  createdAt: '2026-12-18T20:05:00',
  testCases: [
    ...sampleTestcases,
    { ...sampleTestcases[0], isHidden: true },
  ].map((testCase, index) => ({
    ...testCase,
    index: index + 1,
    validationType: 'exact',
    actualOutput: testCase.expectedOutput,
    passed: true,
    status: 'passed',
    executionTimeMs: 12,
  })),
};

const REJECTED = {
  ...ACCEPTED,
  submissionId: 'try-2',
  status: 'Wrong Answer',
  passedTestCases: 1,
  code: 'def two_sum_ii(numbers, target):\n    return [1, 2]',
};

const ROADMAPS = [
  ['Remote SDE-2 interviews', 118],
  ['Blind 75', 75],
  ['Graphs deep dive', 32],
].map(([name, questionCount], index) => ({
  roadmapId: `roadmap-${index + 1}`,
  name,
  slug: `roadmap-${index + 1}`,
  description: '',
  isActive: index === 0,
  questionCount,
}));

export const CODE_RESPONSES: Record<string, unknown> = {
  '/api/code/session': { ok: true },
  '/api/questions': listQuestions,
  '/api/questions/filters': {
    categories: [...new Set(items.map((item) => item.category))],
    difficulties: ['Easy', 'Medium', 'Hard'],
    tags: ['High frequency', 'Remote interviews', 'Blind 75'],
  },
  '/api/questions/2': QUESTION,
  '/api/questions/2/submissions': (request: Request) =>
    request.method() === 'POST'
      ? ACCEPTED
      : {
          items: [ACCEPTED, REJECTED],
          meta: { page: 1, limit: 10, total: 2, totalPages: 1, questionId: 2 },
        },
  '/api/user-progress/filters': progressFilters,
  '/api/user-progress': {
    items: progress,
    meta: { total: progress.length, appliedFilters: {} },
    filters: progressFilters,
  },
  '/api/roadmaps': (request: Request) =>
    request.method() === 'POST'
      ? { ...ROADMAPS[0], ...request.postDataJSON() }
      : {
          items: ROADMAPS,
          meta: { page: 1, limit: 20, total: 3, totalPages: 1 },
        },
  '/api/roadmaps/roadmap-2/activate': { ...ROADMAPS[1], isActive: true },
};

/**
 * Python comes from a CDN, so tests use a stand-in. It takes code with a loop
 * as right and any other code as wrong.
 */
export async function fakePython(page: Page) {
  await page.route('https://cdn.jsdelivr.net/pyodide/**', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `window.loadPyodide = async () => {
        const values = {};
        const isRight = () => values.__user_code__.includes('while');
        return {
          globals: { set: (key, value) => { values[key] = value; }, get: (key) => values[key] },
          runPythonAsync: async (script) => {
            if (script === '_test_result_repr') return isRight() ? '[1, 2]' : 'None';
            if (script.includes('__compare_test_result(') && !script.includes('def ')) return isRight();
            return script.includes('getvalue') ? '' : null;
          },
        };
      };`,
    }),
  );
}
