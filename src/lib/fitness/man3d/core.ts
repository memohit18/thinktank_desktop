import type { Gear } from './gear';
import {
  bothSides,
  FLAT,
  GRIP,
  hold,
  LOW,
  move,
  ON_BACK,
  ON_TOES,
  rep,
  straight,
  TALL,
  type Move3d,
  type Values,
} from './move';
import { HANG, pullUpBar, SUPPORT, dipBars } from './upperBody';

const MAT: Gear = { kind: 'mat', z: [-0.85, 0.75] };
const GROUND = 0.012;

// Finger tips beside the head, elbows out. Places from the shoulder.
const BY_HEAD = {
  fk: 0,
  from: 1,
  hx: 0.0,
  hy: 0.17,
  hz: 0.1,
  ex: 1,
  ey: 0.15,
  ez: 0.25,
  fx: -0.55,
  fy: 0.6,
  fz: -0.45,
  px: -0.8,
  py: 0,
  pz: -0.5,
  curl: 12,
} satisfies Values;
const CROSSED = {
  fk: 0,
  from: 1,
  hx: -0.25,
  hy: -0.06,
  hz: 0.17,
  ex: 0.5,
  ey: -1,
  ez: 0.35,
  fx: -1,
  fy: 0.35,
  fz: 0,
  px: 0,
  py: 0,
  pz: -1,
  curl: 8,
} satisfies Values;
const LYING = { ...ON_BACK, free: 1 } satisfies Values;
const ALL_FOURS = {
  hipY: 0.525,
  hipZ: -0.24,
  pelvis: 88,
  chest: 87,
  head: 70,
  free: 1,
  thigh: 0,
  knee: 92,
  point: 78,
} satisfies Values;

// The bench goes down toward the head.
const DECLINE: Gear = {
  kind: 'bench',
  z: [-0.95, 0.12],
  hinge: 0.1,
  tilt: -18,
  height: 0.62,
  rollers: [0.44, 0.46],
};
const DECLINED = {
  ...CROSSED,
  hipY: 0.72,
  hipZ: 0,
  pelvis: -106,
  chest: -108,
  head: -100,
  free: 1,
  thigh: 92,
  knee: 86,
  legOut: 5,
  point: -8,
} satisfies Values;

