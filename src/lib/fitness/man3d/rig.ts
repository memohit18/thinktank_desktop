import { Matrix4, Quaternion, Vector3, type Object3D } from 'three';
import { valueOf, type Field, type Side, type Values } from './pose';

const RAD = Math.PI / 180;
const vec = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const AXIS = { x: vec(1), y: vec(0, 1), z: vec(0, 0, 1) };
const turnBy = (axis: keyof typeof AXIS, degrees: number) =>
  new Quaternion().setFromAxisAngle(AXIS[axis], degrees * RAD);

function frame(along: Vector3, side: Vector3) {
  const x = along.clone().normalize();
  const z = x.clone().cross(side).normalize();
  return new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(x, z.clone().cross(x), z),
  );
}
/** The turn that brings one direction and its side onto another pair. */
const carry = (a: Vector3, aSide: Vector3, b: Vector3, bSide: Vector3) =>
  frame(b, bSide).multiply(frame(a, aSide).invert());

export type Grip = {
  at: Vector3;
  fingers: Vector3;
  palm: Vector3;
  across: Vector3;
};

/** Moves the bones of the model: hands and feet go where they should, the rest follows. */
export class Rig {
  private bones: Record<string, Object3D> = {};
  private place: Record<string, Vector3> = {};
  private rest: Record<string, Quaternion> = {};
  grips!: Record<Side, Grip>;
  /** 0: a kettlebell hangs from the hand, 1: it lies on the back of the forearm. */
  bell = 0;
  /** How far a hand or a foot is from where it should be, in metres. */
  missed = { hands: 0, feet: 0 };

  constructor(root: Object3D) {
    root.updateWorldMatrix(true, true);
    root.traverse((node) => {
      if (
        !/^(pelvis|spine|neck|Head|clavicle|upperarm|lowerarm|hand|index|middle|ring|pinky|thumb|thigh|calf|foot|ball)/.test(
          node.name,
        )
      )
        return;
      this.bones[node.name] = node;
      this.place[node.name] = node.getWorldPosition(vec());
      this.rest[node.name] = node.getWorldQuaternion(new Quaternion());
    });
  }

  at(name: string) {
    this.bones[name].updateWorldMatrix(true, false);
    return this.bones[name].getWorldPosition(vec());
  }

  private turn(name: string, by: Quaternion) {
    const bone = this.bones[name];
    bone.parent!.updateWorldMatrix(true, false);
    const parent = bone.parent!.getWorldQuaternion(new Quaternion());
    bone.quaternion.copy(
      parent.invert().multiply(by.clone().multiply(this.rest[name])),
    );
  }

  private length = (a: string, b: string) =>
    this.place[a].distanceTo(this.place[b]);

  /** Two bones to a target, with the joint between them toward `pole`. */
  private limb(
    [top, middle, end]: [string, string, string],
    target: Vector3,
    pole: Vector3,
    restPole: Vector3,
  ) {
    const from = this.at(top);
    const [l1, l2] = [this.length(top, middle), this.length(middle, end)];
    const way = target.clone().sub(from);
    const reach = Math.min(way.length(), (l1 + l2) * 0.9985);
    const missed = way.length() - reach;
    way.normalize();
    const cos = Math.min(
      1,
      (l1 * l1 + reach * reach - l2 * l2) / (2 * l1 * reach),
    );
    const side = pole.clone().addScaledVector(way, -pole.dot(way)).normalize();
    const upper = way
      .clone()
      .multiplyScalar(cos)
      .addScaledVector(side, Math.sqrt(1 - cos * cos));
    const lower = way
      .clone()
      .multiplyScalar(reach)
      .addScaledVector(upper, -l1)
      .normalize();
    const hinge = side.clone().cross(way);
    const restUpper = this.place[middle].clone().sub(this.place[top]);
    const restLower = this.place[end].clone().sub(this.place[middle]);
    const restHinge = restPole.clone().cross(restUpper).normalize();
    this.turn(top, carry(restUpper, restHinge, upper, hinge));
    const turned = carry(restLower, restHinge, lower, hinge);
    this.turn(middle, turned);
    return { turned, missed };
  }

