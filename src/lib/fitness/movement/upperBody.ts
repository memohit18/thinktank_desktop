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
  LEG,
  mix,
  reach,
  shadow,
  side,
  SPINE,
  toward,
  type FrontPose,
  type Joints,
  type Movement,
  type Point,
} from './figure';
import {
  alongHand,
  BAR,
  barbell,
  both,
  facing,
  flat,
  hinged,
  hold,
  join,
  longBar,
  onBack,
  onBench,
  plate,
  posts,
  pullUpStand,
  reps,
  standing,
  straightBody,
  swing,
  wideBar,
} from './poses';

const HAND_ON_FLOOR = 312;
const FEET: Point = [50, 293];

const pushUp = (hand: number, lowest = 289) =>
  reps((k) =>
    straightBody(FEET, mix(237, lowest, k), {
      arms: [[hand, HAND_ON_FLOOR]],
      behind: shadow(165, 130),
    }),
  );

/** Coming toward us, where the width of the hands shows. */
const pushUpFromFront = (hands: number, highest: number, lowest: number) =>
  reps((k) => {
    const hip: Point = [170, mix(highest, lowest, k) + 24];
    const feet: Point = [170, 303];
    return front({
      hip,
      trunk: 24,
      isHeadOn: true,
      headOffset: [0, mix(-20, -12, k)],
      arms: [
        [170 - hands, HAND_ON_FLOOR],
        [170 + hands, HAND_ON_FLOOR],
      ],
      legs: [
        { at: feet, knee: feet },
        { at: feet, knee: feet },
      ],
      behind: shadow(170, hands + 46),
    });
  });

const press = (k: number) => both(swing([72, 180], [180, 180], k));
const inclineBench =
  shadow(170, 100) +
  bar([150, 268], [150, FLOOR], 6) +
  bar([222, 272], [222, FLOOR], 6) +
  bar([168, 272], [230, 272], 16, COLORS.dark) +
  bar([166, 264], [90, 200], 16, COLORS.dark);

const fromPost = (y: number, x: number) => (joints: Joints) =>
  joints.arms.map(({ end }) => band([x, y], end)).join('');
const post = (x: number) => bar([x, 110], [x, FLOOR], 9);

/** From above on the floor or a bench, so the arms open to the sides. */
const fromAbove = {
  hip: [170, 190] as Point,
  legs: [{ at: [158, 301] }, { at: [182, 301] }] as FrontPose['legs'],
};

const hangFromFront = (
  shoulderY: number,
  grip: number,
  extra: { behind?: string } = {},
) =>
  front({
    hip: [170, shoulderY + 60],
    elbow: -1,
    arms: [
      [170 - grip, 52],
      [170 + grip, 52],
    ],
    legs: [{ at: [161, shoulderY + 171] }, { at: [179, shoulderY + 171] }],
    behind: posts + (extra.behind ?? ''),
    middle: wideBar,
  });

const DIP_BAR = 196;
const dipBar = bar([118, DIP_BAR], [232, DIP_BAR], 7);
const dipStand =
  shadow(175, 78) +
  bar([126, DIP_BAR], [126, FLOOR], 8) +
  bar([224, DIP_BAR], [224, FLOOR], 8);
/** Between the dip bars, with the hands on them. */
export const onDipBars = (
  shoulder: Point,
  lean: number,
  legs: Parameters<typeof side>[0]['legs'],
) => {
  const [x, y] = toward(shoulder, -lean, SPINE);
  return side({
    hip: [x, y],
    lean,
    head: -lean * 0.6,
    arms: [[178, DIP_BAR - 8]],
    legs,
    behind: dipStand,
    middle: dipBar,
  });
};
const dip = (lean: number) =>
  reps((k) => {
    const tucked = { upper: 8, lower: -82, toe: -50 };
    return onDipBars(
      [mix(176, 176 + lean * 0.5, k), mix(112, 152, k)],
      mix(lean * 0.3, lean, k),
      [tucked],
    );
  });

const row =
  (k: number) =>
  (shoulder: Point): Point =>
    mix(add(shoulder, 2, 76), [162, 196], k);

const curl = (k: number, to = 142) => both(swing([2, 6], [10, to], k));
const underFeet = (x: number) => (joints: Joints) =>
  joints.arms.map(({ end }) => band([x, FLOOR - 3], end)).join('');

const overhead = (k: number) => both(swing([176, 306], [178, 180], k));

const frontPress = (k: number) => both(swing([46, 172], [168, 180], k));