/** A step cycle on the belt: the foot goes back with it, lifts and swings forward. */
function stride(
  phase: number,
  {
    length,
    ground,
    lift,
    kick,
  }: { length: number; ground: number; lift: number; kick: number },
) {
  const p = ((phase % 1) + 1) % 1;
  const ease = (x: number) => x * x * (3 - 2 * x);
  if (p < ground) {
    const u = p / ground;
    return {
      z: length * (0.5 - u),
      y: 0,
      foot:
        u < 0.15
          ? -14 * (1 - u / 0.15)
          : u > 0.6
            ? 40 * ease((u - 0.6) / 0.4)
            : 0,
      toe: u < 0.15 ? -14 * (1 - u / 0.15) : 0,
    };
  }
  const u = (p - ground) / (1 - ground);
  const up = Math.sin(Math.PI * u);
  return {
    z: length * (-0.5 + ease(u)),
    y: lift * up + kick * Math.sin(Math.PI * Math.min(1, u * 1.35)),
    foot:
      40 * (1 - ease(Math.min(1, u * 1.15))) +
      (kick ? 34 * up * (1 - u) : 0) -
      14 * ease(Math.max(0, (u - 0.5) * 2)),
    toe: 20 * up * (1 - u) - 14 * ease(Math.max(0, (u - 0.5) * 2)),
  };
}
const DECK = 0.152;
function gait(time: number, steps: number, run: number, slope = 0): Values {
  const phase = time * steps;
  const mix = (walk: number, jog: number) => walk + (jog - walk) * run;
  const way = {
    length: mix(0.66, 0.62),
    ground: mix(0.6, 0.4),
    lift: mix(0.05, 0.1),
    kick: mix(0, 0.2),
  };
  const tilt = (Math.atan(slope) * 180) / Math.PI;
  const [l, r] = [stride(phase, way), stride(phase + 0.5, way)];
  const swing = Math.cos(phase * 2 * Math.PI);
  const bounce = Math.cos(phase * 4 * Math.PI);
  const feet = (foot: typeof l) => {
    const z = foot.z + 0.07;
    return [
      z,
      DECK + GROUND + slope * z + foot.y,
      foot.foot - tilt,
      foot.toe - tilt,
    ];
  };
  const [lz, ly, lf, lt] = feet(l);
  const [rz, ry, rf, rt] = feet(r);
  return {
    hipY: DECK + mix(0.915, 0.9) + bounce * mix(-0.012, -0.028),
    hipZ: -0.02 + slope * 0.1,
    pelvis: mix(4, 9) + slope * 30,
    chest: mix(3, 9) + slope * 36,
    head: 0,
    twist: swing * mix(4, 7),
    ballX: 0.08,
    toeOut: 4,
    kneeX: 0.05,
    ballZ_l: lz,
    ballY_l: ly,
    foot_l: lf,
    toe_l: lt,
    ballZ_r: rz,
    ballY_r: ry,
    foot_r: rf,
    toe_r: rt,
    raise_l: mix(2, -4) - swing * mix(22, 34),
    raise_r: mix(2, -4) + swing * mix(22, 34),
    flex_l: mix(24, 88) - swing * mix(8, 12),
    flex_r: mix(24, 88) + swing * mix(8, 12),
    out: mix(6, 9),
    turn: mix(95, 80),
    curl: mix(22, 45),
    thumb: 30,
    work: 0.75,
  };
}
const onBelt = (
  seconds: number,
  at: Move3d['at'],
  muscles: Move3d['muscles'],
  slope = 0,
): Move3d => ({
  seconds,
  at,
  muscles,
  hold: 'feet',
  view: [60, 10],
  gear: [{ kind: 'treadmill', slope }],
});
/** Walk, speed up, run, slow down. The steps are counted, so that the loop closes. */
function intervals(time: number): Values {
  const ease = (x: number) => {
    const u = Math.min(1, Math.max(0, x));
    return u * u * (3 - 2 * u);
  };
  const run = ease((time - 0.38) / 0.1) - ease((time - 0.88) / 0.1);
  return gait(time, 9, run);
}

// Both hands on one kettlebell that swings around the shoulders.
const swingAt = (degrees: number): Values => {
  const [y, z] = [
    -Math.cos((degrees * Math.PI) / 180),
    Math.sin((degrees * Math.PI) / 180),
  ];
  return {
    hx: -0.165,
    hy: 0.52 * y,
    hz: 0.52 * z,
    fy: y,
    fz: z,
    py: -z,
    pz: y,
  };
};
const SWUNG = {
  hipY: 0.77,
  hipZ: -0.25,
  pelvis: 64,
  chest: 62,
  head: 36,
} satisfies Values;
const RACK = {
  ...GRIP,
  fk: 0,
  from: 1,
  hx: 0.04,
  hy: 0.05,
  hz: 0.1,
  ex: 0.4,
  ey: -1,
  ez: 0.35,
  fx: 0,
  fy: 1,
  fz: 0,
  px: -1,
  py: 0,
  pz: 0.2,
} satisfies Values;

const HANDS_IN_ROOM = {
  ...FLAT,
  fk: 0,
  from: 0,
  hx: 0.25,
  ex: 0.6,
  ey: 0.1,
  ez: -1,
} satisfies Values;
const CLIMB = {
  hipY: 0.44,
  hipZ: 0.02,
  pelvis: 76,
  chest: 75,
} satisfies Values;

