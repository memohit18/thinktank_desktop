import { readFileSync } from 'node:fs';
import { Object3D, type Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { STEPS } from '@/lib/fitness/workout/exerciseSteps';
import { MOVES_3D, move3dOf } from './index';
import { Rig } from './rig';

type Node = {
  name: string;
  children?: number[];
  translation?: [number, number, number];
  rotation?: [number, number, number, number];
  scale?: [number, number, number];
};

/** The bones of the real model, without its skin: that needs a browser. */
function skeleton() {
  const file = readFileSync('public/fitness/man.glb');
  const length = file.readUInt32LE(12);
  const { nodes, scenes } = JSON.parse(
    file.subarray(20, 20 + length).toString(),
  ) as { nodes: Node[]; scenes: { nodes: number[] }[] };
  const build = (index: number): Object3D => {
    const { name, children = [], translation, rotation, scale } = nodes[index];
    const node = new Object3D();
    node.name = name;
    if (translation) node.position.set(...translation);
    if (rotation) node.quaternion.set(...rotation);
    if (scale) node.scale.set(...scale);
    node.add(...children.map(build));
    return node;
  };
  const root = new Object3D();
  root.add(...scenes[0].nodes.map(build));
  return root;
}

const rig = new Rig(skeleton());
const FRAMES = 90;
const JOINTS = ['pelvis', 'neck_01', 'Head'].concat(
  ['upperarm', 'lowerarm', 'hand', 'thigh', 'calf', 'foot', 'ball'].flatMap(
    (bone) => [`${bone}_l`, `${bone}_r`],
  ),
);

/** Where every joint and both grips are, through the whole loop. */
function watch(name: string) {
  const move = MOVES_3D[name];
  return Array.from({ length: FRAMES }, (_, i) => {
    rig.pose(move.at(i / FRAMES), move.hold);
    return {
      joints: JOINTS.map((joint) => rig.at(joint)),
      grips: [rig.grips.l.at, rig.grips.r.at],
      missed: { ...rig.missed },
    };
  });
}
const apart = (a: Vector3[], b: Vector3[]) =>
  Math.max(...a.map((point, i) => point.distanceTo(b[i])));

describe('the 3D movements', () => {
  it('cover every exercise of the home plans', () => {
    expect(Object.keys(MOVES_3D).sort()).toEqual(Object.keys(STEPS).sort());
    expect(move3dOf('push-up')).toBe(MOVES_3D['Push Ups']);
    expect(move3dOf('Leg Press')).toBeUndefined();
  });

  describe.each(Object.keys(MOVES_3D))('%s', (name) => {
    const frames = watch(name);

    it('has a place for every joint, above the floor', () => {
      for (const { x, y, z } of frames.flatMap(({ joints }) => joints)) {
        expect(Number.isFinite(x + y + z)).toBe(true);
        expect(y).toBeGreaterThan(0);
      }
    });

    it('reaches what he holds and stands on', () => {
      for (const { missed } of frames) {
        expect(missed.feet).toBeLessThan(0.03);
        // In a burpee the hands also move freely through the air.
        if (name !== 'Burpees') expect(missed.hands).toBeLessThan(0.03);
      }
    });

    it('moves without a jump, also where the loop starts again', () => {
      const step = MOVES_3D[name].seconds / FRAMES;
      frames.forEach(({ joints }, i) => {
        // Metres in a second: a fast hand in a real burpee comes close to this.
        expect(apart(joints, frames.at(i - 1)!.joints) / step).toBeLessThan(
          6.5,
        );
      });
    });
  });

  it.each(['Plank', 'Side Plank', 'Wall Sit', 'Dead Hang', 'Dip Support Hold'])(
    'holds still in %s',
    (name) => {
      const frames = watch(name);
      // He breathes, and hanging feet sway. One repetition moves 20 cm or more.
      const sway = frames.map(({ joints }) => apart(joints, frames[0].joints));
      expect(Math.max(...sway)).toBeLessThan(0.07);
    },
  );

  it.each([
    'Push Ups',
    'Pull Ups',
    'Chin Ups',
    'Triceps Dips',
    'Hanging Leg Raises',
  ])('keeps the hands in one place in %s', (name) => {
    const frames = watch(name);
    for (const { grips } of frames)
      expect(apart(grips, frames[0].grips)).toBeLessThan(0.02);
  });

  it.each(['Pull Ups', 'Chin Ups', 'Triceps Dips', 'Overhead Press'])(
    'goes all the way and back in %s',
    (name) => {
      const heights = watch(name).map(
        ({ joints, grips }) => grips[0].y - joints[1].y,
      );
      expect(Math.max(...heights) - Math.min(...heights)).toBeGreaterThan(0.2);
      expect(Math.abs(heights[0] - heights.at(-1)!)).toBeLessThan(0.02);
    },
  );
});
