import {
  add,
  ANKLE,
  bar,
  COLORS,
  FLOOR,
  front,
  kettlebell,
  keys,
  line,
  mix,
  shadow,
  side,
  toward,
  type Drawing,
  type Leg,
  type Movement,
  type Point,
} from './figure';
import { THRUSTER } from './lowerBody';
import {
  BAR,
  flat,
  hold,
  onBack,
  pullUpStand,
  reps,
  straightBody,
  swing,
} from './poses';
import { onDipBars } from './upperBody';

/** Hanging still from the bar while the legs come up. */
const hangingRaise = (draw: (k: number) => Leg) =>
  reps((k) =>
    side({
      hip: [mix(180, 172, k), 178],
      lean: mix(2, -7, k),
      head: 0,
      arms: [BAR],
      legs: [draw(k)],
      behind: pullUpStand(),
    }),
  );

/** On a bench that goes down toward the head, feet behind the rollers. */
const DECLINE = -110;
const declineBench = (() => {
  const hip: Point = [186, 226];
  const down = toward(hip, -90 + 20, 1);
  const x = down[0] - hip[0];
  const y = down[1] - hip[1];
  const pad = (distance: number): Point => [
    hip[0] + x * distance + 8,
    hip[1] + y * distance + 23,
  ];
  return {
    hip,
    svg:
      shadow(180, 118) +
      bar(pad(20), [pad(20)[0], FLOOR], 7) +
      bar(pad(96), [pad(96)[0], FLOOR], 7) +
      bar(pad(-40), [262, 286], 7) +
      bar(pad(122), pad(-40), 16, COLORS.dark),
  };
})();
const onDecline = (to: number) =>
  reps((k) =>
    side({
      hip: declineBench.hip,
      lean: mix(DECLINE, to, k),
      head: mix(6, 22, k),
      arms: ({ spine }) => [spine(44, 17), spine(48, 19)],
      legs: [{ at: [268, 262], toe: -10 }],
      behind: declineBench.svg,
      front:
        bar([262, 286], [286, 250], 5) +
        bar([284, 252], [284, 252], 15, COLORS.dark),
    }),
  );

/** Two sides in one loop: k is how far, and which side moves. */
const alternate = (
  seconds: number,
  draw: (near: number, far: number) => Drawing,
): Movement => ({
  seconds,
  draw: (time) => {
    const t = (time * 2) % 1;
    const k = keys(t, [
      [0, 0],
      [0.06, 0],
      [0.44, 1],
      [0.56, 1],
      [0.94, 0],
      [1, 0],
    ]);
    return time < 0.5 ? draw(k, 0) : draw(0, k);
  },
});

const besideHead = ({ spine }: { spine: (a: number, f: number) => Point }) => [
  spine(92, 8),
];

/* On the treadmill. */

/** Feet per step cycle: how far back on the belt, for which part of it. */
const WALK = { length: 74, ground: 0.6, lift: 13, back: 0, bob: 1.5 };
const RUN = { length: 84, ground: 0.4, lift: 22, back: 22, bob: 5 };

