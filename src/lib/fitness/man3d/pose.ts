/**
 * One position of the man, in metres and degrees. He faces +z and his left is +x.
 * Sideways values count outward, so the same number fits both sides. A value with
 * `_l` or `_r` at the end is for that side only.
 */
export const NEUTRAL = {
  // Body: where the hips are, and how far each part leans forward (90 = face down).
  hipX: 0,
  hipY: 0.945,
  hipZ: 0,
  pelvis: 0,
  chest: 0,
  head: 0,
  twist: 0,
  roll: 0,
  shrug: 0,
  reach: 0,
  // Arms by angles, seen from the chest: 1 = by angles, 0 = by the place of the hand.
  fk: 1,
  raise: 3,
  out: 8,
  flex: 12,
  turn: 90,
  // The place of the wrist: 0 = in the room, 1 = from the shoulder, along the chest.
  from: 0,
  hx: 0,
  hy: 0,
  hz: 0,
  // Where the elbow points, the fingers point and the palm looks.
  ex: 0.3,
  ey: -1,
  ez: -0.3,
  fx: 0,
  fy: 1,
  fz: 0,
  px: 0,
  py: 0,
  pz: 1,
  curl: 16,
  thumb: 15,
  thumbIn: 15,
  // Legs by the place of the foot (the ball of the foot, and the lift of the heel)…
  ballX: 0.11,
  ballY: 0.012,
  ballZ: 0.06,
  foot: 0,
  toe: 0,
  toeOut: 8,
  kneeX: 0.2,
  kneeY: 0,
  kneeZ: 1,
  // …or free in the air, by angles.
  free: 0,
  thigh: 0,
  knee: 0,
  legOut: 0,
  point: 0,
  // How hard the muscles work, and how far a kettlebell lies against the forearm.
  work: 0.5,
  bell: 0,
};

export type Field = keyof typeof NEUTRAL;
export type Side = 'l' | 'r';
export type Values = Partial<Record<Field | `${Field}_${Side}`, number>>;
export type Key = [time: number, values: Values];

export const valueOf = (pose: Values, field: Field, side?: Side) =>
  (side && pose[`${field}_${side}`]) ?? pose[field] ?? NEUTRAL[field];

const swapped = (pose: Values) =>
  Object.fromEntries(
    Object.entries(pose).map(([name, value]) => [
      name.endsWith('_l')
        ? name.replace(/_l$/, '_r')
        : name.endsWith('_r')
          ? name.replace(/_r$/, '_l')
          : name,
      name === 'twist' || name === 'hipX' ? -value : value,
    ]),
  ) as Values;

/** Stands for the value the movement has when nothing sets it. */
const AS_BASE = Number.NaN;

/** Each key keeps what it does not change, so that nothing drifts on its own. */
function filled(keys: Key[]): Key[] {
  let now: Values = {};
  return keys.map(([time, values]) => [time, (now = { ...now, ...values })]);
}

/** One side first, then the same with the other side. */
export function bothSides(keys: Key[]): Key[] {
  const all = filled(keys);
  return [
    ...all.map(([time, values]): Key => [time / 2, values]),
    ...all.map(([time, values]): Key => [0.5 + time / 2, swapped(values)]),
  ];
}

/** There, a short stop, and back. `via` is a place on the way, both ways. */
export function rep(
  start: Values,
  end: Values,
  {
    times = [0.4, 0.5, 0.88],
    via,
  }: { times?: [number, number, number]; via?: Values } = {},
): Key[] {
  const [there, leave, back] = times;
  // What only the far end sets goes back to how the movement normally is.
  const normal = Object.fromEntries(
    Object.keys({ ...via, ...end }).map((name) => [name, AS_BASE]),
  ) as Values;
  const from = { ...normal, work: 0.4, ...start };
  const to = { work: 1, ...start, ...end };
  const way = via && { ...to, work: 0.8, ...via };
  return [
    [0, from],
    ...(way ? [[there * 0.52, way] as Key] : []),
    [there, to],
    [leave, to],
    ...(way ? [[leave + (back - leave) * 0.48, way] as Key] : []),
    [back, from],
  ];
}

/** Standing still is not quite still: he breathes. */
export const hold = (pose: Values): Key[] => [
  [0, { work: 0.8, ...pose }],
  [
    0.45,
    {
      ...pose,
      chest: (pose.chest ?? 0) - 0.8,
      shrug: (pose.shrug ?? 0) + 1,
      work: 1,
    },
  ],
];

/** Smooth curves through the keys, round and round, that never overshoot. */
export function play(keys: Key[], base: Values = {}) {
  const all = filled([
    [keys[0][0], { ...base, ...keys[0][1] }],
    ...keys.slice(1),
  ]);
  for (const [, values] of all)
    for (const name of Object.keys(values) as (keyof Values)[])
      if (Number.isNaN(values[name]))
        values[name] =
          base[name] ??
          base[name.replace(/_[lr]$/, '') as Field] ??
          NEUTRAL[name.replace(/_[lr]$/, '') as Field];
  const names = [...new Set(all.flatMap(([, values]) => Object.keys(values)))];
  const count = all.length;
  const curves = names.map((name) => {
    const field = name as keyof Values;
    const plain = name.replace(/_[lr]$/, '') as Field;
    const at = (i: number) => {
      const values = all[((i % count) + count) % count][1];
      return values[field] ?? values[plain] ?? NEUTRAL[plain];
    };
    const time = (i: number) =>
      all[((i % count) + count) % count][0] + Math.floor(i / count);
    const slope = (i: number) => (at(i + 1) - at(i)) / (time(i + 1) - time(i));
    const tangents = all.map((_, i) => {
      const [before, after] = [slope(i - 1), slope(i)];
      return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
    });
    return (t: number) => {
      let i = count - 1;
      while (i > 0 && all[i][0] > t) i -= 1;
      const length = time(i + 1) - time(i);
      const u = (t - time(i)) / length;
      const [u2, u3] = [u * u, u * u * u];
      return (
        (2 * u3 - 3 * u2 + 1) * at(i) +
        (u3 - 2 * u2 + u) * length * tangents[i] +
        (3 * u2 - 2 * u3) * at(i + 1) +
        (u3 - u2) * length * tangents[(i + 1) % count]
      );
    };
  });
  return (t: number): Values =>
    Object.fromEntries(names.map((name, i) => [name, curves[i](t)]));
}
