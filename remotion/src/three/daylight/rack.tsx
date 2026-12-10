// The rack railway (first made for v-20261130-71, the Nilgiri Mountain Railway): a misty hillside of tea gardens,
// a metre-gauge track with an Abt-style rack (two toothed bars, teeth staggered half a pitch) in the middle, a
// small black steam tank engine with its pinion (two toothed discs) and rack drive (cylinder, piston rod, crank on
// the pinion axle), blue-and-cream coaches, a gradient post and a free camera. Pure functions of the frame. Track
// coordinates: x along the track (uphill +x), y up from the sleepers, z across (+z toward the valley); `Slope`
// tilts them onto the hill.
import { RoundedBox } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { dirtMap, leafMap, paintedIron } from "./materials";
import { Tree } from "./models";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

export type { V3 };
const TAU = Math.PI * 2;
/** the drawn slope (simplified: a little steeper than the real line so it reads on a phone) */
export const TH = Math.atan(0.18);
const G = Math.tan(TH);
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** 0..1 over `len` frames from `at`, eased */
export const k01 = (f: number, at: number, len: number) => ease(clamp01((f - at) / Math.max(1, len)));

/** a point in track coordinates, in the world */
export function world(x: number, y: number, z: number): V3 {
  return [x * Math.cos(TH) - y * Math.sin(TH), x * Math.sin(TH) + y * Math.cos(TH), z];
}

// ---- the rack and the pinion ---------------------------------------------------------------------

export const PITCH = 0.12;
export const TEETH = 16;
export const PR = (TEETH * PITCH) / TAU; // pitch radius of the pinion
export const RAIL_TOP = 0.16;
export const RACK_Y = 0.21; // the rack's pitch line
export const PIN_DX = -0.2; // the pinion's place on the engine, from its centre
export const PIN_Y = RACK_Y + PR;
/** the pinion's turn for an engine at `s`: it rolls along the rack, a tooth in a gap */
export const pinionRot = (s: number) => -(s + PIN_DX - PITCH / 2) / PR;

function rackShape(len: number): THREE.Shape {
  const sh = new THREE.Shape();
  const lo = RACK_Y - 0.13, root = RACK_Y - 0.03, tip = RACK_Y + 0.03;
  sh.moveTo(0, lo);
  sh.lineTo(0, root);
  const n = Math.round(len / PITCH);
  for (let i = 0; i < n; i++) {
    const x0 = i * PITCH;
    sh.lineTo(x0 + PITCH * 0.08, root);
    sh.lineTo(x0 + PITCH * 0.22, tip);
    sh.lineTo(x0 + PITCH * 0.42, tip);
    sh.lineTo(x0 + PITCH * 0.56, root);
    sh.lineTo(x0 + PITCH, root);
  }
  sh.lineTo(n * PITCH, lo);
  sh.lineTo(0, lo);
  return sh;
}
function gearShape(): THREE.Shape {
  const sh = new THREE.Shape();
  const rr = PR - 0.035, rt = PR + 0.03;
  for (let i = 0; i < TEETH; i++) {
    const a = (i / TEETH) * TAU, w = TAU / TEETH;
    const pts: [number, number][] = [[a - w * 0.5, rr], [a - w * 0.2, rr], [a - w * 0.1, rt], [a + w * 0.1, rt], [a + w * 0.2, rr]];
    pts.forEach(([ang, rad], j) => {
      const x = Math.cos(ang - Math.PI / 2) * rad, y = Math.sin(ang - Math.PI / 2) * rad;
      if (i === 0 && j === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
    });
  }
  sh.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.06, 0, TAU, true);
  sh.holes.push(hole);
  return sh;
}
const RACK_LEN = 14.4;
let rackGeo: THREE.ExtrudeGeometry | null = null;
let gearGeo: THREE.ExtrudeGeometry | null = null;
const getRack = () => (rackGeo ??= new THREE.ExtrudeGeometry(rackShape(RACK_LEN), { depth: 0.032, bevelEnabled: false, curveSegments: 1 }));
const getGear = () => (gearGeo ??= new THREE.ExtrudeGeometry(gearShape(), { depth: 0.04, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1, curveSegments: 4 }));

// ---- materials -------------------------------------------------------------------------------------

