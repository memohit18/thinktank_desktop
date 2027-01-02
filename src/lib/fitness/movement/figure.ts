/**
 * Draws a person doing an exercise, as SVG. Limbs have a fixed length and reach
 * for a point (a hand on the floor, a foot on a bench), so nothing stretches or
 * slides. Distances are in SVG units, y points down and the floor is at 318.
 */
export type Point = [x: number, y: number];
/** Angles of a limb's two halves: 0 hangs down, 90 points right, 180 up. */
type Bent = { upper: number; lower: number };
export type Arm = Point | Bent;
/** `toe` turns the foot, 0 is flat and positive lifts the heel. */
export type Leg = { at: Point; toe?: number } | (Bent & { toe?: number });
type Limb = { mid: Point; end: Point; short: number; angle: number };
export type Joints = {
  hip: Point;
  shoulder: Point;
  head: Point;
  arms: [near: Limb, far: Limb];
  legs: [near: Limb, far: Limb];
};
export type Drawing = { svg: string; joints: Joints };
type Prop = string | ((joints: Joints) => string);

export const COLORS = {
  backdrop: '#EEDDC6',
  ink: '#3a302c',
  metal: '#8d8175',
  dark: '#6b6158',
  band: '#5f7f73',
};
const SKIN = '#d6c1b1';
const FAR_SKIN = '#bfa999';
const CLOTHES = '#bd5f3f';
const FAR_CLOTHES = '#a04f34';
const SHOE_COLOR = '#3b3634';
const HAIR = '#332d2b';

export const FLOOR = 318;
/** The ankle of a foot that stands flat on the floor. */
export const ANKLE = 306;
/** Hip to shoulder, and hip to ankle with a straight leg. */
export const SPINE = 63;
export const LEG = 119.5;
const THIGH = 62;
const SHIN = 58;

const n = (value: number) => value.toFixed(1);
const radians = (degrees: number) => (degrees * Math.PI) / 180;

export function mix(from: number, to: number, k: number): number;
export function mix(from: Point, to: Point, k: number): Point;
export function mix(
  from: number | Point,
  to: number | Point,
  k: number,
): number | Point {
  if (typeof from === 'number') return from + ((to as number) - from) * k;
  const end = to as Point;
  return [from[0] + (end[0] - from[0]) * k, from[1] + (end[1] - from[1]) * k];
}

export const add = (point: Point, x: number, y: number): Point => [
  point[0] + x,
  point[1] + y,
];

/** The point at a distance, with the same angles as a limb. */
export const toward = (from: Point, angle: number, distance: number): Point =>
  add(
    from,
    Math.sin(radians(angle)) * distance,
    Math.cos(radians(angle)) * distance,
  );

/** How a body leans that goes from the hip to the shoulder. 0 is upright. */
export const leanOf = (hip: Point, shoulder: Point) =>
  (Math.atan2(shoulder[0] - hip[0], hip[1] - shoulder[1]) * 180) / Math.PI;

/** The value at a time, eased between keyframes [time, value]. */
export function keys(time: number, frames: [number, number][]): number;
export function keys(time: number, frames: [number, Point][]): Point;
export function keys(
  time: number,
  frames: [number, number | Point][],
): number | Point {
  let index = 0;
  while (index < frames.length - 2 && time > frames[index + 1][0]) index += 1;
  const [start, from] = frames[index];
  const [end, to] = frames[index + 1];
  const k = Math.min(1, Math.max(0, (time - start) / (end - start)));
  return mix(from as Point, to as Point, k * k * (3 - 2 * k));
}

/** One repetition: 0 at the start, 1 at the far end, and back. */
export const rep = (time: number) =>
  keys(time, [
    [0, 0],
    [0.06, 0],
    [0.44, 1],
    [0.54, 1],
    [0.94, 0],
    [1, 0],
  ]);

/** Where the joint between two bones is, when the end reaches for a point. */
export function reach(
  from: Point,
  to: Point,
  first: number,
  second: number,
  side: number,
): Limb {
  const distance = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const x = (to[0] - from[0]) / distance;
  const y = (to[1] - from[1]) / distance;
  const length = Math.min(
    first + second - 0.01,
    Math.max(Math.abs(first - second) + 0.01, distance),
  );
  const along = (first ** 2 - second ** 2 + length ** 2) / (2 * length);
  const off = Math.sqrt(Math.max(0, first ** 2 - along ** 2)) * side;
  const mid = add(from, x * along + y * off, y * along - x * off);
  const end = add(from, x * length, y * length);
  return {
    mid,
    end,
    short: distance - length,
    angle: (Math.atan2(end[0] - mid[0], end[1] - mid[1]) * 180) / Math.PI,
  };
}