function treadmill(
  slope: number,
  seconds: number,
  cycles: number,
  /** 0 walks, 1 runs. */
  paceAt: (time: number) => number,
): Movement {
  const tilt = Math.tan((slope * Math.PI) / 180);
  const deck = (x: number) => 292 - (x - 165) * tilt;
  const gait = (time: number) => {
    const k = paceAt(time);
    return {
      k,
      length: mix(WALK.length, RUN.length, k),
      ground: mix(WALK.ground, RUN.ground, k),
      lift: mix(WALK.lift, RUN.lift, k),
      back: mix(WALK.back, RUN.back, k),
      bob: mix(WALK.bob, RUN.bob, k),
    };
  };
  // The belt goes as fast as the foot that stands on it.
  const travel = (time: number) => {
    let sum = 0;
    for (let i = 0; i < 48; i += 1) {
      const { length, ground } = gait((time * (i + 0.5)) / 48);
      sum += length / ground;
    }
    return (sum / 48) * time * cycles;
  };
  const total = travel(1);
  const gap = total / Math.round(total / 31);
  return {
    seconds,
    around: [
      [46, 300],
      [306, 126],
    ],
    draw: (time) => {
      const { k, length, ground, lift, back, bob } = gait(time);
      const phase = time * cycles;
      const foot = (at: number): Leg => {
        const q = ((at % 1) + 1) % 1;
        const front = 163 + length / 2;
        const end = 163 - length / 2;
        if (q < ground) {
          const part = q / ground;
          const x = mix(front, end, part);
          const heel = part > 0.7 ? ((part - 0.7) / 0.3) * 30 : 0;
          const toes = part < 0.12 ? (1 - part / 0.12) * -12 * (1 - k) : 0;
          return {
            at: [x + heel * 0.1, deck(x) - 12 - heel * 0.36],
            toe: heel + toes - slope,
          };
        }
        const part = (q - ground) / (1 - ground);
        const eased = part * part * (3 - 2 * part);
        const x = mix(end, front, eased);
        return {
          at: [
            x + 3 * (1 - part),
            deck(x) -
              12 -
              Math.sin(part * Math.PI) * lift -
              Math.sin(Math.min(1, part * 1.5) * Math.PI) * back -
              10.8 * (1 - part),
          ],
          toe:
            mix(30, -12 * (1 - k), eased) +
            Math.sin(part * Math.PI) * 30 * k -
            slope,
        };
      };
      const armSwing = Math.cos(phase * 2 * Math.PI);
      const hand = (shoulder: Point, by: number): Point =>
        add(
          shoulder,
          12 + by * mix(24, 30, k),
          mix(57, 44, k) - Math.abs(by) * 5 - Math.max(0, by) * 16,
        );
      const marks = Array.from({ length: Math.ceil(216 / gap) + 1 }, (_, i) => {
        const x = 272 - (i * gap + (travel(time) % gap));
        return x > 58 && x < 272
          ? line([x, deck(x) + 3], [x - 7, deck(x - 7) + 3], 3, '#b9ac9f')
          : '';
      }).join('');
      return side({
        hip: [
          163,
          deck(163) - 125 + mix(0, 4, k) - Math.cos(phase * 4 * Math.PI) * bob,
        ],
        lean: 5 + slope * 0.5 + k * 4,
        head: -6,
        arms: ({ shoulder }) => [
          hand(shoulder, -armSwing),
          hand(shoulder, armSwing),
        ],
        legs: [foot(phase), foot(phase + 0.5)],
        behind:
          shadow(170, 136) +
          bar([66, FLOOR], [66, deck(66) + 10], 8, COLORS.dark) +
          bar([272, FLOOR], [276, deck(276) + 10], 10, COLORS.dark) +
          bar([52, deck(52) + 9], [284, deck(284) + 9], 15, COLORS.dark) +
          marks +
          bar([284, deck(284)], [300, 150], 9) +
          bar([300, 150], [272, 154], 8) +
          bar([294, 126], [304, 150], 12, COLORS.dark),
      });
    },
  };
}