const useMats = () => useMemo(() => {
  const steel = finish(new THREE.MeshStandardMaterial({ color: "#9a9ea2", roughness: 0.35, metalness: 0.9 }));
  const railSide = finish(new THREE.MeshStandardMaterial({ color: "#5b4636", roughness: 0.8, metalness: 0.5 }));
  const rack = finish(new THREE.MeshStandardMaterial({ color: "#7d8084", roughness: 0.4, metalness: 0.85 }));
  const sleeper = finish(new THREE.MeshStandardMaterial({ color: "#4a3c30", roughness: 0.9 }));
  const ballast = new THREE.MeshStandardMaterial({ map: dirtMap([3, 30]), color: "#9c968c", roughness: 1 });
  const black = finish(new THREE.MeshStandardMaterial({ map: paintedIron("#202224", "nmr"), roughness: 0.5, metalness: 0.4 }));
  const red = finish(new THREE.MeshStandardMaterial({ color: "#a3261d", roughness: 0.55, metalness: 0.2 }));
  const brass = finish(new THREE.MeshStandardMaterial({ color: "#c09443", roughness: 0.3, metalness: 0.9 }));
  const blue = finish(new THREE.MeshStandardMaterial({ map: paintedIron("#2b5d9c", "coach"), roughness: 0.5, metalness: 0.15 }));
  const cream = finish(new THREE.MeshStandardMaterial({ color: "#eee2c0", roughness: 0.6 }));
  const roof = finish(new THREE.MeshStandardMaterial({ color: "#6f7275", roughness: 0.7, metalness: 0.3 }));
  const glass = new THREE.MeshStandardMaterial({ color: "#1d2630", roughness: 0.15, metalness: 0.6 });
  const gear = finish(new THREE.MeshStandardMaterial({ color: "#b0b4b8", roughness: 0.3, metalness: 0.95 }));
  const hot = new THREE.MeshStandardMaterial({ color: "#d9a441", roughness: 0.3, metalness: 0.9, emissive: "#6b3c08", emissiveIntensity: 0.6 });
  return { steel, railSide, rack, sleeper, ballast, black, red, brass, blue, cream, roof, glass, gear, hot };
}, []);

// ---- the hillside -----------------------------------------------------------------------------------

/** the ground height in the world: the track's line, a bank rising behind it, the slope falling to the valley */
export function ground(x: number, z: number): number {
  const base = x * G;
  const up = z < -2.2 ? Math.pow(-z - 2.2, 1.15) * 0.55 : 0;
  const down = z > 2.4 ? -Math.pow(z - 2.4, 1.1) * 0.42 : 0;
  const bump = Math.sin(x * 0.11 + z * 0.07) * 0.35 * clamp01((Math.abs(z) - 3) / 6);
  return base + up + down + bump - 0.05;
}

const Terrain: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(220, 160, 110, 80);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position!;
    const col: number[] = [];
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i) + 40;
      p.setZ(i, z);
      p.setY(i, Math.max(-60, ground(x, z)));
      const onBed = Math.abs(z) < 2.3;
      c.set(onBed ? "#8a7d6a" : random(`tg${i}`) > 0.5 ? "#4f6e2c" : "#5d7b33");
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: leafMap(), vertexColors: true, roughness: 1 }), []);
  return <mesh geometry={geo} material={m} receiveShadow />;
};

/** tea bushes in rows along the contours, on the bank and down the valley side */
const Tea: React.FC = () => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const out: { p: V3; s: number }[] = [];
    for (let row = 0; row < 22; row++) {
      const side = row < 10 ? -1 : 1;
      const z = side < 0 ? -3.4 - row * 1.6 : 3.6 + (row - 10) * 1.9;
      for (let x = -45; x < 75; x += 1.15) {
        const jx = x + random(`tx${row}:${x}`) * 0.4, jz = z + (random(`tz${row}:${x}`) - 0.5) * 0.4;
        if (random(`gap${row}:${Math.floor(x / 9)}`) < 0.08) continue;
        out.push({ p: [jx, ground(jx, jz) + 0.25, jz], s: 0.55 + random(`ts${row}:${x}`) * 0.2 });
      }
    }
    return out;
  }, []);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.scale.set(it.s * 1.1, it.s * 0.75, it.s);
      o.rotation.set(0, random(`tr${i}`) * 3, 0);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  }, [items]);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: leafMap(), color: "#8fb55a", roughness: 0.85 }), []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} material={m} receiveShadow>
      <icosahedronGeometry args={[0.7, 0]} />
    </instancedMesh>
  );
};