function bend(from: Point, angles: Bent, first: number, second: number): Limb {
  const mid = toward(from, angles.upper, first);
  return {
    mid,
    end: toward(mid, angles.lower, second),
    short: 0,
    angle: angles.lower,
  };
}

const circlePath = ([x, y]: Point, r: number) =>
  `M${n(x - r)},${n(y)}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`;

function bone(a: Point, b: Point, startWidth: number, endWidth: number) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const x = -(b[1] - a[1]) / length;
  const y = (b[0] - a[0]) / length;
  const corner = (p: Point, r: number) =>
    `${n(p[0] + x * r)},${n(p[1] + y * r)}`;
  return [
    circlePath(a, startWidth),
    circlePath(b, endWidth),
    `M${corner(a, startWidth)}L${corner(b, endWidth)}L${corner(b, -endWidth)}L${corner(a, -startWidth)}Z`,
  ];
}

/** Shapes that belong together get one outline around all of them. */
const shape = (paths: string[], fill: string) => {
  const d = paths.join('');
  return `<path d="${d}" fill="${COLORS.ink}" stroke="${COLORS.ink}" stroke-width="4" stroke-linejoin="round"/>${paths
    .map((path) => `<path d="${path}" fill="${fill}"/>`)
    .join('')}`;
};
const place = ([x, y]: Point, angle: number, svg: string) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)})">${svg}</g>`;
const stroke = (d: string, width: number, color = COLORS.ink) =>
  `<path d="${d}" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;

/* What is around the person. */

export const line = (a: Point, b: Point, width: number, color: string) =>
  stroke(`M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`, width, color);
/** A rod or beam, with an outline. */
export const bar = (a: Point, b: Point, width: number, color = COLORS.metal) =>
  line(a, b, width + 4, COLORS.ink) + line(a, b, width, color);
/** Something round that points at the viewer, such as a plate. */
export const disc = ([x, y]: Point, radius: number, color = COLORS.dark) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${radius}" fill="${color}" stroke="${COLORS.ink}" stroke-width="2"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(radius * 0.3)}" fill="${COLORS.metal}" stroke="${COLORS.ink}" stroke-width="1.500"/>`;
export const shadow = (x: number, width: number) =>
  `<ellipse cx="${n(x)}" cy="${FLOOR + 6}" rx="${n(width)}" ry="7" fill="#9d8d80"/>`;
/** A box from the top left corner down to the floor. */
export const block = (x: number, top: number, width: number, bottom = FLOOR) =>
  `<rect x="${x}" y="${top}" width="${width}" height="${bottom - top + 4}" rx="4" fill="${COLORS.metal}" stroke="${COLORS.ink}" stroke-width="2"/>`;
/** A flat bench with its top 10 above `y`. */
export const bench = (left: number, right: number, y = 272) =>
  bar([left + 16, y], [left + 16, FLOOR], 6) +
  bar([right - 16, y], [right - 16, FLOOR], 6) +
  bar([left, y], [right, y], 16, COLORS.dark);
/** A dumbbell seen from its side, held at the middle. */
export const dumbbell = (point: Point, angle = 0) =>
  place(
    point,
    angle,
    bar([-12, 0], [12, 0], 4) +
      bar([-15, -5], [-15, 5], 8, COLORS.dark) +
      bar([15, -5], [15, 5], 8, COLORS.dark),
  );
export const kettlebell = (hand: Point, angle = 0) =>
  place(
    hand,
    angle,
    stroke('M-8,13L-7,1Q0,-5 7,1L8,13', 8) +
      stroke('M-8,13L-7,1Q0,-5 7,1L8,13', 4, COLORS.metal) +
      `<circle cx="0" cy="22" r="13" fill="${COLORS.dark}" stroke="${COLORS.ink}" stroke-width="2"/>`,
  );
/** A band through these points, thinner as it gets longer. */
export const band = (...points: Point[]) => {
  const length = points
    .slice(1)
    .reduce(
      (sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]),
      0,
    );
  const d = points
    .map((p, i) => `${i ? 'L' : 'M'}${n(p[0])},${n(p[1])}`)
    .join('');
  const width = Math.max(3, 7 - length / 70);
  return stroke(d, width + 3) + stroke(d, width, COLORS.band);
};

/* The person. */