  pose(pose: Values, hold: 'feet' | 'hands' | 'none' = 'feet') {
    const get = (field: Field, side?: Side) => valueOf(pose, field, side);
    this.bell = get('bell');
    const roll = turnBy('z', get('roll'));
    const lean = (degrees: number) =>
      roll.clone().multiply(turnBy('x', degrees));
    const spine = (part: number) =>
      lean(get('pelvis') + (get('chest') - get('pelvis')) * part).multiply(
        turnBy('y', get('twist') * part),
      );
    const chest = spine(1);
    const hips = vec(get('hipX'), get('hipY'), get('hipZ'));
    const setHips = () => {
      const bone = this.bones.pelvis;
      bone.parent!.updateWorldMatrix(true, false);
      bone.position.copy(bone.parent!.worldToLocal(hips.clone()));
    };
    setHips();
    this.turn('pelvis', lean(get('pelvis')));
    this.turn('spine_01', spine(0.3));
    this.turn('spine_02', spine(0.68));
    this.turn('spine_03', chest);
    this.turn(
      'neck_01',
      lean((get('chest') + get('head')) / 2).multiply(
        turnBy('y', get('twist') * 0.6),
      ),
    );
    this.turn(
      'Head',
      lean(get('head')).multiply(turnBy('y', get('twist') * 0.4)),
    );
    for (const side of ['l', 'r'] as const) {
      const m = side === 'l' ? 1 : -1;
      this.turn(
        `clavicle_${side}`,
        chest
          .clone()
          .multiply(turnBy('z', m * get('shrug', side)))
          .multiply(turnBy('y', -m * get('reach', side))),
      );
    }
    // Straight legs or arms that do not quite reach pull the body along.
    for (let i = 0; i < 6 && hold !== 'none'; i += 1) {
      let moved = false;
      for (const side of ['l', 'r'] as const) {
        const isLeg = hold === 'feet';
        if (isLeg && get('free', side) > 0.5) continue;
        const from = this.at(`${isLeg ? 'thigh' : 'upperarm'}_${side}`);
        const to = isLeg ? this.ankle(get, side) : this.wrist(get, side, chest);
        const reach = isLeg
          ? this.length('thigh_l', 'calf_l') + this.length('calf_l', 'foot_l')
          : this.length('upperarm_l', 'lowerarm_l') +
            this.length('lowerarm_l', 'hand_l');
        const way = to.sub(from);
        const over = way.length() - reach * 0.998;
        if (over <= 0) continue;
        hips.addScaledVector(way.normalize(), over);
        setHips();
        moved = true;
      }
      if (!moved) break;
    }
    this.missed = { hands: 0, feet: 0 };
    this.grips = {
      l: this.arm(get, 'l', chest),
      r: this.arm(get, 'r', chest),
    };
    this.leg(get, 'l', roll);
    this.leg(get, 'r', roll);
  }

  private wrist(
    get: (f: Field, s?: Side) => number,
    side: Side,
    chest: Quaternion,
  ) {
    const m = side === 'l' ? 1 : -1;
    const hand = vec(m * get('hx', side), get('hy', side), get('hz', side));
    return get('from', side) > 0.5
      ? hand.applyQuaternion(chest).add(this.at(`upperarm_${side}`))
      : hand;
  }