/** far blue-green ridges across the valley */
const Ridges: React.FC = () => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5d7a64", roughness: 1, flatShading: true }), []);
  return (
    <group>
      {Array.from({ length: 12 }, (_, i) => {
        const x = -150 + i * 30 + random(`rx${i}`) * 15, z = 120 + random(`rz${i}`) * 60;
        const s = 40 + random(`rs${i}`) * 30;
        return (
          <mesh key={i} position={[x, -55 + random(`ry${i}`) * 10, z]} scale={[s * 1.6, s * 0.75, s]} material={m}>
            <icosahedronGeometry args={[1, 2]} />
          </mesh>
        );
      })}
    </group>
  );
};

export const Hillside: React.FC = () => (
  <group>
    <Terrain />
    <Tea />
    <Ridges />
    {[[-36, -6], [-14, -8.5], [6, -7.5], [26, -9.5], [48, -7]].map(([x, z], i) => (
      <Tree key={i} at={[x!, ground(x!, z!) - 0.1, z!]} s={1.5 + random(`ts${i}`) * 0.5} seed={`euc${i}`} />
    ))}
  </group>
);

// ---- the track ---------------------------------------------------------------------------------------

/** rails, sleepers and ballast from x0 to x1 (track coordinates); `rack` 0..1 shows the toothed middle rail */
export const Track: React.FC<{ x0?: number; x1?: number; rack?: number }> = ({ x0 = -60, x1 = 90, rack = 1 }) => {
  const M = useMats();
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const n = Math.floor((x1 - x0) / 0.65);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      o.position.set(x0 + i * 0.65, 0.04, 0);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  }, [n, x0]);
  const tiles = Math.ceil((x1 - x0) / RACK_LEN);
  const len = x1 - x0, mid = (x0 + x1) / 2;
  return (
    <group>
      <mesh position={[mid, -0.08, 0]} material={M.ballast} receiveShadow><BevelGeometry args={[len, 0.2, 2.6]} /></mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, n]} material={M.sleeper} castShadow receiveShadow>
        <boxGeometry args={[0.22, 0.12, 1.8]} />
      </instancedMesh>
      {[-0.5, 0.5].map((z) => (
        <group key={z}>
          <mesh position={[mid, 0.12, z]} material={M.railSide} castShadow receiveShadow><BevelGeometry args={[len, 0.08, 0.07]} /></mesh>
          <mesh position={[mid, 0.15, z]} material={M.steel} receiveShadow><BevelGeometry args={[len, 0.025, 0.07]} /></mesh>
        </group>
      ))}
      {rack > 0.01 && (
        <group scale={[1, rack, 1]} position={[0, (1 - rack) * 0.1, 0]}>
          {Array.from({ length: tiles }, (_, i) => (
            <group key={i}>
              <mesh geometry={getRack()} material={M.rack} position={[x0 + i * RACK_LEN, 0, 0.018]} castShadow receiveShadow />
              <mesh geometry={getRack()} material={M.rack} position={[x0 + i * RACK_LEN + PITCH / 2, 0, -0.05]} castShadow receiveShadow />
            </group>
          ))}
          {/* the chairs that hold the rack bars on the sleepers */}
          <mesh position={[mid, 0.11, 0]} material={M.railSide}><BevelGeometry args={[len, 0.06, 0.16]} /></mesh>
        </group>
      )}
    </group>
  );
};

// ---- the engine -------------------------------------------------------------------------------------

const AXLES = [-2.1, -0.9, 0.6, 1.8];
export const WHEEL_R = 0.42;

const Wheel: React.FC<{ x: number; z: number; rot: number; M: ReturnType<typeof useMats>; r?: number; ghost?: boolean }> = ({ x, z, rot, M, r = WHEEL_R, ghost = false }) => (
  <group position={[x, RAIL_TOP + r, z]} rotation-z={rot} visible={!ghost}>
    <mesh rotation-x={Math.PI / 2} material={M.red} castShadow><cylinderGeometry args={[r * 0.86, r * 0.86, 0.09, 28]} /></mesh>
    <mesh material={M.steel} castShadow><torusGeometry args={[r * 0.93, r * 0.08, 8, 36]} /></mesh>
    {Array.from({ length: 8 }, (_, i) => (
      <mesh key={i} rotation-z={(i / 8) * TAU} position={[0, 0, z > 0 ? 0.05 : -0.05]} material={M.black}>
        <BevelGeometry args={[r * 1.6, 0.05, 0.03]} />
      </mesh>
    ))}
    <mesh rotation-x={Math.PI / 2} position={[0, 0, z > 0 ? 0.06 : -0.06]} material={M.black}><cylinderGeometry args={[0.09, 0.09, 0.05, 16]} /></mesh>
  </group>
);