const SHOE = 'M-9,-6L7,-7Q12,1 24,5Q30,8 27,12L-11,12Q-14,2 -9,-6Z';
const SIDE_HEAD =
  shape(
    [
      'M-13,-4C-14,-19 12,-20 13,-6L17.5,3L13.5,5L13.5,10Q12,16 4,16L-4,14Q-12,8 -13,-4Z',
    ],
    SKIN,
  ) +
  `<path d="M-15,3C-20,-21 4,-27 15,-14Q17,-8 13,-8Q5,-12 1,-7L-1,1Q-4,-4 -7,0L-7,9Q-13,9 -15,3Z" fill="${HAIR}" stroke="${COLORS.ink}" stroke-width="1.5"/>` +
  stroke('M6,-3L12,-4M9,1v1.5M9,10L13,10', 1.8) +
  stroke('M-5,0q5,-1 3,5', 1.5);
const SIDE_TRUNK =
  'M-14,-10C-15,-34 -18,-52 -13,-67Q-8,-75 1,-75Q10,-74 14,-64C19,-48 15,-30 14,-10Z';
const resolve = (prop: Prop | undefined, joints: Joints) =>
  typeof prop === 'function' ? prop(joints) : (prop ?? '');

function thighAndShin(
  hip: Point,
  { mid, end }: Limb,
  foot: string,
  isFar: boolean,
) {
  const calf = mix(mid, end, 0.33);
  return (
    foot +
    shape(
      [
        ...bone(hip, mid, 13, 9.5),
        ...bone(mid, calf, 9, 9.5),
        ...bone(calf, end, 9.5, 6),
      ],
      isFar ? FAR_SKIN : SKIN,
    ) +
    shape(
      bone(hip, mix(hip, mid, 0.6), 15.5, 14),
      isFar ? FAR_CLOTHES : CLOTHES,
    )
  );
}
const wholeArm = (shoulder: Point, { mid, end }: Limb, isFar: boolean) =>
  shape(
    [
      ...bone(shoulder, mid, 8.5, 6.5),
      ...bone(mid, end, 6.8, 5),
      circlePath(end, 6.5),
    ],
    isFar ? FAR_SKIN : SKIN,
  );

export type Body = {
  /** A point at a distance from the hip along the spine, and to the front. */
  spine: (along: number, front: number) => Point;
  shoulder: Point;
};
export type SidePose = {
  hip: Point;
  /** 0 is upright, 90 lies face down, -90 lies face up. */
  lean: number;
  /** Turns the head, on top of the lean. Looks ahead by default. */
  head?: number;
  /** The near one, then the far one if it does something else. */
  arms: Arm[] | ((body: Body) => Arm[]);
  legs: [near: Leg, far?: Leg];
  /** 1 if the elbows bend to the front instead of the back. */
  elbow?: 1 | -1;
  /** For hands that go down on the far side of the legs. */
  areArmsBehindLegs?: boolean;
  /** Held in each hand. */
  hold?: (hand: Limb) => string;
  /** Drawn first, over the body but under the near arm, and last. */
  behind?: Prop;
  middle?: Prop;
  front?: Prop;
};

