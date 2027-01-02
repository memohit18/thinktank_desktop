import {
  add,
  ANKLE,
  band,
  bar,
  bench,
  block,
  COLORS,
  disc,
  dumbbell,
  FLOOR,
  front,
  kettlebell,
  keys,
  leanOf,
  mix,
  rep,
  shadow,
  side,
  toward,
  type Joints,
  type Leg,
  type Movement,
  type Point,
  type SidePose,
} from './figure';
import {
  barbell,
  both,
  flat,
  hold,
  onToes,
  reps,
  standing,
  wall,
} from './poses';

/** Hips back and down, heels on the floor. */
export const squat = (
  k: number,
  pose: Partial<SidePose> & Pick<SidePose, 'arms'>,
) =>
  standing({
    hip: mix([172, 187], [136, 249], k),
    lean: mix(2, 38, k),
    head: mix(0, -30, k),
    legs: [flat(170)],
    ...pose,
  });

const atChest: SidePose['arms'] = ({ spine }) => [spine(44, 27)];

/** Down on one knee and up again, with a step before and after. */
const lunge = (direction: 1 | -1, pose: Partial<SidePose> = {}): Movement => ({
  seconds: 6,
  draw: (time) => {
    const isSecond = time >= 0.5;
    const t = (time * 2) % 1;
    const step = keys(t, [
      [0, 0],
      [0.04, 0],
      [0.26, 1],
      [0.7, 1],
      [0.94, 0],
      [1, 0],
    ]);
    const down = keys(t, [
      [0, 0],
      [0.18, 0],
      [0.44, 1],
      [0.54, 1],
      [0.8, 0],
      [1, 0],
    ]);
    const lift = Math.sin(step * Math.PI) * 12;
    const home = direction === 1 ? 118 : 218;
    const away = direction === 1 ? 232 : 100;
    const x = mix(home, away, step);
    const moving: Leg =
      direction === 1
        ? { at: [x, ANKLE - lift] }
        : { at: [x, ANKLE - lift - step * 10], toe: step * 38 };
    const staying: Leg =
      direction === 1
        ? { at: [home - step * 2, ANKLE - step * 11], toe: step * 38 }
        : flat(home);
    const middle = direction === 1 ? 172 : 160;
    return side({
      hip: [mix(home, middle, step), mix(mix(187, 203, step), 241, down)],
      lean: 4,
      head: -3,
      arms: ({ spine }) => [spine(14, 12)],
      legs: isSecond ? [staying, moving] : [moving, staying],
      behind: shadow(170, 98),
      ...pose,
    });
  },
});

/** Hips far back, legs almost straight, the weight close to the legs. */
const romanianDeadlift = (hold: Partial<SidePose>) =>
  reps(
    (k) =>
      standing({
        hip: mix([168, 187], [130, 199], k),
        lean: mix(1, 76, k),
        head: mix(0, -34, k),
        legs: [flat(164)],
        arms: ({ shoulder }) => [
          [mix(shoulder[0] + 10, 186, k), shoulder[1] + 75],
        ],
        ...hold,
      }),
    { seconds: 3.8 },
  );

const bridge = (isSingle: boolean) =>
  reps((k) => {
    const shoulder: Point = [104, 301];
    const angle = mix(0, 24, k);
    const hip = toward(shoulder, 90 + angle, 63);
    return side({
      hip,
      lean: leanOf(hip, shoulder),
      head: angle,
      arms: [[181, 311]],
      legs: [
        flat(224),
        isSingle
          ? { upper: mix(118, 113, k), lower: mix(118, 113, k), toe: 10 }
          : flat(229),
      ],
      behind: shadow(165, 112),
    });
  });

const dumbbellsDown: Partial<SidePose> = {
  arms: ({ shoulder }) => [add(shoulder, 2, 76)],
  hold: ({ end }) => dumbbell(end),
};