export const UPPER_BODY: Record<string, Movement> = {
  // Chest
  'Push Ups': pushUp(226),
  'Incline Push Ups': reps(
    (k) =>
      straightBody([66, 293], mix(180, 231, k), {
        arms: [[228, 256]],
        behind: shadow(170, 130) + bench(196, 298),
      }),
    { around: [[296, 290]] },
  ),
  'Decline Push Ups': reps(
    (k) =>
      straightBody([66, 226], mix(238, 278, k), {
        arms: [[238, HAND_ON_FLOOR]],
        head: -25,
        behind: shadow(165, 130) + bench(26, 100, 260),
      }),
    { around: [[28, 290]] },
  ),
  'Knee Push Ups': reps((k) => {
    const knee: Point = [104, 306];
    const shoulderY = mix(237, 288, k);
    const length = SPINE + 62;
    const shoulder: Point = [
      knee[0] + Math.sqrt(length ** 2 - (knee[1] - shoulderY) ** 2),
      shoulderY,
    ];
    const hip = mix(shoulder, knee, SPINE / length);
    const upper =
      (Math.atan2(knee[0] - hip[0], knee[1] - hip[1]) * 180) / Math.PI;
    return side({
      hip,
      lean: leanOf(hip, shoulder),
      head: -18,
      arms: [[222, HAND_ON_FLOOR]],
      legs: [{ upper, lower: -112, toe: 40 }],
      behind: shadow(160, 110),
    });
  }),
  'Wide Push Ups': pushUpFromFront(62, 250, 276),
  'Diamond Push Ups': pushUpFromFront(8, 242, 276),
  'Dumbbell Floor Press': reps((k) =>
    onBack({ arms: both(swing([79, 180], [180, 180], k)), hold: plate(12) }),
  ),
  'Dumbbell Bench Press': reps((k) =>
    onBench({ arms: press(k), hold: plate(12) }),
  ),
  'Barbell Bench Press': reps((k) =>
    onBench({ arms: press(k), front: barbell() }),
  ),
  'Incline Dumbbell Press': reps((k) =>
    side({
      hip: [184, 248],
      lean: -50,
      head: 24,
      arms: both(swing([50, 180], [180, 180], k)),
      legs: [flat(246)],
      hold: plate(12),
      behind: inclineBench,
    }),
  ),
  'Dumbbell Flyes': reps(
    (k) =>
      front({
        ...fromAbove,
        // The feet are on the floor, so we look down along the shins.
        legs: [
          { knee: [152, 244], at: [150, 264] },
          { knee: [188, 244], at: [190, 264] },
        ],
        arms: [
          { straight: mix([162, 142], [74, 142], k) },
          { straight: mix([178, 142], [266, 142], k) },
        ],
        hold: ({ end }) => dumbbell(end, 90),
        behind: `<rect x="138" y="66" width="64" height="150" rx="8" fill="${COLORS.dark}" stroke="${COLORS.ink}" stroke-width="2"/>`,
      }),
    { seconds: 3.6 },
  ),
  'Resistance Band Chest Press': reps((k) =>
    standing({
      lean: 5,
      legs: [flat(192), { at: [138, 300], toe: 18 }],
      hip: [164, 192],
      arms: ({ shoulder }) => [
        mix(add(shoulder, 18, 20), add(shoulder, 76, 6), k),
      ],
      behind: join(post(66), fromPost(140, 66)),
    }),
  ),
  'Chest Dips': dip(32),

  // Back
  Superman: reps((k) => {
    const lift = mix(0, 13, k);
    return side({
      hip: [172, 300],
      lean: 90 - lift,
      head: -8,
      arms: both({ upper: 90 + lift * 1.3, lower: 90 + lift * 1.3 }),
      legs: [{ upper: -90 - lift, lower: -90 - lift, toe: 65 }],
      behind: shadow(175, 145),
    });
  }),
  'Reverse Snow Angels': reps(
    (k) =>
      front({
        ...fromAbove,
        isFromBehind: true,
        ground: `<rect x="112" y="52" width="116" height="284" rx="10" fill="${COLORS.band}" stroke="${COLORS.ink}" stroke-width="2"/>`,
        arms: both(swing([14, 10], [166, 172], k)) as never,
      }),
    { seconds: 4 },
  ),
  'Dumbbell Rows': reps((k) =>
    side({
      hip: [150, 192],
      lean: 77,
      head: -22,
      arms: [swing([0, 0], [-72, 6], k), [226, 254]],
      legs: [flat(144), { upper: 14, lower: -88, toe: 30 }],
      behind: shadow(180, 110) + bench(112, 276),
      front: ({ arms }) => dumbbell(arms[0].end),
    }),
  ),
  'Dumbbell Pullover': reps(
    (k) =>
      onBench({
        arms: both(swing([176, 184], [256, 268], k)),
        front: ({ arms }) => {
          const { end, angle } = arms[0];
          return dumbbell(toward(end, angle, 12), 90 - angle);
        },
      }),
    { around: [[48, 250]] },
  ),
  'Barbell Rows': reps((k) =>
    hinged({ arms: ({ shoulder }) => [row(k)(shoulder)], front: barbell() }),
  ),
  'Kettlebell Rows': reps((k) =>
    hinged({
      arms: ({ shoulder }) => [
        mix(add(shoulder, -2, 66), [160, 200], k),
        [168, 236],
      ],
      legs: [flat(146), flat(182)],
      front: ({ arms }) => kettlebell(arms[0].end),
    }),
  ),
  'Pull Ups': reps((k) => hangFromFront(mix(124, 64, k), 40)),
  'Wide Grip Pull Ups': reps((k) => hangFromFront(mix(112, 64, k), 66)),
  'Dead Hang': hold((breath) => hangFromFront(124 + breath * 0.3, 36)),
  'Chin Ups': reps((k) =>
    side({
      hip: [mix(174, 160, k), mix(179, 119, k)],
      lean: mix(3, -4, k),
      head: -4,
      arms: [BAR],
      legs: [{ upper: 6, lower: -30, toe: 25 }],
      behind: pullUpStand(),
    }),
  ),
  'Negative Pull Ups': {
    seconds: 6,
    // Up with the legs, down slowly with the arms.
    draw: (time) => {
      const hipY = keys(time, [
        [0, 121],
        [0.06, 121],
        [0.66, 179],
        [0.78, 179],
        [0.94, 121],
        [1, 121],
      ]);
      const tuck = keys(time, [
        [0, 0],
        [0.03, 0],
        [0.12, 1],
        [0.66, 1],
        [0.76, 0],
        [1, 0],
      ]);
      const hip: Point = [mix(174, 160, (179 - hipY) / 58), hipY];
      return side({
        hip,
        lean: 0,
        head: -4,
        arms: [BAR],
        legs: [
          {
            at: mix([172, 241], add(hip, -50, 62), tuck),
            toe: mix(0, 45, tuck),
          },
        ],
        behind: pullUpStand() + block(146, 253, 72),
      });
    },
  },
  'Resistance Band Rows': reps((k) =>
    standing({
      hip: [140, 190],
      lean: 0,
      legs: [flat(142)],
      arms: ({ shoulder }) => [
        mix(add(shoulder, 76, 8), add(shoulder, 14, 34), k),
      ],
      behind: join(post(292), fromPost(144, 292)),
    }),
  ),
  'Band Pull Aparts': reps((k) =>
    facing({
      arms: [
        { straight: mix([146, 138], [72, 138], k) },
        { straight: mix([194, 138], [268, 138], k) },
      ],
      front: ({ arms }) => band(arms[0].end, arms[1].end),
    }),
  ),

  // Shoulders
  'Pike Push Ups': reps((k) => {
    const ankle: Point = [92, 294];
    const hand: Point = [226, HAND_ON_FLOOR];
    const top = reach(ankle, hand, LEG, SPINE + 76, 1).mid;
    const shoulder = mix(mix(hand, top, 76 / (SPINE + 76)), [226, 264], k);
    const hip = reach(ankle, shoulder, LEG, SPINE, 1).mid;
    return side({
      hip,
      lean: leanOf(hip, shoulder),
      head: 8,
      arms: [hand],
      legs: [{ at: ankle, toe: 42 }],
      behind: shadow(165, 108),
    });
  }),
  'Dumbbell Shoulder Press': reps((k) =>
    facing({ arms: frontPress(k) as never, hold: ({ end }) => dumbbell(end) }),
  ),
  'Arnold Press': reps(
    (k) =>
      facing({
        arms: both(swing([10, 196], [168, 180], k)) as never,
        hold: ({ end }) => dumbbell(end),
      }),
    { seconds: 3.6 },
  ),
  'Lateral Raises': reps((k) =>
    facing({
      arms: both(swing([12, 8], [88, 90], k)) as never,
      hold: plate(11),
    }),
  ),
  'Front Raises': reps((k) =>
    standing({ arms: both(swing([8, 10], [88, 92], k)), hold: plate(12) }),
  ),
  'Rear Delt Flyes': reps((k) =>
    facing({
      hip: [170, 200],
      trunk: 30,
      headOffset: [0, -6],
      arms: both(swing([4, -6], [84, 74], k)) as never,
      hold: plate(11),
    }),
  ),
  'Overhead Press': reps((k) => {
    const y = mix(138, 68, k);
    return facing({
      elbow: -1,
      arms: [
        [130, y],
        [210, y],
      ],
      front: longBar(),
    });
  }),
  'Upright Rows': reps((k) => {
    const y = mix(206, 158, k);
    return facing({
      arms: [
        [152, y],
        [188, y],
      ],
      front: longBar(78, 15),
    });
  }),
  'Resistance Band Shoulder Press': reps((k) =>
    facing({
      arms: frontPress(k) as never,
      front: ({ arms, legs }) =>
        arms
          .map(({ end }, index) => band([legs[index].end[0], FLOOR - 3], end))
          .join(''),
    }),
  ),
  'Kettlebell Clean And Press': {
    seconds: 5,
    draw: (time) => {
      const up = keys(time, [
        [0, 0],
        [0.06, 0],
        [0.26, 1],
        [0.76, 1],
        [0.96, 0],
        [1, 0],
      ]);
      const pressed = keys(time, [
        [0, 0],
        [0.36, 0],
        [0.5, 1],
        [0.56, 1],
        [0.7, 0],
        [1, 0],
      ]);
      const hip = mix([130, 236], [166, 187], up);
      return standing({
        hip,
        lean: mix(60, 1, up),
        head: mix(-34, 0, up),
        legs: [flat(164)],
        arms: ({ shoulder }) => [
          mix(
            mix([182, 279], add(shoulder, 18, 4), up),
            add(shoulder, 6, -76),
            pressed,
          ),
          mix([158, 250], add(shoulder, -4, 74), up),
        ],
        front: ({ arms }) =>
          kettlebell(arms[0].end, mix(mix(0, 28, up), 70, pressed)),
      });
    },
  },

  // Arms
  'Bench Dips': reps(
    (k) =>
      side({
        hip: [mix(143, 148, k), mix(246, 282, k)],
        lean: -4,
        head: 2,
        arms: [[122, 257]],
        legs: [{ at: [246, ANKLE], toe: -14 }],
        behind: shadow(165, 120) + bench(48, 130),
      }),
    { around: [[52, 290]] },
  ),
  'Triceps Dips': dip(6),
  'Negative Dips': {
    seconds: 6,
    draw: (time) => {
      const down = keys(time, [
        [0, 0],
        [0.06, 0],
        [0.66, 1],
        [0.76, 1],
        [0.93, 0],
        [1, 0],
      ]);
      const onFloor = keys(time, [
        [0, 0],
        [0.66, 0],
        [0.74, 1],
        [0.88, 1],
        [0.96, 0],
        [1, 0],
      ]);
      const shoulder: Point = [177, mix(112, 152, down)];
      const hip: Point = [shoulder[0], shoulder[1] + SPINE];
      const hanging = add(hip, -48, 70);
      return onDipBars(shoulder, mix(2, 6, down), [
        { at: mix(hanging, [184, ANKLE], onFloor), toe: mix(38, 0, onFloor) },
      ]);
    },
  },
  'Dip Support Hold': hold((breath) =>
    onDipBars([177, 112 + breath * 0.4], 2, [
      { upper: 6, lower: -30, toe: 30 },
    ]),
  ),
  'Bicep Curls': reps((k) => standing({ arms: curl(k), hold: plate(12) })),
  'Hammer Curls': reps((k) => standing({ arms: curl(k), hold: alongHand })),
  'Barbell Curls': reps((k) => standing({ arms: curl(k), front: barbell() })),
  'Reverse Curls': reps((k) =>
    standing({ arms: curl(k, 128), front: barbell(16) }),
  ),
  'Resistance Band Curls': reps((k) =>
    standing({ arms: curl(k), behind: underFeet(178) }),
  ),
  'Concentration Curls': reps((k) =>
    side({
      hip: [130, 246],
      lean: 42,
      head: -18,
      arms: [swing([8, 10], [8, 140], k), [188, 240]],
      legs: [flat(184), flat(206)],
      hold: undefined,
      behind: shadow(165, 92) + bench(72, 168),
      front: ({ arms }) => disc(arms[0].end, 12),
    }),
  ),
  'Overhead Triceps Extension': reps(
    (k) =>
      standing({
        arms: overhead(k),
        front: ({ arms }) => {
          const { end, angle } = arms[0];
          return dumbbell(toward(end, angle, 12), 90 - angle);
        },
      }),
    { around: [[170, 30]] },
  ),
  'Triceps Kickbacks': reps((k) =>
    hinged({ arms: both(swing([-64, 4], [-64, -68], k)), hold: alongHand }),
  ),
  'Lying Triceps Extension': reps((k) =>
    onBack({
      arms: both(swing([188, 188], [194, 292], k)),
      front: barbell(16),
    }),
  ),
  'Skull Crushers': reps((k) =>
    onBench({
      arms: both(swing([180, 180], [180, 284], k)),
      front: barbell(16),
    }),
  ),
  'Resistance Band Triceps Extension': reps((k) =>
    standing({
      arms: overhead(k),
      behind: ({ arms }) => band([160, FLOOR - 3], [147, 196], arms[0].end),
    }),
  ),
};