/** The person from the side, looking to the right. */
export function side(pose: SidePose): Drawing {
  const { hip, lean } = pose;
  const sin = Math.sin(radians(lean));
  const cos = Math.cos(radians(lean));
  const spine = (along: number, front: number): Point =>
    add(hip, sin * along + cos * front, -cos * along + sin * front);
  const shoulder = spine(SPINE, 0);
  const given =
    typeof pose.arms === 'function'
      ? pose.arms({ spine, shoulder })
      : pose.arms;
  const farShoulder = add(shoulder, 4 * cos, 4 * sin);
  const armOf = (arm: Arm, from: Point) =>
    Array.isArray(arm)
      ? reach(from, arm, 40, 38, pose.elbow ?? -1)
      : bend(from, arm, 40, 38);
  const near = given[0];
  const nearArm = armOf(near, shoulder);
  const farArm = armOf(
    given[1] ?? (Array.isArray(near) ? add(near, 4, -1) : near),
    farShoulder,
  );
  const legOf = (leg: Leg, from: Point) =>
    'at' in leg
      ? { ...reach(from, leg.at, THIGH, SHIN, 1), toe: leg.toe ?? 0 }
      : { ...bend(from, leg, THIGH, SHIN), toe: (leg.toe ?? 0) - leg.lower };
  const farHip = add(hip, 3 * cos, 3 * sin);
  const nearLeg = legOf(pose.legs[0], hip);
  const first = pose.legs[0];
  const farLeg = legOf(
    pose.legs[1] ??
      ('at' in first ? { ...first, at: add(first.at, 4, 0) } : first),
    farHip,
  );
  const turn = pose.head ?? -lean * 0.75;
  const head = spine(97, 2);
  const joints: Joints = {
    hip,
    shoulder,
    head,
    arms: [nearArm, farArm],
    legs: [nearLeg, farLeg],
  };
  const shoe = (leg: Limb & { toe: number }) =>
    place(leg.end, leg.toe, shape([SHOE], SHOE_COLOR));
  const nearArmSvg =
    wholeArm(shoulder, nearArm, false) + (pose.hold?.(nearArm) ?? '');
  return {
    joints,
    svg:
      resolve(pose.behind, joints) +
      (pose.hold?.(farArm) ?? '') +
      wholeArm(farShoulder, farArm, true) +
      thighAndShin(farHip, farLeg, shoe(farLeg), true) +
      shape(bone(spine(64, 0), head, 7.5, 7), SKIN) +
      place(hip, lean, shape([SIDE_TRUNK], CLOTHES)) +
      (pose.areArmsBehindLegs ? nearArmSvg : '') +
      thighAndShin(hip, nearLeg, shoe(nearLeg), false) +
      place(hip, lean, stroke('M-13,-12Q0,-9 13,-12', 2)) +
      place(head, lean + turn, SIDE_HEAD) +
      resolve(pose.middle, joints) +
      (pose.areArmsBehindLegs ? '' : nearArmSvg) +
      resolve(pose.front, joints),
  };
}

const FRONT_SHOE = 'M-8,-7L7,-7Q16,2 17,9Q17,12 12,12L-7,12Q-11,10 -8,-7Z';
const FACE =
  shape(['M-13,-6C-14,-20 14,-20 13,-6L12,5Q9,16 0,16Q-9,16 -12,5Z'], SKIN) +
  `<path d="M-15,-2C-18,-25 18,-25 15,-2L12,-7Q2,-14 -11,-8Z" fill="${HAIR}" stroke="${COLORS.ink}" stroke-width="1.5"/>` +
  stroke('M-8,-3h5M3,-3h5M-5.5,1v1.5M5.5,1v1.5M-3,10h6M0,3v3', 1.8);
const BACK_OF_HEAD =
  shape(['M-12,-4L12,-4L9,13L-9,13Z'], SKIN) +
  `<path d="M-15,2C-18,-25 18,-25 15,2Q10,11 0,11Q-10,11 -15,2Z" fill="${HAIR}" stroke="${COLORS.ink}" stroke-width="1.5"/>`;

/** Left and right for the viewer. Angles and bends mirror on the left. */
type FrontArm = Arm | { straight: Point };
export type FrontPose = {
  hip: Point;
  /** Hip to shoulder on the picture. Shorter when the person leans to us. */
  trunk?: number;
  arms: [left: FrontArm, right: FrontArm];
  legs: [left: FrontLeg, right: FrontLeg];
  /** -1 for hands above the shoulders, so that the elbows stay outside. */
  elbow?: 1 | -1;
  /** Turns the whole person around the hip. Hands and feet turn along. */
  turn?: number;
  /** The legs are behind the trunk, as in a push-up that comes toward us. */
  isHeadOn?: boolean;
  /** Under the person, and not turned with them. */
  ground?: string;
  isFromBehind?: boolean;
  /** Moves the head on the picture, to the side and down. */
  headOffset?: Point;
  hold?: (hand: Limb) => string;
  behind?: Prop;
  middle?: Prop;
  front?: Prop;
};
export type FrontLeg = { at: Point; knee?: Point; toe?: number };

