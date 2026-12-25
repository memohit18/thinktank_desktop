import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
  AddMealSheet,
  AteSomethingElseSheet,
} from '@/components/fitness/meals/EatenFoodSheet';
import type { MealItem } from '@/lib/fitness/meals/types';

const api = vi.hoisted(() => ({
  lookUp: vi.fn(),
  photos: vi.fn(),
  create: vi.fn(),
}));
const unwrapped = (call: (arg: unknown) => unknown) => (arg: unknown) => ({
  unwrap: async () => call(arg),
});
vi.mock('@/lib/services/foodApi', () => ({
  useLookUpFoodMutation: () => [unwrapped(api.lookUp), { isLoading: false }],
  useLazyFindFoodPhotosQuery: () => [
    unwrapped(api.photos),
    { isFetching: false },
  ],
  useCreateCustomFoodMutation: () => [
    unwrapped(api.create),
    { isLoading: false },
  ],
}));
const ROTI = {
  id: 'roti',
  name: 'Roti',
  servingSize: '1 roti (40 g)',
  calories: 100,
  protein: 3,
  carbs: 20,
  fats: 1,
};
vi.mock('@/hooks/useFoods', () => ({
  useFoods: () => ({ foods: [ROTI], setSearch: () => {} }),
}));
vi.mock('@/components/images/ImageLibraryPicker', () => ({
  default: ({
    open,
    onSelect,
  }: {
    open: boolean;
    onSelect: (image: unknown, url: string) => void;
  }) =>
    open ? (
      <button onClick={() => onSelect({}, 'https://cdn/mine.webp')}>
        My photo
      </button>
    ) : null,
}));

const ESTIMATE = {
  source: 'ai',
  quantity: 3,
  note: 'Medium size with 1 tsp oil',
  food: {
    name: 'Sattu Paratha',
    category: 'breakfast',
    dietType: 'vegetarian',
    servingSize: '1 piece (90 g)',
    servingAmount: 1,
    servingUnit: 'piece',
    calories: 250,
    protein: 8,
    carbs: 36,
    fats: 8,
  },
};
const PHOTOS = [
  { url: 'https://upload.wikimedia.org/a.jpg', credit: 'Photo: Asha (CC0)' },
  { url: 'https://upload.wikimedia.org/b.jpg', credit: 'Photo: Ravi (CC0)' },
];

const meal = (id: string, name: string, values: Partial<MealItem> = {}) =>
  ({
    id,
    name,
    type: 'breakfast',
    status: 'pending',
    calories: 300,
    ...values,
  }) as MealItem;

const click = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole('button', { name }));
const fill = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const valueOf = (label: string | RegExp) =>
  (screen.getByLabelText(label) as HTMLInputElement).value;

const onConfirm = vi.fn();
const openAdd = (meals: MealItem[] = []) =>
  render(
    <AddMealSheet
      meals={meals}
      isSubmitting={false}
      onClose={() => {}}
      onConfirm={onConfirm}
    />,
  );
async function lookUpParathe() {
  fill('What did you eat?', '3 sattu ke parathe');
  click('Work out nutrition');
  await screen.findByText('AI estimate');
}

/** The button ignores clicks for a moment after each one. */
async function saveAgain() {
  const button = screen.getByRole('button', { name: 'Save meal' });
  await vi.waitFor(() => expect(button).toHaveProperty('disabled', false));
  fireEvent.click(button);
}

beforeEach(() => {
  vi.resetAllMocks();
  api.lookUp.mockReturnValue(ESTIMATE);
  api.photos.mockReturnValue(PHOTOS);
  api.create.mockReturnValue({ id: 'new' });
  onConfirm.mockResolvedValue(true);
});
afterEach(cleanup);

test('replaces breakfast with an AI estimate, after a check', async () => {
  render(
    <AteSomethingElseSheet
      meal={meal('oats', 'Oats')}
      meals={[meal('oats', 'Oats'), meal('milk', 'Milk')]}
      isSubmitting={false}
      onClose={() => {}}
      onConfirm={onConfirm}
    />,
  );
  await lookUpParathe();
  expect(valueOf('Food')).toBe('Sattu Paratha');
  expect(valueOf(/^Amount/)).toBe('3');
  screen.getByText(/750 kcal, 24 g protein/);
  await screen.findByRole('img', { name: 'Sattu Paratha' });
  screen.getByText('Photo: Asha (CC0)');
  expect(api.create).not.toHaveBeenCalled();

  fill('Calories', '260');
  click('Save meal');
  await vi.waitFor(() =>
    expect(onConfirm).toHaveBeenCalledWith({
      foodId: 'new',
      quantity: 3,
      skipRest: true,
    }),
  );
  expect(api.create).toHaveBeenCalledWith(
    expect.objectContaining({
      name: 'Sattu Paratha',
      calories: 260,
      category: 'breakfast',
      servingUnit: 'piece',
      imageUrl: PHOTOS[0].url,
      imageCredit: PHOTOS[0].credit,
    }),
  );
});

