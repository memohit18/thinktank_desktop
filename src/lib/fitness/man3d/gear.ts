import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
} from 'three';
import type { Rig } from './rig';

export type Gear =
  | { kind: 'dumbbells'; hands?: ('l' | 'r')[] }
  /** One dumbbell, upright between both hands. */
  | { kind: 'sharedDumbbell' }
  | { kind: 'barbell'; plate?: number; length?: number }
  | { kind: 'kettlebell'; hands: ('l' | 'r')[] }
  /** From a fixed place, from under the feet, or from hand to hand. */
  | { kind: 'band'; from: 'feet' | 'hands' | 'knees' | [y: number, z: number] }
  /** The flat top runs from z to z. `tilt` lifts the far (-z) part around `hinge`. */
  | {
      kind: 'bench';
      z: [number, number];
      x?: number;
      width?: number;
      tilt?: number;
      hinge?: number;
      height?: number;
      rollers?: [number, number];
    }
  | { kind: 'box'; z: number; height: number }
  | { kind: 'wall'; z: number }
  | { kind: 'post'; z: number }
  | { kind: 'pullUpBar'; height: number }
  | { kind: 'dipBars'; height: number; x: number }
  | { kind: 'treadmill'; slope: number }
  | { kind: 'mat'; z: [number, number]; across?: boolean };

const steel = new MeshStandardMaterial({
  color: '#55504c',
  roughness: 0.38,
  metalness: 0.65,
});
const iron = new MeshStandardMaterial({
  color: '#2f3038',
  roughness: 0.6,
  metalness: 0.25,
});
const pad = new MeshStandardMaterial({ color: '#3b3a44', roughness: 0.8 });
const wood = new MeshStandardMaterial({ color: '#b98f63', roughness: 0.85 });
const plaster = new MeshStandardMaterial({ color: '#d8c2a4', roughness: 0.95 });
const rubber = new MeshStandardMaterial({ color: '#2f8f7a', roughness: 0.7 });
const mat = new MeshStandardMaterial({ color: '#8fa597', roughness: 0.95 });

const UP = new Vector3(0, 1, 0);
const vec = (x: number, y: number, z: number) => new Vector3(x, y, z);

