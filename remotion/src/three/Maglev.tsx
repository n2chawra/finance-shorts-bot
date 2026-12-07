// Maglev: a superconducting maglev train (SCMaglev-style: a long duck-bill nose, white with a blue band)
// and its U-shaped guideway with coils on the inner wall faces (2026-11-30, for v-20261130-21).
// Everything is a pure function of its props; no clocks, no randomness.
//
// Units: the guideway runs along x (the train's nose toward +x), across is z, y is up; the guideway floor
// is y = 0. Inner width MAGLEV.inner, walls MAGLEV.wallH tall. The train's tyres touch the floor at lift 0.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { glow, mat, xray } from "./Proc";
import { rnd, TECH } from "./core";

type Group = React.JSX.IntrinsicElements["group"];

/** The shared dimensions: a beat places cameras and labels from these. */
export const MAGLEV = {
  /** body width and height, the car length */
  w: 0.9,
  h: 0.82,
  car: 3.2,
  /** the body's underside above the floor when on its tyres; `lift` adds up to `rise` */
  base: 0.26,
  rise: 0.16,
  /** guideway: inner width, wall height and thickness, floor slab */
  inner: 1.56,
  wallH: 1.0,
  wallT: 0.26,
  /** the coil rows on the wall: levitation loops (two stacked, a figure-eight) and propulsion coils */
  levY: [0.36, 0.6] as [number, number],
  propY: 0.48,
  spacing: 0.42,
  /** magnet boxes on the bogie sides (centre height above the body's underside) */
  magnetY: 0.22,
  blue: "#1f5fd1",
  north: "#ff4d4d",
  south: "#3d8bff",
} as const;

/** The body's underside height for a lift 0..1. */
export const maglevBase = (lift: number) => MAGLEV.base + MAGLEV.rise * Math.min(1, Math.max(0, lift));

/** The x of each bogie (magnets and tyres) on a train of `cars` cars with its nose tip at x = 0... the
 * front car's centre is at -noseLen - car/2. */
export function maglevBogies(cars = 3, noseLen = 1.7): number[] {
  const out: number[] = [];
  for (let i = 0; i < cars; i++) {
    const cx = -noseLen - MAGLEV.car / 2 - i * (MAGLEV.car + 0.08);
    out.push(cx + MAGLEV.car * 0.36, cx - MAGLEV.car * 0.36);
  }
  return out;
}

export type MaglevTrainProps = Group & {
  cars?: number;
  /** 0 = rolling on its tyres, 1 = floating at full height */
  lift?: number;
  /** 1 = tyres down, 0 = folded up into the body */
  gear?: number;
  /** tyre angle (radians): drive it from the distance travelled */
  spin?: number;
  /** 0..1: the body turns to an x-ray shell, so the bogies and magnets show */
  ghost?: number;
  /** 0..1: the magnets' blue glow */
  magnets?: number;
  /** the nose's length (world units) */
  noseLen?: number;
  /** window light 0..1 */
  lit?: number;
  /** false: only the bogies (magnets and tyres) are drawn, for close looks at the walls through the train */
  body?: boolean;
};

const Tyre: React.FC<{ x: number; z: number; y: number; spin: number }> = ({ x, z, y, spin }) => (
  <group position={[x, y, z]} rotation-x={Math.PI / 2}>
    <mesh rotation-y={spin} material={mat("rubber")} castShadow>
      <cylinderGeometry args={[0.12, 0.12, 0.09, 20]} />
    </mesh>
    <mesh rotation-y={spin} material={mat("aluminium")}>
      <cylinderGeometry args={[0.06, 0.06, 0.1, 12]} />
    </mesh>
  </group>
);