/** the pinion: two toothed discs half a tooth apart (one for each rack bar), on its axle */
export const Pinion: React.FC<{ s: number; hot?: number }> = ({ s, hot = 0 }) => {
  const M = useMats();
  const rot = pinionRot(s);
  const mat = hot > 0.5 ? M.hot : M.gear;
  return (
    <group position={[s + PIN_DX, PIN_Y, 0]}>
      <group rotation-z={rot}><mesh geometry={getGear()} material={mat} position={[0, 0, 0.012]} castShadow /></group>
      <group rotation-z={rot + Math.PI / TEETH}><mesh geometry={getGear()} material={mat} position={[0, 0, -0.056]} castShadow /></group>
      <mesh rotation-x={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.055, 0.055, 0.9, 14]} /></mesh>
    </group>
  );
};

/** the rack drive: a crank on the pinion's axle, the piston rod and its cylinder ahead of it (inside the frames) */
export const RackDrive: React.FC<{ s: number; hot?: number }> = ({ s, hot = 0 }) => {
  const M = useMats();
  const rot = pinionRot(s);
  const cr = 0.16, L = 0.95, z = 0.3;
  const ax = s + PIN_DX;
  const pin: [number, number] = [ax + Math.cos(rot) * cr, PIN_Y + Math.sin(rot) * cr];
  const head = pin[0] + Math.sqrt(L * L - Math.pow(pin[1] - PIN_Y, 2));
  const ang = Math.atan2(PIN_Y - pin[1], head - pin[0]);
  return (
    <group position={[0, 0, z]}>
      <mesh position={[ax, PIN_Y, 0]} rotation-z={rot} material={M.steel}><BevelGeometry args={[cr * 2.4, 0.08, 0.04]} /></mesh>
      <mesh position={[(pin[0] + head) / 2, (pin[1] + PIN_Y) / 2, 0.03]} rotation-z={ang} material={hot > 0.5 ? M.hot : M.steel} castShadow>
        <BevelGeometry args={[L, 0.05, 0.04]} />
      </mesh>
      <mesh position={[head + 0.35, PIN_Y, 0.03]} rotation-z={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.025, 0.025, 0.7, 10]} /></mesh>
      <mesh position={[s + 1.75, PIN_Y, 0.03]} rotation-z={Math.PI / 2} material={M.black} castShadow><cylinderGeometry args={[0.16, 0.16, 0.7, 20]} /></mesh>
    </group>
  );
};

