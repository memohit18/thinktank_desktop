/** Made-up answers for the fitness pages, keyed by API path. */
const DAY_KEYS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const;

function localDate(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const today = localDate();
const todayIndex = (new Date().getDay() + 6) % 7;

const macro = (current: number, goal: number) => ({
  current,
  goal,
  remaining: goal - current,
  percent: Math.round((current / goal) * 100),
});

const nutrition = {
  calories: macro(1290, 2150),
  protein: macro(96, 148),
  carbs: macro(140, 240),
  fats: macro(38, 65),
  mealsCompleted: 2,
  mealsAssigned: 4,
  mealsRemaining: 2,
  mealsSkipped: 0,
};

const meal = (
  id: string,
  type: string,
  name: string,
  calories: number,
  protein: number,
  status: string,
) => ({
  id,
  type,
  name,
  servingSize: '1 bowl',
  calories,
  protein,
  carbs: 40,
  fats: 12,
  status,
  canSwap: true,
  canEdit: true,
});

const meals = [
  meal('meal-1', 'breakfast', 'Oats with banana', 420, 24, 'completed'),
  meal('meal-2', 'lunch', 'Paneer rice bowl', 640, 38, 'completed'),
  meal('meal-3', 'snack', 'Roasted chana', 210, 12, 'pending'),
  meal('meal-4', 'dinner', 'Dal, roti and curd', 610, 32, 'pending'),
];

const days = DAY_KEYS.map((day, index) => ({
  day,
  dayNumber: index + 1,
  date: localDate(index - todayIndex),
  meals: meals.map((item) => ({ ...item, day, id: `${item.id}-${day}` })),
}));

const exercise = (id: string, name: string, done: number, order: number) => ({
  id,
  name,
  targetSets: 3,
  targetReps: '8-10',
  targetWeightKg: 40,
  restSeconds: 90,
  order,
  completed: done === 3,
  skipped: false,
  muscleGroup: 'Chest',
  loggedSets: Array.from({ length: done }, (_, index) => ({
    id: `${id}-set-${index + 1}`,
    setNumber: index + 1,
    reps: 10,
    weightKg: 40,
    completed: true,
  })),
});

const exercises = [
  exercise('ex-1', 'Bench press', 3, 1),
  {
    ...exercise('ex-2', 'Incline dumbbell press', 1, 2),
    imageUrl:
      'https://cdn.algoarena.co.in/catalog/workout-gifs/v9/incline-dumbbell-press.gif',
  },
  exercise('ex-3', 'Cable fly', 0, 3),
];

const workoutDay = {
  id: 'day-1',
  workoutPlanId: 'workout-1',
  label: 'Upper body',
  focus: 'Chest and shoulders',
  dayNumber: 1,
  estimatedMinutes: 48,
  estimatedCalories: 320,
  exercises,
};

const session = {
  sessionId: 'session-1',
  workoutPlanDayId: 'day-1',
  workoutPlanId: 'workout-1',
  status: 'active',
  durationSeconds: 1080,
  exercises,
};

const list = (items: unknown[]) => ({
  items,
  meta: { page: 1, limit: 20, total: items.length, totalPages: 1 },
});

const diet = {
  id: 'diet-1',
  date: today,
  dietPlanId: 'diet-1',
  mealPlanId: 'plan-1',
  goal: 'fat_loss',
  dailyCalories: 2150,
  dailyProtein: 148,
  dailyCarbs: 240,
  dailyFats: 65,
  mealsPerDay: 4,
  durationWeeks: 12,
  version: 2,
  status: 'ACTIVE',
  days,
  meals,
  nutrition,
  progress: { dietCompliance: 82 },
  grocery: {
    items: [
      { id: 'g1', name: 'Paneer', quantity: '700 g' },
      { id: 'g2', name: 'Rolled oats', quantity: '500 g' },
    ],
    estimatedWeeklyCost: 1450,
    currency: 'INR',
  },
  createdAt: localDate(-20),
};

const progressEntry = (
  offset: number,
  weightKg: number,
  bodyFatPercentage: number,
  waistCm: number,
) => ({
  id: `entry${offset}`,
  recordedAt: localDate(offset),
  weightKg,
  bodyFatPercentage,
  waistCm,
  chestCm: 98,
  armCm: 34,
  thighCm: 55,
});

const progress = [
  progressEntry(-28, 78, 21, 88),
  progressEntry(-21, 77.2, 20.4, 87),
  progressEntry(-14, 76.1, 19.8, 86.2),
  progressEntry(-7, 75.3, 19.1, 85.5),
  progressEntry(0, 74.6, 18.6, 84.8),
];

const analytics = {
  sampleSize: 5,
  startWeightKg: 78,
  currentWeightKg: 74.6,
  targetWeightKg: 72,
  remainingWeightKg: -2.6,
  weightChangeKg: -3.4,
  goalCompletionPercent: 57,
  weeklyAverageWeightChangeKg: -0.85,
  consistencyPercent: 86,
  compliancePercent: 82,
  currentStreakDays: 6,
  estimatedWeeksRemaining: 3,
  weeksElapsed: 4,
  plannedEtaWeeks: 12,
  insightMessage: 'You are losing weight a little faster than planned.',
};

const PHOTO = '/fitness/goals/fat-loss.jpg';

const transformation = {
  id: 'plan-1',
  currentWeightKg: 78,
  targetWeightKg: 72,
  currentBodyFat: 21,
  targetBodyFat: 14,
  bmi: 24.1,
  bmr: 1720,
  tdee: 2560,
  dailyCalories: 2150,
  dailyProtein: 148,
  estimatedWeeks: 12,
  goal: 'fat_loss',
  status: 'ACTIVE',
  createdAt: localDate(-28),
  milestones: [
    { id: 'm1', weekNumber: 4, targetWeightKg: 76, targetBodyFat: 19, status: 'completed' },
    { id: 'm2', weekNumber: 8, targetWeightKg: 74, targetBodyFat: 16, status: 'pending' },
    { id: 'm3', weekNumber: 12, targetWeightKg: 72, targetBodyFat: 14, status: 'pending' },
  ],
};

const food = (
  id: string,
  name: string,
  category: string,
  calories: number,
  protein: number,
  isCustom = false,
) => ({
  id,
  name,
  category,
  servingSize: '100 g',
  calories,
  protein,
  carbs: 10,
  fats: 8,
  isCustom,
});

export const FOODS = [
  food('paneer', 'Paneer', 'Protein', 265, 18),
  food('oats', 'Rolled oats', 'Grains', 150, 5),
  food('banana', 'Banana', 'Fruit', 105, 1),
  food('peanuts', 'Peanuts', 'Protein', 170, 7),
  food('curry', 'Home paneer curry', 'Protein', 320, 18, true),
];

const preference = (preferenceType: string) => (item: (typeof FOODS)[number]) => ({
  id: `pref-${item.id}`,
  foodId: item.id,
  preferenceType,
  food: item,
});

export const FITNESS_GOALS = [
  { id: 'lean', title: 'Lean', description: 'Visible abs' },
  { id: 'athletic', title: 'Athletic', description: 'Balanced and quick' },
  { id: 'muscular', title: 'Muscular', description: 'More size' },
  { id: 'slim', title: 'Slim', description: 'Lighter with low bulk' },
];

export const FITNESS_PROFILE = {
  id: 'test-profile',
  onboardingCompleted: true,
  age: 28,
  gender: 'male',
  heightCm: 178,
  weightKg: 78,
  activityLevel: 'moderate',
  fitnessGoal: 'fat_loss',
  physiqueGoalId: 'athletic',
  physiqueGoal: FITNESS_GOALS[1],
  dietType: 'vegetarian',
  workoutExperience: 'intermediate',
  workoutDaysPerWeek: 4,
  workoutMode: 'home',
  equipmentAvailable: ['dumbbells'],
  targetWeightKg: 72,
  targetBodyFatPercent: 14,
  allergies: 'Peanuts',
};

const water = {
  currentMl: 1500,
  goalMl: 3000,
  targetMl: 3000,
  remainingMl: 1500,
  percent: 50,
};

export const FITNESS_RESPONSES: Record<string, unknown> = {
  '/api/fitness/profile': FITNESS_PROFILE,
  '/api/fitness/goals': FITNESS_GOALS,
  '/api/fitness/plans': {
    ready: true,
    nutrition: { dailyTarget: '2,150 kcal', proteinGoal: '148 g', ready: true },
    workout: { frequency: '4 days', focusArea: 'Upper body', ready: true },
  },
  '/api/dashboard': {
    date: today,
    todayScore: 78,
    breakdown: { meals: 50, workout: 0, calories: 60, protein: 65, water: 50 },
    meals: { completed: 2, assigned: 4, skipped: 0, score: 50, percent: 50 },
    workout: { completed: false, score: 0 },
    water,
    calories: 1290,
    calorieTarget: 2150,
    protein: 96,
    proteinTarget: 148,
    remainingCalories: 860,
    remainingProtein: 52,
    currentStreak: 6,
    longestStreak: 11,
    achievements: [],
    tasks: [],
  },
  '/api/hydration/today': water,
  '/api/meal-plans/today': {
    date: today,
    mealPlanId: 'plan-1',
    dietPlanId: 'diet-1',
    meals,
    nutrition,
    mealsRemaining: 2,
  },
  '/api/meal-plans/active': {
    id: 'plan-1',
    dietPlanId: 'diet-1',
    status: 'ACTIVE',
    goal: 'fat_loss',
    items: [],
    days,
  },
  '/api/meal-plans/nutrition-summary': nutrition,
  '/api/diet/active': diet,
  '/api/diet/planner': diet,
  '/api/diet/history': list([diet]),
  '/api/workouts/today': workoutDay,
  '/api/workouts/active': { id: 'workout-1', status: 'ACTIVE', days: [workoutDay] },
  '/api/workouts/session/active': session,
  '/api/progress/history': list(progress),
  '/api/progress/latest': progress[progress.length - 1],
  '/api/progress/analytics': analytics,
  '/api/progress/photos': list([
    { id: 'set-2', recordedAt: today, frontImageUrl: PHOTO, sideImageUrl: PHOTO },
    { id: 'set-1', recordedAt: localDate(-28), frontImageUrl: PHOTO },
  ]),
  '/api/transformation/active': transformation,
  '/api/transformation/history': list([transformation]),
  '/api/foods': list(FOODS),
  '/api/foods/categories': ['Protein', 'Grains', 'Fruit'].map((name) => ({
    id: name,
    name,
  })),
  '/api/food-preferences': {
    favorites: FOODS.slice(0, 3).map(preference('favorite')),
    restricted: [FOODS[3]].map(preference('restricted')),
    available: [FOODS[4]].map(preference('available')),
  },
  '/api/nutrition-preferences': {
    id: 'np-1',
    budgetCategory: 'moderate',
    preferredCuisine: 'indian',
    mealsPerDay: 4,
    cookingTimeMinutes: 45,
    preferredMealTiming: 'flexible',
  },
  '/api/ai/history': list([
    {
      id: 'turn-1',
      sessionId: 'chat-1',
      question: 'What can I eat after training?',
      answer: 'Curd with fruit gives you protein and quick energy.',
      timestamp: today,
    },
  ]),
  '/api/ai/chat': {
    sessionId: 'chat-1',
    messageId: 'turn-2',
    question: 'How do I hit protein while travelling?',
    answer: 'Pack **two servings** of roasted chana.\n\n- 24 g protein\n- No cooking',
  },
};

const PRIVATE_SET = '/progress/photos/set-2';
export const PHOTO_CHECK = {
  summary:
    'Your shoulders look a little rounder than in December. Your waist looks the same.',
  areas: [
    { area: 'Shoulders', change: 'better', note: 'Rounder at the sides.' },
    { area: 'Arms', change: 'better', note: 'More shape above the elbow.' },
    { area: 'Waist', change: 'same', note: 'No visible change yet.' },
    { area: 'Abs', change: 'unclear', note: 'The light is different here.' },
    { area: 'Chest', change: 'same', note: 'Looks like the first photo.' },
  ],
  focus: 'Keep the hanging leg raises, and add a set of dips twice a week.',
  photoTip: 'Stand at the same distance, with the light in front of you.',
  comparedWith: '2026-12-05T06:00:00Z',
  weightKg: 60.1,
  weightChangeKg: 0.7,
  workoutsSince: 9,
};

/** One private photo set of today and one of four weeks ago. */
export const photoResponses = (analysis: unknown = null) => ({
  ...FITNESS_RESPONSES,
  '/api/progress/photos': list([
    {
      id: 'set-2',
      recordedAt: today,
      frontImageUrl: `${PRIVATE_SET}/front`,
      analysis,
    },
    { id: 'set-1', recordedAt: localDate(-28), frontImageUrl: PHOTO },
  ]),
});

/** A Wednesday without a workout, in a plan with four. */
const planDays = ['Upper body', 'Legs', 'Push', 'Pull'].map((label, index) => ({
  ...workoutDay,
  id: `day-${index + 1}`,
  label,
  dayNumber: index + 1,
  exercises: [1, 2, 3].map((order) =>
    exercise(`ex-${index + 1}-${order}`, `${label} move ${order}`, 0, order),
  ),
}));

export const REST_DAY_RESPONSES: Record<string, unknown> = {
  ...FITNESS_RESPONSES,
  '/api/workouts/today': {
    date: today,
    weekday: 3,
    isRestDay: true,
    week: [0, 1, null, 2, 3, null, null].map((day, index) => ({
      weekday: index + 1,
      workoutPlanDayId: day === null ? null : planDays[day].id,
      title: day === null ? null : planDays[day].label,
    })),
    workoutPlanDay: null,
    activeSession: null,
  },
  '/api/workouts/active': { id: 'workout-1', status: 'active', days: planDays },
  '/api/workouts/session/active': null,
};

const hang = {
  ...exercise('ex-1', 'Dead Hang', 0, 1),
  targetReps: '20-30 seconds',
  targetWeightKg: null,
};

/** A running workout with a timed hold. */
export const HANG_RESPONSES: Record<string, unknown> = {
  ...FITNESS_RESPONSES,
  '/api/workouts/today': {
    workoutPlanDay: { ...workoutDay, exercises: [hang] },
    activeSession: { ...session, exercises: [hang] },
  },
  '/api/workouts/session/active': { ...session, exercises: [hang] },
  '/api/workouts/exercises/ex-1/set': { id: 'ex-1-set-1' },
};

const logged = (id: string, weightKg: number, ...reps: number[]) =>
  reps.map((count, index) => ({
    id: `${id}-${index}`,
    setNumber: index + 1,
    reps: count,
    weightKg,
    completed: true,
  }));

/** A Sunday after a skipped Saturday: the workout of Saturday is today's. */
export const MOVED_RESPONSES: Record<string, unknown> = {
  ...REST_DAY_RESPONSES,
  '/api/workouts/today': {
    weekday: 7,
    isRestDay: false,
    movedFromYesterday: true,
    week: [0, 1, 2, 0, 1, null, 3].map((day, index) => ({
      weekday: index + 1,
      workoutPlanDayId: day === null ? null : planDays[day].id,
      title: day === null ? null : planDays[day].label,
      isMissed: day === null,
    })),
    workoutPlanDay: planDays[3],
    activeSession: null,
  },
  '/api/workouts/sessions/history': { items: [] },
};

/** A Wednesday with a workout, and none running. */
export const BEFORE_RESPONSES: Record<string, unknown> = {
  ...REST_DAY_RESPONSES,
  '/api/workouts/today': {
    weekday: 3,
    isRestDay: false,
    week: planDays.map(({ id, label }, index) => ({
      weekday: [1, 3, 5, 6][index],
      workoutPlanDayId: id,
      title: label,
    })),
    workoutPlanDay: planDays[1],
    activeSession: null,
  },
  '/api/workouts/sessions/history': {
    items: [
      {
        id: 's2',
        status: 'completed',
        completedAt: new Date().toISOString(),
        workoutPlanDay: { id: 'day-1', dayNumber: 1, title: 'Upper body' },
      },
      {
        id: 's1',
        status: 'completed',
        completedAt: '2026-12-20T08:00:00Z',
        workoutPlanDay: { id: 'day-2', dayNumber: 2, title: 'Legs' },
      },
    ],
  },
  '/api/workouts/session/s1': {
    sessionId: 's1',
    status: 'completed',
    completedAt: '2026-12-20T08:00:00Z',
    volumeKg: 2400,
    exercises: [
      {
        ...planDays[1].exercises[0],
        loggedSets: logged('old', 37.5, 10, 9, 8),
      },
    ],
  },
};

const doneExercises = [
  { ...exercise('ex-1', 'Dumbbell Rows', 3, 1), loggedSets: logged('a', 20, 12, 12, 11) },
  {
    ...exercise('ex-2', 'Negative Pull Ups', 3, 2),
    targetWeightKg: null,
    targetReps: '3-5',
    loggedSets: logged('b', 0, 5, 4, 4),
  },
  {
    ...exercise('ex-3', 'Dead Hang', 3, 3),
    targetWeightKg: null,
    targetReps: '20-30 seconds',
    loggedSets: logged('c', 0, 30, 25, 20),
  },
  { ...exercise('ex-4', 'Chest Dips', 0, 4), skipped: true },
  { ...exercise('ex-5', 'Goblet Squats', 3, 5), loggedSets: logged('e', 16, 12, 12, 12) },
];

const doneSession = { ...session, exercises: doneExercises, durationSeconds: 2460 };

/** Every exercise done or skipped, not saved yet. */
export const DONE_RESPONSES: Record<string, unknown> = {
  ...FITNESS_RESPONSES,
  '/api/workouts/today': {
    workoutPlanDay: { ...workoutDay, exercises: doneExercises },
    activeSession: doneSession,
  },
  '/api/workouts/session/active': doneSession,
  '/api/workouts/session/session-1': doneSession,
  '/api/workouts/sessions/history': {
    items: [
      {
        id: 's1',
        status: 'completed',
        completedAt: '2026-12-20T08:00:00Z',
        workoutPlanDay: { id: 'day-1', dayNumber: 1, title: 'Upper body' },
      },
    ],
  },
  '/api/workouts/session/s1': {
    sessionId: 's1',
    status: 'completed',
    completedAt: '2026-12-20T08:00:00Z',
    volumeKg: 1200,
    exercises: [
      { ...doneExercises[0], loggedSets: logged('la', 20, 12, 11, 10) },
      { ...doneExercises[1], loggedSets: logged('lb', 0, 5, 5, 4) },
      { ...doneExercises[2], loggedSets: logged('lc', 0, 25, 20, 20) },
      { ...doneExercises[3], skipped: false, loggedSets: logged('ld', 0, 8, 8, 6) },
    ],
  },
};