test('takes a listed food with the typed number', async () => {
  openAdd();
  fill('What did you eat?', '3 roti');
  click('Breakfast');
  click(/^Roti/);
  screen.getByText(/300 kcal, 9 g protein/);
  click('Save meal');
  await vi.waitFor(() =>
    expect(onConfirm).toHaveBeenCalledWith({
      foodId: 'roti',
      quantity: 3,
      mealType: 'breakfast',
      replaceMealId: null,
    }),
  );
  expect(api.create).not.toHaveBeenCalled();
});

test('can use another photo, or your own without a credit', async () => {
  openAdd();
  await lookUpParathe();
  await screen.findByText('Photo: Asha (CC0)');
  click('Try another photo');
  screen.getByText('Photo: Ravi (CC0)');
  click('Use my own photo');
  click('My photo');
  expect(screen.queryByText(/^Photo:/)).toBeNull();
  click('Save meal');
  await vi.waitFor(() =>
    expect(api.create).toHaveBeenCalledWith(
      expect.objectContaining({
        imageUrl: 'https://cdn/mine.webp',
        imageCredit: undefined,
      }),
    ),
  );
});

test('lets you type the numbers when AI is not available', async () => {
  api.lookUp.mockImplementation(() => {
    throw { status: 503, data: { message: 'AI is not set up.' } };
  });
  openAdd();
  fill('What did you eat?', '250 g kheer');
  click('Work out nutrition');
  await screen.findByRole('alert');
  click('Enter the nutrition myself');
  expect(valueOf('Food')).toBe('kheer');
  expect(valueOf('Amount you ate (g)')).toBe('250');

  click('Save meal');
  await screen.findByText(/Fill in calories/);
  for (const label of ['Calories', 'Protein (g)', 'Carbs (g)', 'Fats (g)']) {
    fill(label, '10');
  }
  await saveAgain();
  await vi.waitFor(() =>
    expect(onConfirm).toHaveBeenCalledWith({
      foodId: 'new',
      quantity: 2.5,
      mealType: 'snack',
      replaceMealId: null,
    }),
  );
});

test('does not add the food twice when saving the meal fails', async () => {
  onConfirm.mockResolvedValueOnce(false);
  openAdd();
  await lookUpParathe();
  click('Save meal');
  await screen.findByText('From your food list');
  await saveAgain();
  await vi.waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(2));
  expect(api.create).toHaveBeenCalledTimes(1);
});

test('asks for an amount that makes sense', async () => {
  openAdd();
  await lookUpParathe();
  for (const amount of ['', '0', '80']) {
    fill(/^Amount/, amount);
    click('Save meal');
    await screen.findByText('Enter an amount from 0.1 to 50.');
  }
  expect(api.create).not.toHaveBeenCalled();
});

const PLANNED = [
  meal('oats', 'Oats'),
  meal('milk', 'Milk'),
  meal('chana', 'Chana', { type: 'snack' }),
  meal('dal', 'Dal', { type: 'lunch', status: 'completed' }),
  meal('rice', 'Rice', { type: 'lunch' }),
];

/** Adds 3 roti as the given meal and returns what is replaced. */
async function addRotiAs(type: string, change?: () => void) {
  openAdd(PLANNED);
  click(type);
  change?.();
  click(/^Roti/);
  click('Save meal');
  await vi.waitFor(() => expect(onConfirm).toHaveBeenCalled());
  return onConfirm.mock.calls[0][0].replaceMealId;
}

test('swaps out the planned breakfast by default', async () => {
  expect(await addRotiAs('Breakfast')).toBe('oats');
  expect(
    screen.getByRole('checkbox', { name: /instead of .* \(Oats, Milk\)/ }),
  ).toHaveProperty('checked', true);
});

test('adds on top of breakfast when the box is unticked', async () => {
  const untick = () => fireEvent.click(screen.getByRole('checkbox'));
  expect(await addRotiAs('Breakfast', untick)).toBeNull();
});

test('does not swap out snacks or a meal that was started', async () => {
  expect(await addRotiAs('Snack')).toBeNull();
  cleanup();
  onConfirm.mockClear();
  expect(await addRotiAs('Lunch')).toBeNull();
  // Still possible, by ticking the box.
  fireEvent.click(screen.getByRole('checkbox', { name: /\(Rice\)/ }));
});

test('shows no box when nothing is planned for that meal', () => {
  openAdd(PLANNED);
  click('Dinner');
  expect(screen.queryByRole('checkbox')).toBeNull();
});