/** One bogie: a dark frame, a superconducting magnet box on each side facing the walls, two tyres a side. */
const Bogie: React.FC<{ x: number; base: number; gear: number; spin: number; magnets: number }> = ({ x, base, gear, spin, magnets }) => {
  const g = Math.min(1, Math.max(0, gear));
  // tyres hang below the body when down; fold up and inward into the body
  const tyreY = base - 0.14 + (1 - g) * 0.3;
  const tyreZ = (MAGLEV.w / 2 - 0.16) * (0.6 + 0.4 * g);
  const q = Math.round(magnets * 10) / 10;
  return (
    <group>
      <mesh position={[x, base + 0.12, 0]} material={mat("blackPlastic", "#20242c")} castShadow>
        <boxGeometry args={[0.9, 0.18, MAGLEV.w - 0.04]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[x, base + MAGLEV.magnetY, s * (MAGLEV.w / 2 + 0.07)]} material={q > 0.5 ? glow("#7fdcff", Math.round(q * 5) / 5) : mat("brushed", "#c9d3e2")} castShadow>
            <boxGeometry args={[0.62, 0.3, 0.14]} />
          </mesh>
          <mesh position={[x, base + MAGLEV.magnetY, s * (MAGLEV.w / 2 + 0.145)]} material={q > 0.05 ? glow(TECH.cyan, q) : mat("ceramic")}>
            <boxGeometry args={[0.5, 0.2, 0.012]} />
          </mesh>
          {g > 0.02 && [-0.22, 0.22].map((dx) => <Tyre key={dx} x={x + dx} z={s * tyreZ} y={tyreY} spin={spin} />)}
        </group>
      ))}
    </group>
  );
};

/** A maglev train: the front car's nose tip at x = 0 pointing +x, `cars` cars behind it. */
export const MaglevTrain: React.FC<MaglevTrainProps> = ({ cars = 3, lift = 0, gear = 1, spin = 0, ghost = 0, magnets = 0.3, noseLen = 1.7, lit = 0.6, body: showBody = true, ...g }) => {
  const base = maglevBase(lift);
  const { w, h, car } = MAGLEV;
  const cy = base + h / 2;
  const shell = ghost > 0.05;
  const gs = Math.round(Math.min(1, ghost) * 10) / 10;
  const body = shell ? xray("#9fd8ff", 0.8 * gs) : mat("white", "#f2f4f7", { roughness: 0.25, clearcoat: 0.8 });
  const band = shell ? xray(MAGLEV.blue, 0.6 * gs) : mat("white", MAGLEV.blue, { roughness: 0.3, clearcoat: 0.6 });
  const win = glow("#ffe7b8", Math.round((0.35 + 0.6 * lit) * 10) / 10);
  const nose = useMemo(() => {
    // a long duck-bill: half an ellipsoid, flattened low at the tip
    const gm = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
    gm.rotateZ(-Math.PI / 2);
    const p = gm.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      // lower the upper surface toward the tip so the nose slopes down like a beak
      p.setY(i, y * (1 - 0.45 * x) - 0.12 * x);
    }
    gm.computeVertexNormals();
    return gm;
  }, []);
  const tail = useMemo(() => {
    const gm = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    gm.rotateZ(Math.PI / 2);
    return gm;
  }, []);
  const bogies = maglevBogies(cars, noseLen);
  return (
    <group {...g}>
      {showBody && Array.from({ length: cars }, (_, i) => {
        const cx = -noseLen - car / 2 - i * (car + 0.08);
        return (
          <group key={i}>
            <RoundedBox args={[car, h, w]} radius={0.16} smoothness={4} position={[cx, cy, 0]} material={body} castShadow />
            {!shell && [-1, 1].map((s) => (
              <group key={s}>
                <mesh position={[cx, cy + h * 0.12, s * (w / 2 + 0.004)]} material={mat("glossy")}>
                  <boxGeometry args={[car * 0.9, h * 0.2, 0.01]} />
                </mesh>
                {Array.from({ length: 9 }, (_, k) => (
                  <mesh key={k} position={[cx + car * (-0.4 + k * 0.1), cy + h * 0.12, s * (w / 2 + 0.008)]} material={win}>
                    <boxGeometry args={[0.16, h * 0.14, 0.005]} />
                  </mesh>
                ))}
                <mesh position={[cx, cy - h * 0.2, s * (w / 2 + 0.006)]} material={band}>
                  <boxGeometry args={[car, h * 0.09, 0.01]} />
                </mesh>
              </group>
            ))}
            {i === 0 && (
              <group position={[cx + car / 2, cy - h * 0.06, 0]}>
                <mesh geometry={nose} scale={[noseLen, h * 0.47, w / 2]} material={body} castShadow />
                {!shell && (
                  <mesh position={[noseLen * 0.08, h * 0.3, 0]} rotation-z={-0.32} material={mat("glossy")}>
                    <boxGeometry args={[noseLen * 0.22, 0.02, w * 0.62]} />
                  </mesh>
                )}
              </group>
            )}
            {i === cars - 1 && <mesh geometry={tail} position={[cx - car / 2, cy, 0]} scale={[0.45, h * 0.49, w / 2]} material={body} castShadow />}
          </group>
        );
      })}
      {bogies.map((x) => <Bogie key={x} x={x} base={base} gear={gear} spin={spin} magnets={magnets} />)}
    </group>
  );
};