export const CORE_AND_CARDIO: Record<string, Move3d> = {
  Plank: move(4, ['abs', 'obliques'], hold(straight(0.33)), {
    base: {
      ...ON_TOES,
      hx: 0.16,
      hy: 0.045,
      hz: 0.735,
      ex: 0.1,
      ey: -1,
      ez: -0.6,
      curl: 20,
    },
    view: [60, 12],
    gear: [{ kind: 'mat', z: [-0.95, 0.95] }],
    hold: 'none',
  }),
  'Side Plank': move(4, ['obliques', 'sideGlutes'], hold({}), {
    base: {
      roll: -73,
      hipX: 0,
      hipY: 0.375,
      hipZ: 0,
      free: 1,
      thigh_l: -2,
      thigh_r: 3,
      knee: 1,
      legOut_l: -2,
      legOut_r: -4,
      point: 6,
      fk_l: 0,
      hx_l: 0.5,
      hy_l: 0.045,
      hz_l: 0.25,
      ex_l: 0,
      ey_l: -1,
      ez_l: -0.5,
      fx_l: 0.05,
      fy_l: 0,
      fz_l: 1,
      px_l: 0,
      py_l: -1,
      pz_l: 0,
      curl_l: 6,
      thumb_l: -30,
      fk_r: 0,
      from_r: 1,
      hx_r: 0.0,
      hy_r: -0.4,
      hz_r: 0.05,
      ex_r: 1,
      ey_r: 0,
      ez_r: -0.35,
      fx_r: -0.6,
      fy_r: -0.6,
      fz_r: 0.5,
      px_r: -0.8,
      py_r: 0,
      pz_r: -0.4,
      curl_r: 12,
    },
    view: [-16, 12],
    gear: [{ kind: 'mat', z: [-1, 0.85], across: true }],
    hold: 'none',
  }),
  'Leg Raises': move(
    3.4,
    ['abs', 'hipFlexors'],
    rep({ thigh: 95 }, { thigh: 172 }, { times: [0.38, 0.45, 0.92] }),
    {
      base: {
        ...LYING,
        knee: 4,
        point: 12,
        fk: 0,
        hx: 0.25,
        hy: 0.045,
        hz: 0.06,
        fx: 0.1,
        fy: 0,
        fz: 1,
        px: 0,
        py: -1,
        pz: 0,
        ex: 1,
        ey: 0.3,
        ez: 0,
        curl: 3,
        thumb: -25,
      },
      view: [64, 14],
      gear: [{ kind: 'mat', z: [-0.85, 1.05] }],
    },
  ),
  Crunches: move(
    2.6,
    ['abs'],
    rep(
      { chest: -90, head: -82, pelvis: -90 },
      { chest: -56, head: -44, pelvis: -93 },
      { times: [0.38, 0.5, 0.9] },
    ),
    {
      base: { ...ON_BACK, ...BY_HEAD },
      view: [62, 14],
      gear: [MAT],
    },
  ),
  'Bicycle Crunches': move(
    3.2,
    ['abs', 'obliques'],
    bothSides([
      [
        0,
        {
          twist: 0,
          thigh_l: 140,
          knee_l: 82,
          thigh_r: 140,
          knee_r: 82,
          work: 0.6,
        },
      ],
      [
        0.4,
        {
          twist: 26,
          thigh_l: 112,
          knee_l: 8,
          thigh_r: 162,
          knee_r: 112,
          work: 1,
        },
      ],
      [0.6, {}],
    ]),
    {
      base: {
        ...LYING,
        ...BY_HEAD,
        pelvis: -92,
        chest: -58,
        head: -48,
        point: 20,
      },
      view: [58, 16],
      gear: [{ kind: 'mat', z: [-0.85, 1] }],
    },
  ),
  'Russian Twists': move(
    3,
    ['obliques', 'abs'],
    bothSides([
      [0, { twist: 0, hx: 0.02, hy: 0.44, hz: 0.2, work: 0.6 }],
      [
        0.4,
        { twist: 36, hx_l: 0.33, hx_r: -0.25, hy: 0.25, hz: 0.04, work: 1 },
      ],
      [0.6, {}],
      [
        1 - 1e-6,
        { twist: 0, hx_l: 0.02, hx_r: 0.02, hy: 0.44, hz: 0.2, work: 0.6 },
      ],
    ]),
    {
      base: {
        ...GRIP,
        hipY: 0.115,
        pelvis: -24,
        chest: -28,
        head: -4,
        ballX: 0.11,
        ballZ: 0.66,
        kneeY: 1,
        kneeZ: 0.3,
        kneeX: 0.05,
        fk: 0,
        fx: 0,
        fy: -0.4,
        fz: 1,
        px: -1,
        py: 0,
        pz: 0,
        ex: 1,
        ey: -0.3,
        ez: -0.4,
      },
      view: [34, 14],
      gear: [MAT],
    },
  ),
  'Dead Bug': move(
    5,
    ['abs', 'hipFlexors'],
    bothSides([
      [
        0,
        {
          raise_l: 90,
          raise_r: 90,
          thigh_l: 178,
          knee_l: 88,
          thigh_r: 178,
          knee_r: 88,
          work: 0.5,
        },
      ],
      [0.44, { raise_l: 172, thigh_r: 101, knee_r: 8, work: 1 }],
      [0.54, {}],
    ]),
    {
      base: { ...LYING, out: 1, flex: 5, turn: 90, point: 10 },
      view: [62, 16],
      gear: [{ kind: 'mat', z: [-1, 1] }],
    },
  ),
  'Bird Dog': move(
    5.4,
    ['lowerBack', 'glutes', 'abs'],
    bothSides([
      [0, { work: 0.4 }],
      [
        0.16,
        {
          hy_l: 0.25,
          hz_l: 0.42,
          fz_l: 1,
          curl_l: 8,
          px_l: -0.5,
          py_l: -0.8,
          thigh_r: -30,
          knee_r: 74,
          work: 0.8,
        },
      ],
      [
        0.42,
        {
          hy_l: 0.64,
          hz_l: 0.78,
          px_l: -1,
          py_l: 0,
          thigh_r: -90,
          knee_r: 2,
          point_r: 40,
          work: 1,
        },
      ],
      [0.58, {}],
      [
        0.84,
        {
          hy_l: 0.25,
          hz_l: 0.42,
          px_l: -0.5,
          py_l: -0.8,
          thigh_r: -30,
          knee_r: 74,
          point_r: 70,
          work: 0.7,
        },
      ],
      [
        1 - 1e-6,
        {
          hy_l: 0.045,
          hz_l: 0.25,
          curl_l: 2,
          px_l: 0,
          py_l: -1,
          thigh_r: 0,
          knee_r: 92,
          point_r: 78,
          work: 0.4,
        },
      ],
    ]),
    {
      base: {
        ...FLAT,
        ...ALL_FOURS,
        fk: 0,
        hx: 0.2,
        hy: 0.045,
        hz: 0.25,
        ex: 0.4,
        ey: 0,
        ez: -1,
      },
      view: [62, 12],
      gear: [MAT],
      hold: 'none',
    },
  ),
  'Hanging Knee Raises': move(
    3,
    ['abs', 'hipFlexors'],
    rep(
      { thigh: 3, knee: 10 },
      { thigh: 118, knee: 112, point: 10, pelvis: -16, chest: 4 },
      { times: [0.36, 0.46, 0.9] },
    ),
    {
      base: { ...HANG, knee_l: undefined, knee_r: undefined, shrug: 12 },
      hold: 'hands',
      view: [56, 4],
      gear: [pullUpBar],
    },
  ),
  'Hanging Leg Raises': move(
    3.2,
    ['abs', 'hipFlexors'],
    rep(
      { thigh: 2, knee: 4 },
      { thigh: 98, knee: 6, pelvis: -12, chest: 6 },
      { times: [0.38, 0.46, 0.92] },
    ),
    {
      base: { ...HANG, knee_l: undefined, knee_r: undefined, shrug: 12 },
      hold: 'hands',
      view: [60, 4],
      gear: [pullUpBar],
    },
  ),
  'Dip Bar Knee Raises': move(
    3,
    ['abs', 'hipFlexors'],
    rep(
      { thigh: 4, knee: 14, point: 25 },
      { thigh: 112, knee: 108, point: 10, pelvis: -12, chest: 8 },
      { times: [0.36, 0.46, 0.9] },
    ),
    {
      base: { ...SUPPORT, knee_l: undefined, knee_r: undefined },
      hold: 'hands',
      view: [52, 8],
      gear: [dipBars],
    },
  ),
  'Decline Sit Ups': move(
    3.4,
    ['abs', 'hipFlexors'],
    rep({}, { pelvis: -42, chest: -4, head: 2 }, { times: [0.4, 0.5, 0.92] }),
    { base: DECLINED, view: [62, 12], gear: [DECLINE] },
  ),
  'Decline Crunches': move(
    2.6,
    ['abs'],
    rep(
      {},
      { pelvis: -107, chest: -76, head: -64 },
      { times: [0.38, 0.5, 0.9] },
    ),
    { base: DECLINED, view: [62, 12], gear: [DECLINE] },
  ),

  // Full body
  'Mountain Climbers': move(
    1.3,
    ['abs', 'hipFlexors', 'quads'],
    bothSides([
      [
        0,
        {
          ...CLIMB,
          ballZ_l: 0.06,
          ballY_l: 0.03,
          foot_l: 46,
          ballZ_r: -0.86,
          ballY_r: 0.03,
          foot_r: 78,
          kneeY_l: 0.3,
          kneeZ_l: 1,
          kneeY_r: -1,
          kneeZ_r: 0.3,
          work: 1,
        },
      ],
      [0.2, {}],
      [
        0.6,
        {
          hipY: 0.56,
          pelvis: 92,
          chest: 88,
          ballZ_l: -0.52,
          ballY_l: 0.12,
          foot_l: 84,
          ballZ_r: -0.5,
          ballY_r: 0.11,
          foot_r: 84,
          kneeY_l: -0.5,
          kneeZ_l: 0.8,
          kneeY_r: -0.5,
          kneeZ_r: 0.8,
          work: 0.7,
        },
      ],
    ]),
    {
      base: { ...ON_TOES, ...CLIMB, head: 52 },
      view: [60, 12],
      gear: [MAT],
      hold: 'none',
    },
  ),
  Burpees: move(
    4,
    ['quads', 'chest', 'abs', 'calves'],
    [
      [
        0,
        {
          ...TALL,
          hipZ: 0,
          hx: 0.3,
          hy: 0.95,
          hz: 0.06,
          fx: 0,
          fy: -1,
          fz: 0.1,
          px: -1,
          py: 0,
          work: 0.3,
        },
      ],
      [0.05, {}],
      [
        0.17,
        {
          hipY: 0.42,
          hipZ: -0.22,
          pelvis: 70,
          chest: 81,
          head: 46,
          hx: 0.22,
          hy: 0.045,
          hz: 0.42,
          fx: 0.05,
          fy: 0,
          fz: 1,
          px: 0,
          py: -1,
          foot: 30,
          ballZ: 0.02,
          work: 0.8,
        },
      ],
      [0.21, {}],
      [
        0.27,
        {
          hipY: 0.47,
          hipZ: -0.18,
          pelvis: 80,
          chest: 83,
          ballZ: -0.45,
          ballY: 0.12,
          foot: 70,
          kneeY: -0.5,
          work: 1,
        },
      ],
      [
        0.34,
        {
          ...straight(0.56, [0.135, -0.87]),
          ballZ: -0.923,
          ballY: 0.03,
          foot: 78,
          work: 1,
        },
      ],
      [0.43, {}],
      [
        0.5,
        {
          hipY: 0.49,
          hipZ: -0.16,
          pelvis: 80,
          chest: 83,
          ballZ: -0.42,
          ballY: 0.13,
          foot: 70,
          work: 1,
        },
      ],
      [
        0.57,
        {
          hipY: 0.42,
          hipZ: -0.22,
          pelvis: 70,
          chest: 81,
          head: 46,
          ballZ: 0.02,
          ballY: GROUND,
          foot: 26,
          kneeY: 0,
          work: 0.8,
        },
      ],
      [0.61, {}],
      [
        0.68,
        {
          hipY: 0.75,
          hipZ: -0.1,
          pelvis: 22,
          chest: 20,
          head: 4,
          hx: 0.25,
          hy: 0.75,
          hz: 0.36,
          fy: 0.1,
          fz: 1,
          px: -1,
          py: 0,
          foot: 4,
          work: 1,
        },
      ],
      [
        0.735,
        {
          hipY: 1.03,
          hipZ: 0.0,
          pelvis: 1,
          chest: 0,
          head: -4,
          hx: 0.2,
          hy: 1.75,
          hz: 0.24,
          fy: 1,
          fz: 0.25,
          foot: 46,
          ballY: GROUND,
          ballZ: 0.06,
          work: 1,
        },
      ],
      [
        0.8,
        {
          hipY: 1.22,
          hx: 0.19,
          hy: 2.18,
          hz: 0.06,
          fy: 1,
          fz: 0,
          foot: 50,
          toe: 30,
          ballY: 0.2,
          work: 0.4,
        },
      ],
      [
        0.865,
        {
          hipY: 1.02,
          hx: 0.26,
          hy: 1.8,
          hz: 0.14,
          foot: 40,
          toe: 4,
          ballY: GROUND,
          work: 0.5,
        },
      ],
      [
        0.92,
        {
          hipY: 0.82,
          hipZ: -0.08,
          pelvis: 16,
          chest: 14,
          head: 3,
          hx: 0.34,
          hy: 1.1,
          hz: 0.28,
          fy: -0.2,
          fz: 1,
          foot: 2,
          toe: 0,
          work: 0.6,
        },
      ],
    ],
    { base: { ...HANDS_IN_ROOM, ...TALL, ballX: 0.13 }, view: [64, 10] },
  ),
  'Jumping Jacks': move(
    1.5,
    ['calves', 'sideDelts', 'sideGlutes'],
    [
      [
        0,
        {
          hipY: 0.915,
          ballX: 0.07,
          ballY: GROUND,
          foot: 8,
          out: 10,
          flex: 10,
          kneeX: 0.1,
          work: 0.6,
        },
      ],
      [
        0.2,
        { hipY: 0.99, ballX: 0.2, ballY: 0.07, foot: 36, out: 84, work: 1 },
      ],
      [
        0.42,
        {
          hipY: 0.86,
          ballX: 0.36,
          ballY: GROUND,
          foot: 8,
          out: 158,
          kneeX: 0.5,
          work: 0.7,
        },
      ],
      [0.52, {}],
      [
        0.74,
        {
          hipY: 0.99,
          ballX: 0.2,
          ballY: 0.07,
          foot: 36,
          out: 84,
          kneeX: 0.3,
          work: 1,
        },
      ],
      [
        0.95,
        {
          hipY: 0.915,
          ballX: 0.07,
          ballY: GROUND,
          foot: 8,
          out: 10,
          kneeX: 0.1,
          work: 0.6,
        },
      ],
    ],
    { base: { raise: 5, turn: 30, toeOut: 8 }, view: [14, 8] },
  ),
  'High Knees': move(
    1.1,
    ['hipFlexors', 'quads', 'calves'],
    bothSides([
      [
        0,
        {
          ballY_l: 0.25,
          ballZ_l: 0.1,
          foot_l: 30,
          ballY_r: 0.06,
          ballZ_r: 0.0,
          foot_r: 34,
          hipY: 0.96,
          raise_l: 5,
          raise_r: 5,
          work: 0.7,
        },
      ],
      [
        0.45,
        {
          ballY_l: 0.5,
          ballZ_l: 0.4,
          foot_l: 14,
          ballY_r: GROUND,
          ballZ_r: 0.04,
          foot_r: 14,
          hipY: 0.94,
          raise_l: -34,
          raise_r: 42,
          work: 1,
        },
      ],
      [0.6, {}],
    ]),
    {
      base: {
        ballX: 0.09,
        toeOut: 3,
        kneeX: 0.05,
        flex: 92,
        out: 6,
        turn: 85,
        curl: 40,
        pelvis: 1,
        chest: 4,
      },
      view: [56, 10],
    },
  ),
  'Dumbbell Thrusters': move(
    3.2,
    ['quads', 'glutes', 'frontDelts', 'triceps'],
    [
      [0, { ...TALL, work: 0.4 }],
      [0.32, { ...LOW, chest: 24, work: 0.9 }],
      [0.37, {}],
      [0.53, { ...TALL, hy: 0.14, work: 1 }],
      [0.66, { hx: 0.0, hy: 0.55, hz: 0, ez: 0, shrug: 14, work: 0.9 }],
      [0.73, {}],
      [0.94, { ...RACK, shrug: 0, work: 0.4 }],
    ],
    {
      base: { ...TALL, ...RACK },
      view: [42, 8],
      gear: [{ kind: 'dumbbells' }],
    },
  ),
  'Kettlebell Swings': move(
    2.2,
    ['glutes', 'hamstrings', 'lowerBack'],
    [
      [0, { ...SWUNG, ...swingAt(34), work: 0.9 }],
      [0.05, { work: 1 }],
      [
        0.2,
        {
          hipY: 0.87,
          hipZ: -0.13,
          pelvis: 34,
          chest: 32,
          head: 16,
          ...swingAt(50),
          work: 1,
        },
      ],
      [
        0.32,
        {
          hipY: 0.94,
          hipZ: 0.02,
          pelvis: -2,
          chest: -2,
          head: 0,
          ...swingAt(64),
          work: 1,
        },
      ],
      [0.47, { ...swingAt(88), work: 0.5 }],
      [0.52, {}],
      [
        0.7,
        {
          hipY: 0.94,
          hipZ: 0.0,
          pelvis: 3,
          chest: 3,
          ...swingAt(60),
          work: 0.4,
        },
      ],
      [
        0.84,
        {
          hipY: 0.87,
          hipZ: -0.13,
          pelvis: 34,
          chest: 32,
          head: 16,
          ...swingAt(46),
          work: 0.7,
        },
      ],
    ],
    {
      base: {
        ...TALL,
        ...GRIP,
        ballX: 0.22,
        fk: 0,
        from: 1,
        px: 0,
        ex: 1,
        ey: -0.3,
        ez: 0,
      },
      view: [62, 10],
      gear: [{ kind: 'kettlebell', hands: ['l', 'r'] }],
    },
  ),

  // Cardio
  'Treadmill Brisk Walk': onBelt(0.98, (t) => gait(t, 1, 0), [
    'quads',
    'calves',
    'glutes',
  ]),
  'Treadmill Incline Walk': onBelt(
    1.15,
    (t) => gait(t, 1, 0, 0.13),
    ['glutes', 'hamstrings', 'calves'],
    0.13,
  ),
  'Treadmill Easy Jog': onBelt(0.74, (t) => gait(t, 1, 1), [
    'quads',
    'calves',
    'hamstrings',
  ]),
  'Treadmill Run Walk Intervals': onBelt(8.4, intervals, [
    'quads',
    'calves',
    'hamstrings',
  ]),
};
