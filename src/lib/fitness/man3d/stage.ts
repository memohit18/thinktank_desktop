import {
  ACESFilmicToneMapping,
  BufferAttribute,
  Color,
  DirectionalLight,
  DoubleSide,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  SkinnedMesh,
  Vector3,
  WebGLRenderer,
  type Group,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { buildGear } from './gear';
import type { Move3d } from './move';
import { glowAt } from './muscles';
import { valueOf } from './pose';
import { Rig } from './rig';

export const BACKDROP = '#EEDDC6';
const RAD = Math.PI / 180;
const FOV = 26;

type Scenery = {
  gear: Group;
  update?: (rig: Rig) => void;
  glow: BufferAttribute;
  /** Everything that has to stay in the picture. */
  points: Vector3[];
};

/**
 * One man and one WebGL view for the whole app: phones allow only a few of them.
 * Every card asks for its picture and gets it on its own flat canvas.
 */
export class Stage {
  readonly rig: Rig;
  private scene = new Scene();
  private camera = new PerspectiveCamera(FOV, 1, 0.1, 40);
  private key = new DirectionalLight('#fff1dd', 2.5);
  private rim = new DirectionalLight('#cfd6ff', 1.3);
  private work = { value: 0 };
  private body: SkinnedMesh;
  private shorts: SkinnedMesh;
  private sceneries = new Map<Move3d, Scenery>();
  private shown?: Scenery;

  constructor(
    private renderer: WebGLRenderer,
    man: Group,
  ) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.toneMapping = ACESFilmicToneMapping;
    const { scene, key, rim } = this;
    scene.background = new Color(BACKDROP);
    const room = new PMREMGenerator(renderer);
    scene.environment = room.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.42;
    room.dispose();
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 4;
    key.shadow.normalBias = 0.02;
    Object.assign(key.shadow.camera, {
      left: -1.9,
      right: 1.9,
      top: 2.6,
      bottom: -1.9,
      near: 0.5,
      far: 10,
    });
    const floor = new Mesh(
      new PlaneGeometry(30, 30),
      new ShadowMaterial({ opacity: 0.26, color: '#5b3a22' }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.002;
    floor.receiveShadow = true;
    scene.add(key, rim, floor, man);
    this.rig = new Rig(man);

    let body: SkinnedMesh | undefined;
    man.traverse((node) => {
      if (!(node instanceof SkinnedMesh)) return;
      node.frustumCulled = false;
      node.castShadow = true;
      node.receiveShadow = true;
      if (/Body/.test(node.name)) body = node;
    });
    if (!body) throw new Error('The 3D man has no body');
    this.body = body;
    this.shorts = this.dress(body);
  }

  /** Skin that can glow, and shorts cut from a second, slightly larger skin. */
  private dress(body: SkinnedMesh) {
    const work = this.work;
    const skin = (body.material as MeshStandardMaterial).clone();
    skin.onBeforeCompile = (shader) => {
      shader.uniforms.work = work;
      shader.vertexShader =
        'attribute float glow;varying float vGlow;varying vec3 vRest;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvGlow=glow;vRest=position;',
        );
      shader.fragmentShader =
        'uniform float work;varying float vGlow;varying vec3 vRest;\n' +
        shader.fragmentShader
          .replace(
            '#include <clipping_planes_fragment>',
            'if(vRest.y<1.085&&vRest.y>.67&&abs(vRest.x)<.3)discard;',
          )
          // The legs of the model are painted darker than the rest of him.
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
diffuseColor.rgb*=mix(vec3(1.75,1.9,1.95),vec3(1.),smoothstep(.5,.95,vRest.y));
float g=smoothstep(0.,.8,vGlow)*work;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.1,.04),g*.8);`,
          )
          .replace(
            '#include <emissivemap_fragment>',
            '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.15,.015,.003)*g;',
          );
    };
    body.material = skin;

    const cloth = body.geometry.clone();
    const [from, normal] = [
      body.geometry.attributes.position,
      body.geometry.attributes.normal,
    ];
    const place = new Float32Array(from.count * 3);
    const rest = new Float32Array(from.count * 3);
    for (let i = 0; i < from.count; i += 1) {
      const y = from.getY(i);
      const loose =
        y < 0.86 ? 0.012 + 0.02 * Math.min(1, (0.86 - y) / 0.2) : 0.011;
      rest.set([from.getX(i), y, from.getZ(i)], i * 3);
      place.set(
        [
          from.getX(i) + normal.getX(i) * loose,
          y + normal.getY(i) * loose * 0.3,
          from.getZ(i) + normal.getZ(i) * loose,
        ],
        i * 3,
      );
    }
    cloth.setAttribute('position', new BufferAttribute(place, 3));
    cloth.setAttribute('rest', new BufferAttribute(rest, 3));
    const fabric = new MeshStandardMaterial({
      color: '#3d4457',
      roughness: 0.85,
      side: DoubleSide,
    });
    fabric.onBeforeCompile = (shader) => {
      shader.uniforms.work = work;
      shader.vertexShader =
        'attribute float glow;attribute vec3 rest;varying float vGlow;varying vec3 vRest;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvGlow=glow;vRest=rest;',
        );
      shader.fragmentShader =
        'uniform float work;varying float vGlow;varying vec3 vRest;\n' +
        shader.fragmentShader
          .replace(
            '#include <clipping_planes_fragment>',
            'if(vRest.y>1.1||vRest.y<.635||abs(vRest.x)>.3)discard;',
          )
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
if(vRest.y>1.068)diffuseColor.rgb*=.55;if(vRest.y<.645)diffuseColor.rgb*=.7;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.07,.03),smoothstep(0.,.8,vGlow)*work*.75);`,
          );
    };
    const shorts = new SkinnedMesh(cloth, fabric);
    shorts.bind(body.skeleton, body.bindMatrix);
    shorts.castShadow = true;
    shorts.receiveShadow = true;
    shorts.frustumCulled = false;
    body.parent!.add(shorts);
    return shorts;
  }

  private sceneryOf(move: Move3d): Scenery {
    const known = this.sceneries.get(move);
    if (known) return known;
    const { group, update, around, ends } = buildGear(move.gear);
    const { position, normal } = this.body.geometry.attributes;
    const glow = new BufferAttribute(new Float32Array(position.count), 1);
    for (let i = 0; i < position.count; i += 1)
      glow.setX(
        i,
        glowAt(
          move.muscles,
          [position.getX(i), position.getY(i), position.getZ(i)],
          normal.getZ(i),
        ),
      );
    const points = [...around];
    for (let i = 0; i < 16; i += 1) {
      this.rig.pose(move.at(i / 16), move.hold);
      for (const side of ['l', 'r'] as const) {
        points.push(
          this.rig.grips[side].at
            .clone()
            .addScaledVector(this.rig.grips[side].fingers, 0.07),
          ...['lowerarm', 'calf', 'foot', 'ball'].map((bone) =>
            this.rig.at(`${bone}_${side}`),
          ),
        );
      }
      const head = this.rig.at('Head');
      points.push(
        head
          .clone()
          .add(head.clone().sub(this.rig.at('neck_01')).multiplyScalar(2.6)),
        // The hair, when he bends over.
        head.clone().add(new Vector3(0, 0.17, 0)),
        this.rig.at('pelvis'),
        ...ends(this.rig),
      );
    }
    const made = { gear: group, update, glow, points };
    this.sceneries.set(move, made);
    return made;
  }

  /** As close as possible, with nothing cut off at any moment. */
  private aim(
    { view: [around, above] }: Move3d,
    points: Vector3[],
    aspect: number,
  ) {
    const { camera, key, rim } = this;
    const away = new Vector3(
      Math.sin(around * RAD) * Math.cos(above * RAD),
      Math.sin(above * RAD),
      Math.cos(around * RAD) * Math.cos(above * RAD),
    );
    const right = new Vector3(0, 1, 0).cross(away).normalize();
    const up = away.clone().cross(right);
    const high = Math.tan((FOV / 2) * RAD);
    const wide = high * aspect;
    const middle = new Vector3();
    let distance = 0;
    // The middle of the picture depends on the distance a little, so look twice.
    for (let i = 0; i < 3; i += 1) {
      const sides = {
        left: Infinity,
        right: -Infinity,
        bottom: Infinity,
        top: -Infinity,
      };
      distance = 0;
      for (const point of points) {
        const to = point.clone().sub(middle);
        const [x, y, near] = [to.dot(right), to.dot(up), to.dot(away)];
        distance = Math.max(
          distance,
          near + (Math.abs(x) + 0.11) / wide,
          near + (Math.abs(y) + 0.1) / high,
        );
      }
      for (const point of points) {
        const to = point.clone().sub(middle);
        const scale = distance / (distance - to.dot(away));
        const [x, y] = [to.dot(right) * scale, to.dot(up) * scale];
        sides.left = Math.min(sides.left, x);
        sides.right = Math.max(sides.right, x);
        sides.bottom = Math.min(sides.bottom, y);
        sides.top = Math.max(sides.top, y);
      }
      if (i < 2)
        middle
          .addScaledVector(right, (sides.left + sides.right) / 2)
          .addScaledVector(up, (sides.bottom + sides.top) / 2);
    }
    camera.position.copy(middle).addScaledVector(away, distance);
    camera.lookAt(middle);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const light = (
      turn: number,
      height: number,
      far: number,
    ): [number, number, number] => [
      Math.sin(around * RAD + turn) * far,
      height,
      Math.cos(around * RAD + turn) * far,
    ];
    key.position.set(...light(-0.75, 4.2, 3.2));
    rim.position.set(...light(2.5, 2.6, 3.4));
  }

  /** Gets the 3D programs ready in the background, so that a tap never waits. */
  async prepare() {
    await this.renderer.compileAsync(this.scene, this.camera);
  }

  onLost(listener: () => void) {
    this.renderer.domElement.addEventListener('webglcontextlost', listener);
  }

  /** Draws one moment (0 to 1) of a movement onto a flat canvas. */
  paint(move: Move3d, time: number, canvas: HTMLCanvasElement) {
    if (this.renderer.getContext().isContextLost())
      throw new Error('The 3D view was lost');
    const { width, height } = canvas;
    const flat = canvas.getContext('2d');
    if (!flat || !width || !height) return;
    const scenery = this.sceneryOf(move);
    if (this.shown !== scenery) {
      if (this.shown) this.scene.remove(this.shown.gear);
      this.scene.add(scenery.gear);
      this.body.geometry.setAttribute('glow', scenery.glow);
      this.shorts.geometry.setAttribute('glow', scenery.glow);
      this.shown = scenery;
    }
    const pose = move.at(time);
    this.rig.pose(pose, move.hold);
    scenery.update?.(this.rig);
    this.work.value = valueOf(pose, 'work');
    this.aim(move, scenery.points, width / height);
    const { domElement } = this.renderer;
    if (domElement.width !== width || domElement.height !== height)
      this.renderer.setSize(width, height, false);
    this.renderer.render(this.scene, this.camera);
    flat.drawImage(domElement, 0, 0);
  }
}