export type GuidewayProps = Group & {
  /** length along x, centred on the origin */
  length?: number;
  /** 0 = concrete wall faces, 1 = glass faces so the coils inside show */
  see?: number;
  /** levitation coil glow 0..1 at wall position x (both walls) */
  lev?: (x: number) => number;
  /** propulsion coil polarity at x: +1 north (red), -1 south (blue), 0 dark; |v| is the brightness */
  pole?: (x: number) => number;
  /** lamps along the wall tops (night) */
  lamps?: boolean;
  /** show the coils at all (off for far shots: cheaper) */
  coils?: boolean;
  /** a cutaway: the near wall (+z) is left out, so a side-on camera sees the train's underside and the gap */
  open?: boolean;
};

const colour = new THREE.Color();

/** A row of rings along one wall face as one instanced draw; colours from `tone(x)` (r, g, b may exceed 1 to bloom). */
const Rings: React.FC<{ xs: number[]; y: number; z: number; r: number; tube: number; sides: number; tone: (x: number) => [number, number, number] }> = ({ xs, y, z, r, tube, sides, tone }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => {
    const gm = new THREE.TorusGeometry(r, tube, 6, sides);
    if (sides === 4) gm.rotateZ(Math.PI / 4);
    return gm;
  }, [r, tube, sides]);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), []);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    xs.forEach((x, i) => {
      tmp.position.set(x, y, z);
      tmp.rotation.set(0, 0, 0);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
      const [cr, cg, cb] = tone(x);
      colour.setRGB(cr, cg, cb);
      m.setColorAt(i, colour);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, material, xs.length]} />;
};

const hex = (c: string): [number, number, number] => {
  const k = new THREE.Color(c);
  return [k.r, k.g, k.b];
};