function part(geometry: BufferGeometry, material: MeshStandardMaterial) {
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

const box = (
  size: [number, number, number],
  at: [number, number, number],
  material = pad,
) => {
  const mesh = part(new BoxGeometry(...size), material);
  mesh.position.set(...at);
  return mesh;
};

/** A round rod that can be stretched between two places later. */
function rod(radius: number, material = steel) {
  const mesh = part(new CylinderGeometry(radius, radius, 1, 18), material);
  return Object.assign(mesh, {
    between(a: Vector3, b: Vector3) {
      const way = b.clone().sub(a);
      mesh.scale.y = Math.max(0.001, way.length());
      mesh.position.copy(a).addScaledVector(way, 0.5);
      mesh.quaternion.setFromUnitVectors(UP, way.normalize());
      return mesh;
    },
  });
}

/** Weights on a bar that lies along y, at both ends. */
function bar(
  length: number,
  radius: number,
  plates: [at: number, radius: number, width: number][],
) {
  const group = new Group();
  group.add(part(new CylinderGeometry(radius, radius, length, 16), steel));
  for (const [at, size, width] of plates)
    for (const end of [-1, 1]) {
      const plate = part(new CylinderGeometry(size, size, width, 30), iron);
      plate.position.y = end * at;
      group.add(plate);
    }
  return group;
}

const dumbbell = () =>
  bar(0.27, 0.014, [
    [0.078, 0.056, 0.03],
    [0.108, 0.048, 0.03],
  ]);

function kettlebell() {
  const group = new Group();
  const ball = part(new SphereGeometry(0.088, 28, 20), iron);
  ball.position.y = 0.135;
  const handle = part(new TorusGeometry(0.052, 0.013, 12, 28), steel);
  handle.position.y = 0.045;
  group.add(ball, handle);
  return group;
}

type Built = {
  group: Group;
  update: (rig: Rig) => void;
  /** Places that have to be in the picture, always and for this moment. */
  around: Vector3[];
  ends: (rig: Rig) => Vector3[];
};

/** The things he uses. What he holds follows his hands. */
export function buildGear(list: Gear[]): Built {
  const group = new Group();
  const around: Vector3[] = [];
  const updates: ((rig: Rig) => void)[] = [];
  const ends: ((rig: Rig) => Vector3[])[] = [];
  const add = (...meshes: (Mesh | Group)[]) => void group.add(...meshes);

  for (const gear of list) {
    if (gear.kind === 'dumbbells') {
      for (const side of gear.hands ?? (['l', 'r'] as const)) {
        const weight = dumbbell();
        add(weight);
        updates.push(({ grips }) => {
          weight.position.copy(grips[side].at);
          weight.quaternion.setFromUnitVectors(UP, grips[side].across);
        });
      }
    } else if (gear.kind === 'sharedDumbbell') {
      const weight = dumbbell();
      add(weight);
      updates.push(({ grips: { l, r } }) => {
        const way = l.fingers.clone().add(r.fingers).normalize();
        weight.position
          .copy(l.at)
          .add(r.at)
          .multiplyScalar(0.5)
          .addScaledVector(way, -0.02);
        weight.quaternion.setFromUnitVectors(UP, way);
      });
    } else if (gear.kind === 'barbell') {
      const { plate = 0.15, length = 1.5 } = gear;
      const weight = bar(length, 0.014, [
        [length / 2 - 0.09, plate, 0.035],
        [length / 2 - 0.05, plate * 0.8, 0.03],
      ]);
      add(weight);
      ends.push(({ grips: { l, r } }) => {
        const middle = l.at.clone().add(r.at).multiplyScalar(0.5);
        const half = l.at
          .clone()
          .sub(r.at)
          .normalize()
          .multiplyScalar(length / 2 - 0.06);
        return [middle.clone().add(half), middle.sub(half)].flatMap((end) =>
          [plate, -plate].map((y) => end.clone().add(vec(0, y, 0))),
        );
      });
      updates.push(({ grips: { l, r } }) => {
        weight.position.copy(l.at).add(r.at).multiplyScalar(0.5);
        weight.quaternion.setFromUnitVectors(
          UP,
          l.at.clone().sub(r.at).normalize(),
        );
      });
    } else if (gear.kind === 'kettlebell') {
      const weight = kettlebell();
      add(weight);
      updates.push((rig) => {
        const held = gear.hands.map((side) => rig.grips[side]);
        const bell = rig.bell;
        const way = vec(0, 0, 0);
        weight.position.set(0, 0, 0);
        for (const grip of held) {
          way
            .addScaledVector(grip.fingers, 1 - bell)
            .addScaledVector(grip.palm, -bell);
          weight.position.addScaledVector(grip.at, 1 / held.length);
        }
        weight.quaternion.setFromUnitVectors(UP, way.normalize());
      });
    } else if (gear.kind === 'band') {
      const { from } = gear;
      if (from === 'knees') {
        const sides = [0, 1].map(() => rod(0.016, rubber));
        add(...sides);
        updates.push((rig) => {
          const [l, r] = ['l', 'r'].map((side) =>
            rig.at(`calf_${side}`).lerp(rig.at(`thigh_${side}`), 0.16),
          );
          l.x += 0.06;
          r.x -= 0.06;
          [0.075, -0.07].forEach((z, i) =>
            sides[i].between(
              l.clone().add(vec(0, 0, z)),
              r.clone().add(vec(0, 0, z)),
            ),
          );
        });
      } else if (from === 'hands') {
        const strap = rod(0.011, rubber);
        add(strap);
        updates.push(({ grips: { l, r } }) => void strap.between(l.at, r.at));
      } else {
        for (const side of ['l', 'r'] as const) {
          const strap = rod(0.009, rubber);
          add(strap);
          updates.push((rig) => {
            const start =
              from === 'feet'
                ? rig.at(`ball_${side}`).add(vec(0, -0.005, -0.03))
                : vec(side === 'l' ? 0.03 : -0.03, from[0], from[1]);
            strap.between(start, rig.grips[side].at);
          });
        }
        if (from !== 'feet') {
          add(rod(0.03).between(vec(0, 0, from[1]), vec(0, 1.75, from[1])));
          around.push(vec(0, 0, from[1]), vec(0, 1.75, from[1]));
        }
      }
    } else if (gear.kind === 'bench') {
      const {
        z,
        x = 0,
        width = 0.3,
        tilt = 0,
        hinge = z[1],
        height = 0.45,
        rollers,
      } = gear;
      const lie = (a: number, b: number) =>
        box([width, 0.07, b - a], [x, height - 0.035, (a + b) / 2]);
      if (tilt) {
        const back = new Group();
        back.position.set(x, height - 0.035, hinge);
        back.add(box([width, 0.07, hinge - z[0]], [0, 0, (z[0] - hinge) / 2]));
        back.rotation.x = (tilt * Math.PI) / 180;
        add(back);
        if (hinge < z[1]) add(lie(hinge, z[1]));
      } else add(lie(...z));
      const top = (at: number) =>
        height -
        0.06 +
        (at < hinge ? Math.tan((tilt * Math.PI) / 180) * (hinge - at) : 0);
      if (width > 0.6) {
        for (const end of [-1, 1])
          for (const at of [z[0] + 0.05, z[1] - 0.05])
            add(
              rod(0.018).between(
                vec(x + end * (width / 2 - 0.08), 0, at),
                vec(x + end * (width / 2 - 0.08), height - 0.05, at),
              ),
            );
      } else {
        for (const at of [z[0] + 0.14, z[1] - 0.14]) {
          add(rod(0.024).between(vec(x, 0.02, at), vec(x, top(at), at)));
          add(
            rod(0.02).between(vec(x - 0.2, 0.02, at), vec(x + 0.2, 0.02, at)),
          );
        }
        add(
          rod(0.02).between(
            vec(x, 0.02, z[0] + 0.14),
            vec(x, 0.02, z[1] - 0.14),
          ),
        );
      }
      if (rollers) {
        const [ry, rz] = rollers;
        const roll = part(new CylinderGeometry(0.045, 0.045, 0.44, 22), pad);
        roll.rotation.z = Math.PI / 2;
        roll.position.set(x, ry, rz);
        add(
          roll,
          rod(0.02).between(vec(x, height - 0.06, z[1] - 0.06), vec(x, ry, rz)),
        );
      }
      for (const end of [-1, 1])
        for (const at of z)
          around.push(
            vec(x + (end * width) / 2, 0, at),
            vec(x + (end * width) / 2, top(at) + 0.06, at),
          );
    } else if (gear.kind === 'box') {
      add(box([0.62, gear.height, 0.42], [0, gear.height / 2, gear.z], wood));
      around.push(vec(-0.31, 0, gear.z - 0.21), vec(0.31, 0, gear.z + 0.21));
    } else if (gear.kind === 'wall') {
      add(box([1.3, 1.9, 0.06], [0, 0.95, gear.z], plaster));
      around.push(vec(0.5, 0, gear.z), vec(-0.5, 1.7, gear.z));
    } else if (gear.kind === 'post') {
      add(box([0.7, 1.9, 0.05], [0, 0.95, gear.z], plaster));
      around.push(vec(0.3, 0, gear.z), vec(-0.3, 1.8, gear.z));
    } else if (gear.kind === 'pullUpBar') {
      const { height: h } = gear;
      add(rod(0.016).between(vec(-0.74, h, 0), vec(0.74, h, 0)));
      for (const end of [-0.74, 0.74]) {
        add(rod(0.028).between(vec(end, 0, 0), vec(end, h, 0)));
        add(rod(0.024).between(vec(end, 0.024, -0.32), vec(end, 0.024, 0.32)));
      }
      around.push(
        vec(-0.76, h, 0),
        vec(0.76, h, 0),
        vec(0.74, 0, 0),
        vec(-0.74, 0, 0),
      );
    } else if (gear.kind === 'dipBars') {
      for (const end of [-gear.x, gear.x]) {
        add(
          rod(0.018).between(
            vec(end, gear.height, -0.3),
            vec(end, gear.height, 0.3),
          ),
        );
        for (const at of [-0.27, 0.27])
          add(rod(0.022).between(vec(end, 0, at), vec(end, gear.height, at)));
      }
      around.push(vec(-gear.x, 0, -0.3), vec(gear.x, 0, 0.3));
    } else if (gear.kind === 'treadmill') {
      const tilt = new Group();
      tilt.rotation.x = -Math.atan(gear.slope);
      const belt = box([0.5, 0.05, 1.5], [0, 0.125, 0], iron);
      tilt.add(belt);
      for (const end of [-0.29, 0.29])
        tilt.add(box([0.08, 0.08, 1.56], [end, 0.12, 0], pad));
      add(tilt);
      for (const end of [-0.33, 0.33]) {
        add(rod(0.026).between(vec(end, 0.05, 0.68), vec(end, 1.12, 0.84)));
        add(rod(0.018).between(vec(end, 1.02, 0.83), vec(end, 1.0, 0.5)));
        add(rod(0.02).between(vec(end, 0.02, -0.72), vec(end, 0.1, -0.72)));
      }
      const screen = box([0.7, 0.26, 0.05], [0, 1.18, 0.86]);
      screen.rotation.x = -0.5;
      add(screen);
      around.push(
        vec(-0.33, 0, -0.78),
        vec(0.33, 0, 0.78),
        vec(0.33, 1.3, 0.9),
      );
    } else if (gear.kind === 'mat') {
      const [a, b] = gear.z;
      const middle = (a + b) / 2;
      const size: [number, number, number] = gear.across
        ? [b - a, 0.012, 0.66]
        : [0.66, 0.012, b - a];
      const sheet = box(
        size,
        gear.across ? [middle, -0.004, 0.05] : [0, -0.004, middle],
        mat,
      );
      sheet.castShadow = false;
      add(sheet);
    }
  }
  return {
    group,
    around,
    update: (rig) => updates.forEach((update) => update(rig)),
    ends: (rig) => ends.flatMap((end) => end(rig)),
  };
}