  private arm(
    get: (field: Field, side?: Side) => number,
    side: Side,
    chest: Quaternion,
  ): Grip {
    const m = side === 'l' ? 1 : -1;
    const v = (x: Field, y: Field, z: Field) =>
      vec(m * get(x, side), get(y, side), get(z, side));
    let target: Vector3;
    let pole: Vector3;
    let fingers: Vector3;
    let palm: Vector3;
    if (get('fk', side) > 0.5) {
      const raise = get('raise', side) * RAD;
      const flex = get('flex', side) * RAD;
      const swing = chest.clone().multiply(turnBy('z', m * get('out', side)));
      const upper = vec(0, -Math.cos(raise), Math.sin(raise)).applyQuaternion(
        swing,
      );
      const bend = vec(0, Math.sin(raise), Math.cos(raise)).applyQuaternion(
        swing,
      );
      fingers = upper
        .clone()
        .multiplyScalar(Math.cos(flex))
        .addScaledVector(bend, Math.sin(flex));
      palm = upper
        .clone()
        .multiplyScalar(-Math.sin(flex))
        .addScaledVector(bend, Math.cos(flex))
        .applyAxisAngle(fingers, m * get('turn', side) * RAD);
      target = this.at(`upperarm_${side}`)
        .addScaledVector(upper, this.length('upperarm_l', 'lowerarm_l'))
        .addScaledVector(fingers, this.length('lowerarm_l', 'hand_l'));
      pole = bend.clone().negate();
    } else {
      target = this.wrist(get, side, chest);
      pole = v('ex', 'ey', 'ez');
      fingers = v('fx', 'fy', 'fz').normalize();
      palm = v('px', 'py', 'pz');
      if (get('from', side) > 0.5)
        for (const way of [pole, fingers, palm]) way.applyQuaternion(chest);
    }
    palm.addScaledVector(fingers, -palm.dot(fingers)).normalize();
    const hand = carry(vec(m), vec(0, -1), fingers, palm);
    const { turned, missed } = this.limb(
      [`upperarm_${side}`, `lowerarm_${side}`, `hand_${side}`],
      target,
      pole,
      vec(0, 0, -1),
    );
    this.missed.hands = Math.max(this.missed.hands, missed);
    // The forearm takes part of the turn of the hand, or the wrist would wring.
    const twist = turned.clone().invert().multiply(hand);
    const along = new Quaternion(twist.x, 0, 0, twist.w).normalize();
    this.turn(
      `lowerarm_${side}`,
      turned.clone().multiply(new Quaternion().slerp(along, 0.55)),
    );
    this.turn(`hand_${side}`, hand);
    const curl = get('curl', side);
    for (const [finger, more] of [
      ['index', 1],
      ['middle', 1.03],
      ['ring', 1.06],
      ['pinky', 1.1],
    ] as const) {
      [0.75, 1.9, 2.7].forEach((part, i) =>
        this.turn(
          `${finger}_0${i + 1}_${side}`,
          hand.clone().multiply(turnBy('z', -m * curl * more * part)),
        ),
      );
    }
    [0.5, 1, 1.5].forEach((part, i) =>
      this.turn(
        `thumb_0${i + 1}_${side}`,
        hand
          .clone()
          .multiply(turnBy('x', get('thumb', side)))
          .multiply(turnBy('y', m * get('thumbIn', side) * part)),
      ),
    );
    return {
      at: this.at(`hand_${side}`)
        .addScaledVector(fingers, 0.085)
        .addScaledVector(palm, 0.03),
      fingers,
      palm,
      across: AXIS.z.clone().applyQuaternion(hand),
    };
  }

  private footTurn(get: (f: Field, s?: Side) => number, side: Side) {
    return turnBy('y', (side === 'l' ? 1 : -1) * get('toeOut', side));
  }

  private ankle(get: (f: Field, s?: Side) => number, side: Side) {
    const m = side === 'l' ? 1 : -1;
    const back = this.place[`foot_${side}`]
      .clone()
      .sub(this.place[`ball_${side}`]);
    return vec(
      m * get('ballX', side),
      get('ballY', side),
      get('ballZ', side),
    ).add(
      back.applyQuaternion(
        this.footTurn(get, side).multiply(turnBy('x', get('foot', side))),
      ),
    );
  }

  private leg(
    get: (field: Field, side?: Side) => number,
    side: Side,
    roll: Quaternion,
  ) {
    const m = side === 'l' ? 1 : -1;
    const bones: [string, string, string] = [
      `thigh_${side}`,
      `calf_${side}`,
      `foot_${side}`,
    ];
    if (get('free', side) > 0.5) {
      const [thigh, knee] = [get('thigh', side), get('knee', side)];
      const open = m * Math.tan(get('legOut', side) * RAD);
      const way = (degrees: number) =>
        vec(open, -Math.cos(degrees * RAD), Math.sin(degrees * RAD))
          .normalize()
          .applyQuaternion(roll);
      const target = this.at(bones[0])
        .addScaledVector(way(thigh), this.length('thigh_l', 'calf_l'))
        .addScaledVector(way(thigh - knee), this.length('calf_l', 'foot_l'));
      const front = vec(0, Math.sin(thigh * RAD), Math.cos(thigh * RAD));
      this.limb(bones, target, front.applyQuaternion(roll), vec(0, 0, 1));
      const foot = roll
        .clone()
        .multiply(turnBy('x', knee - thigh + get('point', side)));
      this.turn(bones[2], foot);
      this.turn(`ball_${side}`, foot);
      return;
    }
    const pole = vec(
      m * get('kneeX', side),
      get('kneeY', side),
      get('kneeZ', side),
    );
    const { missed } = this.limb(
      bones,
      this.ankle(get, side),
      pole,
      vec(0, 0, 1),
    );
    this.missed.feet = Math.max(this.missed.feet, missed);
    const yaw = this.footTurn(get, side);
    this.turn(bones[2], yaw.clone().multiply(turnBy('x', get('foot', side))));
    this.turn(`ball_${side}`, yaw.multiply(turnBy('x', get('toe', side))));
  }
}