export const LOWER_BODY: Record<string, Movement> = {
  'Bodyweight Squats': reps((k) =>
    squat(k, {
      arms: ({ shoulder }) => [
        mix(add(shoulder, 6, 76), add(shoulder, 74, 8), k),
      ],
    }),
  ),
  'Jump Squats': {
    seconds: 2.4,
    draw: (time) => {
      const hip = keys(time, [
        [0, [148, 250]],
        [0.1, [148, 250]],
        [0.3, [177, 177]],
        [0.45, [177, 147]],
        [0.6, [176, 181]],
        [0.8, [148, 250]],
        [1, [148, 250]],
      ]);
      const lift = keys(time, [
        [0, 0],
        [0.22, 0],
        [0.3, 10],
        [0.45, 40],
        [0.6, 8],
        [0.66, 0],
        [1, 0],
      ]);
      const toe = keys(time, [
        [0, 0],
        [0.2, 0],
        [0.3, 42],
        [0.45, 40],
        [0.6, 20],
        [0.67, 0],
        [1, 0],
      ]);
      const low = keys(time, [
        [0, 1],
        [0.1, 1],
        [0.3, 0],
        [0.6, 0],
        [0.8, 1],
        [1, 1],
      ]);
      return side({
        hip,
        lean: mix(4, 38, low),
        arms: ({ shoulder }) => [
          mix(add(shoulder, -14, 66), add(shoulder, 38, 22), low),
        ],
        legs: [{ at: [176 + toe * 0.1, ANKLE - lift], toe }],
        behind: shadow(186, 58 - lift * 0.5),
      });
    },
  },
  Lunges: lunge(1),
  'Reverse Lunges': lunge(-1),
  'Dumbbell Lunges': lunge(1, dumbbellsDown),
  'Split Squats': reps(
    (k) =>
      side({
        hip: [168, mix(200, 241, k)],
        lean: 5,
        head: -4,
        arms: ({ spine }) => [spine(14, 12)],
        legs: [flat(222), { at: [104, 295], toe: 38 }],
        behind: shadow(170, 98),
      }),
    { seconds: 3.6 },
  ),
  'Bulgarian Split Squats': reps(
    (k) =>
      side({
        hip: [mix(168, 160, k), mix(194, 240, k)],
        lean: mix(6, 14, k),
        head: -6,
        arms: ({ spine }) => [spine(14, 12)],
        legs: [flat(200), { at: [80, 247], toe: 104 }],
        behind: shadow(150, 118) + bench(22, 104),
      }),
    { seconds: 3.6 },
  ),
  'Step Ups': {
    seconds: 4.4,
    draw: (time) => {
      const up = keys(time, [
        [0, 0],
        [0.24, 0],
        [0.44, 1],
        [0.56, 1],
        [0.76, 0],
        [1, 0],
      ]);
      const near = keys(time, [
        [0, 0],
        [0.04, 0],
        [0.2, 1],
        [0.8, 1],
        [0.96, 0],
        [1, 0],
      ]);
      const boxTop = 272;
      const arc = (k: number, from: Point, to: Point): Point =>
        add(mix(from, to, k), 0, -Math.sin(k * Math.PI) * 16);
      return side({
        hip: mix(mix([128, 187], [134, 189], near), [206, 142], up),
        lean: mix(mix(2, 10, near), 2, up),
        head: -3,
        arms: ({ spine }) => [spine(14, 12)],
        legs: [
          { at: arc(near, [126, ANKLE], [204, boxTop - 12]) },
          { at: arc(up, [132, ANKLE], [212, boxTop - 12]) },
        ],
        behind: shadow(180, 100) + block(184, boxTop, 84),
      });
    },
  },
  'Glute Bridges': bridge(false),
  'Single Leg Glute Bridges': bridge(true),
  'Barbell Hip Thrusts': reps((k) => {
    const shoulder: Point = [116, mix(252, 246, k)];
    const hip = mix([168, 288], [179, 248], k);
    const lean = leanOf(hip, shoulder);
    return side({
      hip: add(
        shoulder,
        -Math.sin((lean * Math.PI) / 180) * 63,
        Math.cos((lean * Math.PI) / 180) * 63,
      ),
      lean,
      head: mix(30, 40, k),
      arms: ({ spine }) => [spine(4, 24)],
      legs: [flat(238)],
      behind: shadow(165, 118) + bench(52, 122, 276),
      front: barbell(24),
    });
  }),
  'Calf Raises': reps((k) => {
    const foot = onToes(166, mix(0, 34, k));
    return standing({
      hip: add(foot.at, 1, -119),
      lean: 1,
      legs: [foot, { ...foot, at: add(foot.at, 3, 0) }],
      arms: [
        [246, 150 - k * 3],
        [246, 146 - k * 3],
      ],
      behind: wall(262),
    });
  }),
  'Wall Sit': hold((breath) =>
    side({
      hip: [115, 246],
      lean: 0,
      arms: [[157, 233 + breath * 0.5]],
      legs: [flat(175)],
      behind: shadow(168, 80) + wall(88, 110),
    }),
  ),
  'Goblet Squats': reps((k) =>
    squat(k, {
      arms: atChest,
      front: ({ arms }) => dumbbell(add(arms[0].end, 6, 6), 90 + k * 20),
    }),
  ),
  'Kettlebell Goblet Squats': reps((k) =>
    squat(k, {
      arms: atChest,
      front: ({ arms }) => kettlebell(arms[0].end),
    }),
  ),
  'Barbell Squats': reps((k) => {
    const lean = mix(4, 42, k);
    return squat(k, {
      lean,
      // The hands hold the bar on the upper back the whole time.
      arms: both({ upper: -16 - lean, lower: 166 - lean }),
      middle: ({ shoulder }) => disc(add(shoulder, -13, -7), 22),
    });
  }),
  'Resistance Band Squats': reps((k) =>
    squat(k, {
      arms: ({ spine }) => [spine(62, 20)],
      middle: ({ arms }: Joints) => band([180, FLOOR - 3], arms[0].end),
    }),
  ),
  'Romanian Deadlifts': romanianDeadlift({ front: barbell() }),
  'Dumbbell Romanian Deadlifts': romanianDeadlift({
    hold: ({ end }) => disc(end, 12),
  }),
  'Kettlebell Deadlifts': reps((k) =>
    standing({
      hip: mix([168, 187], [128, 236], k),
      lean: mix(1, 60, k),
      head: mix(0, -34, k),
      legs: [flat(164)],
      arms: ({ shoulder }) => [add(shoulder, mix(10, -3, k), 75)],
      front: ({ arms }) => kettlebell(arms[0].end),
    }),
  ),
  'Resistance Band Lateral Walks': {
    seconds: 4.8,
    draw: (time) => {
      const right = keys(time, [
        [0, 192],
        [0.03, 192],
        [0.2, 232],
        [0.72, 232],
        [0.92, 192],
        [1, 192],
      ]);
      const left = keys(time, [
        [0, 128],
        [0.25, 128],
        [0.45, 168],
        [0.5, 168],
        [0.7, 128],
        [1, 128],
      ]);
      const lift = (from: number, to: number) =>
        time > from && time < to
          ? Math.sin(((time - from) / (to - from)) * Math.PI) * 9
          : 0;
      const x = (left + right) / 2;
      return front({
        hip: [x, 207],
        arms: [
          [x - 7, 166],
          [x + 7, 166],
        ],
        legs: [
          { at: [left, ANKLE - lift(0.25, 0.45) - lift(0.5, 0.7)] },
          { at: [right, ANKLE - lift(0.03, 0.2) - lift(0.72, 0.92)] },
        ],
        behind: shadow(x, 70),
        middle: ({ legs }) =>
          bar(
            add(mix(legs[0].mid, [x - 11, 207], 0.16), -7, 0),
            add(mix(legs[1].mid, [x + 11, 207], 0.16), 7, 0),
            11,
            COLORS.band,
          ),
      });
    },
  },
};

/** Squat down, then up and press. */
export const THRUSTER: Movement = {
  seconds: 3.2,
  draw: (time) => {
    const k = 1 - rep(time);
    const low = keys(k, [
      [0, 0],
      [0.55, 0],
      [1, 1],
    ]);
    const up = keys(k, [
      [0, 1],
      [0.5, 0],
      [1, 0],
    ]);
    return squat(low, {
      arms: ({ shoulder }) => [
        mix(add(shoulder, 20, -4), add(shoulder, 4, -77), up),
      ],
      hold: ({ end }) => dumbbell(end),
    });
  },
};