/** The person from the front, from behind, or from above when lying. */
export function front(pose: FrontPose): Drawing {
  const { hip } = pose;
  const trunk = pose.trunk ?? 60;
  const shoulderY = hip[1] - trunk;
  const shoulders = [-25, 25].map((x): Point => [hip[0] + x, shoulderY]);
  const hips = [-11, 11].map((x): Point => [hip[0] + x, hip[1]]);
  const arms = pose.arms.map((arm, index): Limb => {
    const from = shoulders[index];
    const out = index ? 1 : -1;
    if (Array.isArray(arm)) {
      return reach(from, arm, 38, 36, out * (pose.elbow ?? 1));
    }
    if ('straight' in arm) {
      const end = arm.straight;
      const length = Math.hypot(end[0] - from[0], end[1] - from[1]);
      return {
        mid: mix(from, end, 0.5),
        end,
        short: Math.max(0, length - 74),
        angle: 0,
      };
    }
    return bend(
      from,
      { upper: arm.upper * out, lower: arm.lower * out },
      38,
      36,
    );
  }) as [Limb, Limb];
  const legs = pose.legs.map((leg, index): Limb => {
    if (leg.knee) return { mid: leg.knee, end: leg.at, short: 0, angle: 0 };
    return reach(hips[index], leg.at, 57, 55, index ? 1 : -1);
  }) as [Limb, Limb];
  const head = add(
    [hip[0], shoulderY],
    pose.headOffset?.[0] ?? 0,
    pose.headOffset?.[1] ?? -36,
  );
  const local: Joints = {
    hip,
    shoulder: [hip[0], shoulderY],
    head,
    arms,
    legs,
  };
  const k = trunk / 60;
  const chest = `M-22,${n(-6 * k)}Q-16,${n(-26 * k)} -24,${n(-52 * k)}Q-20,${n(-63 * k)} -9,${n(-64 * k)}Q0,${n(-56 * k)} 9,${n(-64 * k)}Q20,${n(-63 * k)} 24,${n(-52 * k)}Q16,${n(-26 * k)} 22,${n(-6 * k)}Z`;
  const legsBehind = () =>
    [-8, 8]
      .map(
        (x) =>
          `<g transform="translate(${n(hip[0] + x)} 303) scale(${x < 0 ? -0.8 : 0.8} 0.8)">${shape([FRONT_SHOE], SHOE_COLOR)}</g>` +
          shape(bone(add(hip, x, 2), [hip[0] + x, 299], 7, 5), FAR_SKIN),
      )
      .join('') +
    shape(bone(add(hip, -7, 2), add(hip, 7, 2), 13, 13), FAR_CLOTHES);
  const legsSvg = pose.isHeadOn
    ? legsBehind()
    : legs
        .map((leg, index) =>
          thighAndShin(
            hips[index],
            leg,
            `<g transform="translate(${n(leg.end[0])} ${n(leg.end[1])}) rotate(${n(pose.legs[index].toe ?? 0)}) scale(${index ? 1 : -1} 1)">${shape([FRONT_SHOE], SHOE_COLOR)}</g>`,
            false,
          ),
        )
        .join('');
  const trunkSvg =
    shape(
      [
        ...bone(
          [hip[0], shoulderY + 4],
          mix([hip[0], shoulderY], head, 0.5),
          8,
          7.5,
        ),
      ],
      SKIN,
    ) +
    place(
      hip,
      0,
      shape([chest], CLOTHES) +
        (pose.isHeadOn
          ? ''
          : stroke(`M-20,${n(-10 * k)}Q0,${n(-6 * k)} 20,${n(-10 * k)}`, 2)),
    );
  const body =
    resolve(pose.behind, local) +
    legsSvg +
    trunkSvg +
    place(head, 0, pose.isFromBehind ? BACK_OF_HEAD : FACE) +
    resolve(pose.middle, local) +
    arms
      .map(
        (arm, index) =>
          wholeArm(shoulders[index], arm, false) + (pose.hold?.(arm) ?? ''),
      )
      .join('') +
    resolve(pose.front, local);
  const ground = pose.ground ?? '';
  if (!pose.turn) return { joints: local, svg: ground + body };
  const angle = radians(pose.turn);
  const turned = ([x, y]: Point): Point => [
    hip[0] + (x - hip[0]) * Math.cos(angle) - (y - hip[1]) * Math.sin(angle),
    hip[1] + (x - hip[0]) * Math.sin(angle) + (y - hip[1]) * Math.cos(angle),
  ];
  const limb = (l: Limb): Limb => ({
    ...l,
    mid: turned(l.mid),
    end: turned(l.end),
  });
  return {
    joints: {
      hip,
      shoulder: turned(local.shoulder),
      head: turned(head),
      arms: [limb(arms[0]), limb(arms[1])],
      legs: [limb(legs[0]), limb(legs[1])],
    },
    svg: `${ground}<g transform="rotate(${n(pose.turn)} ${n(hip[0])} ${n(hip[1])})">${body}</g>`,
  };
}

/** One exercise: how long a loop takes, and the picture at a time from 0 to 1. */
export type Movement = {
  seconds: number;
  draw: (time: number) => Drawing;
  /** Equipment that has to fit on the picture as well. */
  around?: Point[];
};