/** steam puffs from the chimney: each rises, grows and fades on a fixed cycle */
export const Steam: React.FC<{ at: V3; f: number; n?: number }> = ({ at, f, n = 7 }) => (
  <group position={at}>
    {Array.from({ length: n }, (_, i) => {
      const life = 70, age = (f + (i * life) / n) % life, k = age / life;
      return (
        <mesh key={i} position={[-k * 1.6 + Math.sin(i * 3.1) * 0.2, k * 3.2, Math.cos(i * 2.3) * 0.25 * k]} scale={0.3 + k * 1.3}>
          <icosahedronGeometry args={[1, 2]} />
          <meshStandardMaterial color="#f1f1ee" roughness={1} transparent opacity={Math.round(0.7 * (1 - k) * Math.min(1, age / 6) * 20) / 20} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

/** sparks off a slipping wheel at track point x */
export const Sparks: React.FC<{ x: number; z: number; f: number; k: number }> = ({ x, z, f, k }) => (
  <group position={[x, RAIL_TOP + 0.02, z]}>
    {k > 0.02 && Array.from({ length: 14 }, (_, i) => {
      const life = 9, age = (f + i * 0.7) % life, t = age / life;
      const sp = 0.6 + random(`sp${i}`) * 0.8;
      return (
        <mesh key={i} position={[-t * sp, t * (0.25 + random(`sh${i}`) * 0.3) - t * t * 0.3, (random(`sz${i}`) - 0.5) * 0.25 * t]}>
          <BevelGeometry args={[0.05 * (1 - t) * k + 0.005, 0.012, 0.012]} />
          <meshBasicMaterial color="#ffb347" toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);

/** the engine, its centre at track x = s, chimney uphill. `spin`: the wheels' turn (default: rolling);
 * `glass` 0..1 turns the near side's frame and tanks see-through so the pinion and its drive show */
export const Engine: React.FC<{ s: number; f: number; spin?: number; glass?: number; hot?: number; steam?: boolean }> = ({ s, f, spin, glass = 0, hot = 0, steam = true }) => {
  const M = useMats();
  const rot = spin ?? -s / WHEEL_R;
  const see = useMemo(() => new THREE.MeshStandardMaterial({ color: "#202224", roughness: 0.4, metalness: 0.4, transparent: true, depthWrite: false }), []);
  see.opacity = 1 - 0.82 * glass;
  const near = glass > 0.02 ? see : M.black;
  const cranks = AXLES.map((ax) => [s + ax + Math.cos(rot) * 0.16, RAIL_TOP + WHEEL_R + Math.sin(rot) * 0.16] as [number, number]);
  return (
    <group>
      {/* frames: the near one turns to glass */}
      <mesh position={[s, 0.78, -0.36]} material={M.black} castShadow><BevelGeometry args={[6.4, 0.42, 0.06]} /></mesh>
      <mesh position={[s, 0.78, 0.36]} material={near} castShadow={glass < 0.5}><BevelGeometry args={[6.4, 0.42, 0.06]} /></mesh>
      <mesh position={[s, 1.06, 0]} material={M.black} castShadow><BevelGeometry args={[7.0, 0.12, 1.9]} /></mesh>
      {/* buffer beams and buffers */}
      {[-1, 1].map((e) => (
        <group key={e} position={[s + e * 3.5, 0.95, 0]}>
          <mesh material={M.red} castShadow><BevelGeometry args={[0.16, 0.42, 2.0]} /></mesh>
          {[-0.62, 0.62].map((z) => (
            <mesh key={z} position={[e * 0.2, 0, z]} rotation-z={Math.PI / 2} material={M.steel} castShadow><cylinderGeometry args={[0.13, 0.13, 0.3, 16]} /></mesh>
          ))}
        </group>
      ))}
      {/* side tanks: the near one turns to glass */}
      <RoundedBox args={[3.6, 1.1, 0.42]} radius={0.06} position={[s + 0.6, 1.68, -0.74]} material={M.black} castShadow />
      <RoundedBox args={[3.6, 1.1, 0.42]} radius={0.06} position={[s + 0.6, 1.68, 0.74]} material={near} castShadow={glass < 0.5} />
      {/* boiler, smokebox, chimney, dome */}
      <mesh position={[s + 0.9, 2.05, 0]} rotation-z={Math.PI / 2} material={M.black} castShadow><cylinderGeometry args={[0.6, 0.6, 4.2, 32]} /></mesh>
      <mesh position={[s + 3.05, 2.05, 0]} rotation-z={Math.PI / 2} material={M.black} castShadow><cylinderGeometry args={[0.64, 0.64, 0.3, 32]} /></mesh>
      <mesh position={[s + 3.22, 2.05, 0]} rotation-z={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.42, 0.42, 0.04, 28]} /></mesh>
      <mesh position={[s + 2.7, 2.95, 0]} material={M.black} castShadow><cylinderGeometry args={[0.2, 0.16, 0.85, 18]} /></mesh>
      <mesh position={[s + 2.7, 3.4, 0]} material={M.brass}><cylinderGeometry args={[0.23, 0.2, 0.08, 18]} /></mesh>
      <mesh position={[s + 0.9, 2.75, 0]} material={M.brass} castShadow><sphereGeometry args={[0.3, 20, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
      <mesh position={[s + 3.32, 2.5, 0]} material={M.cream}><cylinderGeometry args={[0.13, 0.13, 0.12, 14]} /></mesh>
      {/* cab */}
      <RoundedBox args={[2.0, 2.1, 2.0]} radius={0.05} position={[s - 2.35, 2.15, 0]} material={M.black} castShadow />
      <mesh position={[s - 2.35, 3.28, 0]} material={M.roof} castShadow><BevelGeometry args={[2.3, 0.1, 2.25]} /></mesh>
      {[-1.01, 1.01].map((z) => (
        <mesh key={z} position={[s - 2.35, 2.6, z]} material={M.glass}><BevelGeometry args={[0.9, 0.7, 0.02]} /></mesh>
      ))}
      <mesh position={[s - 2.35, 1.6, 1.01]} material={M.red}><BevelGeometry args={[1.4, 0.2, 0.02]} /></mesh>
      {/* wheels, coupling rods */}
      {AXLES.map((ax) => [-0.55, 0.55].map((z) => <Wheel key={`${ax}${z}`} x={s + ax} z={z} rot={rot} M={M} ghost={z > 0 && glass > 0.6} />))}
      {glass > 0.6 && AXLES.map((ax) => (
        <mesh key={`g${ax}`} position={[s + ax, RAIL_TOP + WHEEL_R, 0.55]} rotation-x={Math.PI / 2} material={see}><cylinderGeometry args={[WHEEL_R, WHEEL_R, 0.08, 28]} /></mesh>
      ))}
      {AXLES.map((ax) => <mesh key={`a${ax}`} position={[s + ax, RAIL_TOP + WHEEL_R, 0]} rotation-x={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.06, 0.06, 1.1, 12]} /></mesh>)}
      {[-0.66, 0.66].filter((z) => z < 0 || glass <= 0.6).map((z) => (
        <mesh key={z} position={[(cranks[0]![0] + cranks[3]![0]) / 2, cranks[0]![1], z]} material={M.steel} castShadow><BevelGeometry args={[3.95, 0.07, 0.04]} /></mesh>
      ))}
      <Pinion s={s} hot={hot} />
      <RackDrive s={s} hot={hot} />
      {steam && <Steam at={[s + 2.7, 3.45, 0]} f={f} />}
    </group>
  );
};

// ---- the coaches --------------------------------------------------------------------------------------

export const COACH_LEN = 8;
/** coach i's centre for an engine at s (i = 0 next to the engine); `gap` opens between the engine and coach 0 */
export const coachX = (s: number, i: number, gap = 0) => s + 3.5 + 0.45 + COACH_LEN / 2 + i * (COACH_LEN + 0.45) + gap;

export const Coach: React.FC<{ x: number }> = ({ x }) => {
  const M = useMats();
  const rot = -x / 0.3;
  return (
    <group>
      <mesh position={[x, 0.86, 0]} material={M.black} castShadow><BevelGeometry args={[COACH_LEN - 0.2, 0.2, 1.9]} /></mesh>
      <RoundedBox args={[COACH_LEN, 1.25, 2.1]} radius={0.05} position={[x, 1.58, 0]} material={M.blue} castShadow receiveShadow />
      <RoundedBox args={[COACH_LEN, 0.85, 2.08]} radius={0.04} position={[x, 2.62, 0]} material={M.cream} castShadow />
      <mesh position={[x, 3.1, 0]} material={M.roof} castShadow><BevelGeometry args={[COACH_LEN + 0.1, 0.1, 2.24]} /></mesh>
      <mesh position={[x, 3.2, 0]} material={M.roof} castShadow><BevelGeometry args={[COACH_LEN, 0.1, 1.6]} /></mesh>
      {[-1.055, 1.055].map((z) => Array.from({ length: 7 }, (_, i) => (
        <mesh key={`${z}${i}`} position={[x - 3.2 + i * 1.07, 2.62, z]} material={M.glass}><BevelGeometry args={[0.66, 0.55, 0.02]} /></mesh>
      )))}
      {[-1, 1].map((e) => (
        <group key={e}>
          <mesh position={[x + e * 3.95, 2.62, 0]} material={M.glass}><BevelGeometry args={[0.02, 0.5, 0.9]} /></mesh>
          {[-0.62, 0.62].map((z) => (
            <mesh key={z} position={[x + e * 4.1, 0.95, z]} rotation-z={Math.PI / 2} material={M.steel} castShadow><cylinderGeometry args={[0.13, 0.13, 0.25, 16]} /></mesh>
          ))}
          {/* bogie */}
          <mesh position={[x + e * 2.6, 0.55, 0]} material={M.black} castShadow><BevelGeometry args={[1.6, 0.22, 1.3]} /></mesh>
          {[-0.5, 0.5].map((dx) => [-0.55, 0.55].map((z) => <Wheel key={`${dx}${z}`} x={x + e * 2.6 + dx} z={z} rot={rot} M={M} r={0.3} />))}
        </group>
      ))}
    </group>
  );
};

/** the whole train on the track: the engine at s (downhill), three coaches above it */
export const Train: React.FC<{ s: number; f: number; spin?: number; glass?: number; hot?: number; gap?: number; coaches?: number }> = ({ s, f, spin, glass, hot, gap = 0, coaches = 3 }) => (
  <group>
    <Engine s={s} f={f} spin={spin} glass={glass} hot={hot} />
    {Array.from({ length: coaches }, (_, i) => <Coach key={i} x={coachX(s, i, gap)} />)}
  </group>
);

/** track coordinates tilted onto the hill */
export const Slope: React.FC<{ children: React.ReactNode }> = ({ children }) => <group rotation-z={TH}>{children}</group>;

// ---- the gradient post (the figure painted on its arm) ---------------------------------------------------

const postTex = new Map<string, THREE.CanvasTexture>();
function postTexture(text: string): THREE.CanvasTexture {
  const hit = postTex.get(text);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#1b1b1b"; g.lineWidth = 14; g.strokeRect(10, 10, 1004, 236);
  g.fillStyle = "#151515";
  g.font = "bold 170px Poppins, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 512, 138);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  postTex.set(text, t);
  return t;
}
/** a white gradient post beside the line (world position), its arm tilted with the slope; `k` paints the figure on */
export const GradientPost: React.FC<{ at: V3; text: string; k: number }> = ({ at, text, k }) => {
  const tex = postTexture(text);
  return (
    <group position={at}>
      <mesh position={[0, 1.2, 0]} castShadow><BevelGeometry args={[0.16, 2.4, 0.16]} /><meshStandardMaterial color="#efece4" roughness={0.7} /></mesh>
      <group position={[0, 2.55, 0.1]} rotation-z={TH}>
        <mesh castShadow><BevelGeometry args={[2.3, 0.6, 0.06]} /><meshStandardMaterial color="#f4f1ea" roughness={0.6} /></mesh>
        <mesh position={[-1.1 + 1.1 * k, 0, 0.032]} scale={[Math.max(0.001, k), 1, 1]}>
          <planeGeometry args={[2.2, 0.55]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

// ---- the camera ------------------------------------------------------------------------------------------

export type CamKey = { at: number; pos: V3; look: V3; fov?: number };
/** eased moves between keys (each glides into the next over the time between them), a slow drift after the
 * last, and a gentle handheld sway, so the view never stands still */
export function camAt(f: number, keys: CamKey[], glide = 24): { pos: V3; look: V3; fov: number } {
  let i = 0;
  while (i < keys.length - 1 && f >= keys[i + 1]!.at) i++;
  const a = keys[i]!;
  const b = keys[i - 1];
  const t = b ? ease(clamp01((f - a.at) / glide)) : 1;
  const from = b ?? a;
  const mix = (p: V3, q: V3): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  const sway = (j: number) => Math.sin(f * 0.045 + j * 1.7) * 0.015 + Math.sin(f * 0.11 + j) * 0.006;
  const p = mix(from.pos, a.pos);
  return { pos: [p[0] + sway(1), p[1] + sway(2), p[2] + sway(3)], look: mix(from.look, a.look), fov: (from.fov ?? 38) + ((a.fov ?? 38) - (from.fov ?? 38)) * t };
}

export const Cam: React.FC<{ pose: { pos: V3; look: V3; fov: number } }> = ({ pose }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...pose.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(...pose.look);
    if (camera.fov !== pose.fov) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  });
  return null;
};

/** the misty Nilgiri morning: the sun low from the east, over the valley */
export const SUN: V3 = [-14, 13, 16];
export const FOG = { near: 35, far: 190 };
export const FOG_COLOR = "#dfe6e6";

/** a level line (world space) drawn out from a point along +x, so a slope opens up above it; `k` 0..1 draws it */
export const LevelLine: React.FC<{ from: V3; len: number; k: number }> = ({ from, len, k }) => (
  <group position={from}>
    {k > 0.01 && (
      <mesh position={[(len * k) / 2, 0, 0]}>
        <BevelGeometry args={[len * k, 0.05, 0.05]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
    )}
    {k > 0.01 && Array.from({ length: Math.floor(len * k / 0.8) }, (_, i) => (
      <mesh key={i} position={[0.8 * (i + 1), -0.12, 0]}>
        <BevelGeometry args={[0.03, 0.2, 0.03]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
    ))}
  </group>
);