/** The U-shaped concrete guideway with levitation and propulsion coils on its inner wall faces. */
export const Guideway: React.FC<GuidewayProps> = ({ length = 30, see = 0, lev, pole, lamps = false, coils = true, open = false, ...g }) => {
  const { inner, wallH, wallT, levY, propY, spacing } = MAGLEV;
  const xs = useMemo(() => {
    const n = Math.floor(length / spacing);
    return Array.from({ length: n }, (_, i) => -length / 2 + spacing * (i + 0.5));
  }, [length, spacing]);
  const copper = hex("#b8693a"), cyan = hex(TECH.cyan), red = hex(MAGLEV.north), blue = hex(MAGLEV.south), dark = hex("#3a2a24");
  const levTone = (x: number): [number, number, number] => {
    const k = Math.min(1, Math.max(0, lev ? lev(x) : 0));
    return [copper[0] * (1 - k) + cyan[0] * 2.4 * k, copper[1] * (1 - k) + cyan[1] * 2.4 * k, copper[2] * (1 - k) + cyan[2] * 2.4 * k];
  };
  const propTone = (x: number): [number, number, number] => {
    const v = Math.max(-1, Math.min(1, pole ? pole(x) : 0));
    const c = v >= 0 ? red : blue, k = Math.abs(v);
    return [dark[0] * (1 - k) + c[0] * 2.2 * k, dark[1] * (1 - k) + c[1] * 2.2 * k, dark[2] * (1 - k) + c[2] * 2.2 * k];
  };
  const s = Math.round(Math.min(1, Math.max(0, see)) * 10) / 10;
  const concrete = mat("clay", "#8d9096", { roughness: 0.9 });
  // behind glass faces the wall goes dark, so the coils read against it
  const wallBody = s > 0 ? mat("clay", s > 0.5 ? "#1c2330" : "#4a4f58", { roughness: 0.9 }) : concrete;
  const face = s > 0 ? mat("glass", "#9fc6e0", { opacity: 0.6 - 0.5 * s }) : concrete;
  return (
    <group {...g}>
      {/* floor slab */}
      <mesh position={[0, -0.1, 0]} material={concrete} receiveShadow>
        <boxGeometry args={[length, 0.2, inner + 2 * wallT]} />
      </mesh>
      <mesh position={[0, 0.002, 0]} rotation-x={-Math.PI / 2} material={mat("clay", "#6f7278", { roughness: 0.95 })} receiveShadow>
        <planeGeometry args={[length, inner]} />
      </mesh>
      {(open ? [-1] : [-1, 1]).map((side) => {
        const zi = side * (inner / 2);
        return (
          <group key={side}>
            {/* the wall: outer concrete body, an inner face (glass when `see`) */}
            <mesh position={[0, wallH / 2, side * (inner / 2 + 0.08 + (wallT - 0.08) / 2)]} material={wallBody} castShadow receiveShadow>
              <boxGeometry args={[length, wallH, wallT - 0.08]} />
            </mesh>
            <mesh position={[0, wallH / 2, zi + side * 0.005]} material={face} receiveShadow>
              <boxGeometry args={[length, wallH, 0.01]} />
            </mesh>
            <mesh position={[0, wallH + 0.03, side * (inner / 2 + wallT / 2)]} material={mat("clay", "#a4a7ad")}>
              <boxGeometry args={[length, 0.06, wallT + 0.04]} />
            </mesh>
            {/* panel joints on the wall's outer face and top, every three coil steps */}
            {xs.filter((_, i) => i % 3 === 0).map((x) => (
              <mesh key={`j${x}`} position={[x - spacing / 2, wallH / 2, side * (inner / 2 + wallT + 0.003)]} material={mat("clay", "#55585e")}>
                <boxGeometry args={[0.03, wallH * 0.98, 0.01]} />
              </mesh>
            ))}
            {coils && (
              <group>
                <Rings xs={xs} y={levY[0]} z={zi + side * 0.03} r={0.1} tube={0.018} sides={16} tone={levTone} />
                <Rings xs={xs} y={levY[1]} z={zi + side * 0.03} r={0.1} tube={0.018} sides={16} tone={levTone} />
                <Rings xs={xs} y={propY} z={zi + side * 0.06} r={0.17} tube={0.022} sides={4} tone={propTone} />
              </group>
            )}
            {lamps && xs.filter((_, i) => i % 6 === 0).map((x) => (
              <mesh key={x} position={[x, wallH + 0.09, side * (inner / 2 + wallT / 2)]} material={glow("#ffd9a0", 1)}>
                <boxGeometry args={[0.18, 0.05, 0.08]} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** A night sky: seeded stars on a dome (unfogged), and dark hills on the horizon with a few lights. */
export const NightSky: React.FC<{ cx: number; f: number }> = ({ cx, f }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const n = 700;
  const material = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false, toneMapped: false }), []);
  const geo = useMemo(() => new THREE.SphereGeometry(0.16, 6, 6), []);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    for (let i = 0; i < n; i++) {
      const a = rnd("sky", i) * Math.PI * 2, e = 0.05 + rnd("sky", i + n) ** 0.7 * 1.3;
      const r = 60;
      tmp.position.set(cx + r * Math.cos(a) * Math.cos(e), r * Math.sin(e) - 2, r * Math.sin(a) * Math.cos(e));
      const s = 0.6 + rnd("sky", i + 2 * n) * 1.6;
      tmp.scale.setScalar(s);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
      const tw = 0.6 + 0.4 * Math.sin(f * 0.07 + i);
      const b = (0.5 + rnd("sky", i + 3 * n) * 1.3) * tw;
      col.setRGB(b * 0.9, b * 0.95, b);
      m.setColorAt(i, col);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  const base = Math.round(cx / 20) * 20;
  return (
    <group>
      <instancedMesh ref={ref} args={[geo, material, n]} />
      {Array.from({ length: 18 }, (_, i) => {
        const x = base - 90 + i * 11 + rnd("hill", i) * 6;
        const z = (i % 2 ? -1 : 1) * (32 + rnd("hill", i + 30) * 10);
        const h = 5 + rnd("hill", i + 60) * 7;
        return (
          <mesh key={i} position={[x, h / 2 - 0.3, z]} material={glow("#0a1222", 1)}>
            <coneGeometry args={[9 + rnd("hill", i + 90) * 5, h, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};