let stage: Promise<Stage> | undefined;
/** Set once this device turns out to have no 3D hardware. */
let isTooSlow = false;

/** Some browsers do not admit it when asked, but the name of the device does. */
function isSoftware(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
  return /swiftshader|llvmpipe|software|basic render/i.test(String(name));
}

async function makeStage() {
  if (isTooSlow) throw new Error('No 3D hardware');
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      antialias: true,
      powerPreference: 'low-power',
      // 3D without hardware stops the whole page for seconds.
      failIfMajorPerformanceCaveat: true,
    });
    if (isSoftware(renderer.getContext())) {
      renderer.dispose();
      renderer.forceContextLoss();
      throw new Error('No 3D hardware');
    }
  } catch (error) {
    isTooSlow = true;
    throw error;
  }
  const { scene } = await new GLTFLoader().loadAsync('/fitness/man.glb');
  const made = new Stage(renderer, scene);
  await made.prepare();
  return made;
}

/** The one stage, made when the first movement is shown. */
export function getStage() {
  if (stage) return stage;
  const made = makeStage();
  stage = made;
  // After a lost connection, or a view that the phone took away, the next card
  // starts again.
  const forget = () => {
    if (stage === made) stage = undefined;
  };
  made.then((it) => it.onLost(forget)).catch(forget);
  return made;
}