export const CORE_AND_CARDIO: Record<string, Movement> = {
  Plank: hold((breath) =>
    straightBody([54, 293], 272 + breath * 0.3, {
      head: -12,
      arms: ({ shoulder }) => [
        [shoulder[0] + 37, 311],
        [shoulder[0] + 41, 309],
      ],
      behind: shadow(165, 130),
    }),
  ),
  'Side Plank': hold((breath) => {
    // Seen from the front, turned onto one side. One forearm carries it.
    const hip: Point = [158, 262 + breath * 0.3];
    return front({
      hip,
      turn: 74,
      ground: shadow(165, 128),
      arms: [add(hip, -24, -10), { upper: 76, lower: 162 }],
      legs: [{ at: add(hip, -8, 111) }, { at: add(hip, 8, 111) }],
    });
  }),
  'Leg Raises': reps(
    (k) => {
      const angle = mix(94, 176, k);
      return onBack({
        hip: [172, 301],
        arms: [[186, 311]],
        legs: [{ upper: angle, lower: angle, toe: 12 }],
        behind: shadow(190, 138),
      });
    },
    { seconds: 3.8 },
  ),
  Crunches: reps((k) =>
    onBack({ lean: mix(-90, -70, k), head: mix(4, 16, k), arms: besideHead }),
  ),
  'Bicycle Crunches': {
    seconds: 2.8,
    draw: (time) => {
      const k = (1 - Math.cos(time * 2 * Math.PI)) / 2;
      const leg = (part: number): Leg => ({
        upper: mix(106, 174, part),
        lower: mix(102, 72, part),
        toe: 14,
      });
      return onBack({
        hip: [172, 300],
        lean: -62,
        head: 14,
        arms: ({ spine }) => [spine(94, 4 + k * 8), spine(94, 12 - k * 8)],
        legs: [leg(1 - k), leg(k)],
        behind: shadow(175, 120),
      });
    },
  },
  'Russian Twists': {
    seconds: 3.2,
    draw: (time) => {
      // Beside the hip, over the legs, and down on the other side.
      const turn = Math.cos(time * 2 * Math.PI);
      const hand = keys(Math.abs(turn), [
        [0, [178, 228]],
        [1, [148, 297]],
      ]);
      return onBack({
        hip: [140, 300],
        lean: -28,
        head: 20,
        arms: [hand],
        areArmsBehindLegs: turn < 0,
        legs: [flat(222)],
        behind: shadow(165, 100),
      });
    },
  },
  'Dead Bug': alternate(5, (near, far) =>
    onBack({
      hip: [176, 301],
      arms: [
        swing([180, 180], [262, 266], near),
        swing([180, 180], [262, 266], far),
      ],
      legs: [
        { upper: mix(180, 99, far), lower: mix(90, 96, far), toe: 8 },
        { upper: mix(180, 99, near), lower: mix(90, 96, near), toe: 8 },
      ],
      behind: shadow(175, 140),
    }),
  ),
  'Bird Dog': alternate(5, (near, far) => {
    const hip: Point = [134, 241];
    const leg = (k: number): Leg => ({
      upper: mix(0, -88, k),
      lower: mix(-90, -90, k),
      toe: mix(62, 15, k),
    });
    return side({
      hip,
      lean: 86,
      head: -14,
      arms: [swing([-12, 12], [94, 94], near), swing([-12, 12], [94, 94], far)],
      legs: [leg(far), leg(near)],
      behind: shadow(165, 112),
    });
  }),
  'Hanging Knee Raises': hangingRaise((k) => ({
    upper: mix(4, 112, k),
    lower: mix(-8, 14, k),
    toe: 14,
  })),
  'Hanging Leg Raises': hangingRaise((k) => ({
    upper: mix(2, 94, k),
    lower: mix(-4, 92, k),
    toe: 14,
  })),
  'Dip Bar Knee Raises': reps((k) =>
    onDipBars([177, 112], mix(2, -4, k), [
      { upper: mix(4, 104, k), lower: mix(-12, 8, k), toe: 24 },
    ]),
  ),
  'Decline Sit Ups': onDecline(-12),
  'Decline Crunches': onDecline(-91),

  // Full body
  'Mountain Climbers': {
    seconds: 1.3,
    draw: (time) => {
      const k = (1 - Math.cos(time * 2 * Math.PI)) / 2;
      // The knee comes to the chest and the foot stays just off the floor.
      const leg = (part: number): Leg => ({
        upper: mix(-66.5, 48, part),
        lower: mix(-66.5, -78, part) - Math.sin(part * Math.PI) * 32,
        toe: 15 + part * 15,
      });
      return side({
        hip: [160, 245],
        lean: 84,
        head: -18,
        arms: [[225, 312]],
        legs: [leg(k), leg(1 - k)],
        behind: shadow(165, 130),
      });
    },
  },
  Burpees: {
    seconds: 4.4,
    draw: (time) => {
      // Stand, hands down, feet back, feet forward, jump.
      const hip = keys(time, [
        [0, [184, 187]],
        [0.04, [184, 187]],
        [0.2, [152, 250]],
        [0.25, [152, 250]],
        [0.31, [158, 242]],
        [0.38, [164, 255]],
        [0.48, [164, 255]],
        [0.54, [158, 242]],
        [0.6, [152, 250]],
        [0.64, [152, 250]],
        [0.76, [184, 181]],
        [0.84, [184, 150]],
        [0.92, [184, 184]],
        [1, [184, 187]],
      ]);
      const lean = keys(time, [
        [0, 2],
        [0.04, 2],
        [0.2, 74],
        [0.25, 74],
        [0.31, 82],
        [0.38, 73],
        [0.48, 73],
        [0.54, 82],
        [0.6, 74],
        [0.64, 74],
        [0.76, 4],
        [1, 2],
      ]);
      const foot = keys(time, [
        [0, [184, ANKLE]],
        [0.25, [184, ANKLE]],
        [0.38, [50, 293]],
        [0.48, [50, 293]],
        [0.6, [184, ANKLE]],
        [0.72, [184, ANKLE]],
        [0.84, [186, 268]],
        [0.92, [184, ANKLE]],
        [1, [184, ANKLE]],
      ]);
      const toe = keys(time, [
        [0, 0],
        [0.25, 0],
        [0.38, 82],
        [0.48, 82],
        [0.6, 0],
        [0.72, 0],
        [0.8, 40],
        [0.88, 20],
        [0.92, 0],
        [1, 0],
      ]);
      const onFloor = keys(time, [
        [0, 0],
        [0.09, 0],
        [0.2, 1],
        [0.59, 1],
        [0.68, 0],
        [1, 0],
      ]);
      const hop =
        foot[1] > 293 && foot[1] < ANKLE && foot[0] < 184
          ? Math.sin(((184 - foot[0]) / 134) * Math.PI) * 14
          : 0;
      const up = keys(time, [
        [0, 0],
        [0.68, 0],
        [0.82, 1],
        [0.86, 1],
        [0.97, 0],
        [1, 0],
      ]);
      return side({
        hip,
        lean,
        head: -lean * 0.4,
        arms: ({ shoulder }) => [
          mix(
            // In front of the body, so the elbows do not flip.
            add(
              mix(add(shoulder, 8, 74), add(shoulder, 12, -76), up),
              Math.sin(up * Math.PI) * 52,
              0,
            ),
            [226, 312],
            onFloor,
          ),
        ],
        legs: [{ at: add(foot, 0, -hop), toe }],
        behind: shadow(mix(194, 165, onFloor), mix(54, 120, onFloor)),
      });
    },
  },
  'Jumping Jacks': {
    seconds: 1.5,
    draw: (time) => {
      const k = (1 - Math.cos(time * 2 * Math.PI)) / 2;
      const hop = Math.abs(Math.sin(time * 2 * Math.PI)) * 9;
      return front({
        hip: [170, mix(194, 206, k) - hop],
        arms: [swing([12, 8], [158, 168], k), swing([12, 8], [158, 168], k)],
        legs: [
          { at: [mix(160, 112, k), ANKLE - hop] },
          { at: [mix(180, 228, k), ANKLE - hop] },
        ],
        behind: shadow(170, mix(44, 84, k)),
      });
    },
  },
  'High Knees': {
    seconds: 0.9,
    draw: (time) => {
      const wave = Math.sin(time * 2 * Math.PI);
      const leg = (by: number): Leg => {
        const k = Math.max(0, by);
        return k
          ? { at: mix([172, ANKLE - 4], [202, 236], k), toe: 12 + 12 * k }
          : { at: [172, ANKLE - 4 * (1 + by)], toe: 12 * (1 + by) };
      };
      const hand = (shoulder: Point, by: number) =>
        add(shoulder, 14 + by * 26, 46 - Math.max(0, by) * 26);
      return side({
        hip: [170, 187 - Math.abs(wave) * 2],
        lean: 2,
        arms: ({ shoulder }) => [hand(shoulder, -wave), hand(shoulder, wave)],
        legs: [leg(wave), leg(-wave)],
        behind: shadow(182, 54),
      });
    },
  },
  'Dumbbell Thrusters': THRUSTER,
  'Kettlebell Swings': {
    seconds: 2.2,
    draw: (time) => {
      const k = (1 - Math.cos(time * 2 * Math.PI)) / 2;
      const hip = mix([132, 211], [168, 187], k);
      return side({
        hip,
        lean: mix(64, 0, k),
        head: mix(-34, 0, k),
        arms: [{ upper: mix(-32, 84, k), lower: mix(-32, 84, k) }],
        legs: [flat(162)],
        behind: shadow(174, 56),
        front: ({ arms }) => kettlebell(arms[0].end, mix(32, -84, k)),
      });
    },
  },

  // Cardio
  'Treadmill Brisk Walk': treadmill(0, 1.05, 1, () => 0),
  'Treadmill Incline Walk': treadmill(8, 1.25, 1, () => 0),
  'Treadmill Easy Jog': treadmill(0, 0.8, 1, () => 1),
  'Treadmill Run Walk Intervals': treadmill(0, 9, 10, (time) =>
    keys(time, [
      [0, 0],
      [0.42, 0],
      [0.52, 1],
      [0.9, 1],
      [1, 0],
    ]),
  ),
};
