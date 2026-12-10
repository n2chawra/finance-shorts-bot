// Rotary (2026-12-06, for v-20261206-22): a Wankel rotary engine cut open face-on (the xy plane, facing +z), plus a
// Le Mans prototype race car and a timing tower. Illustrations, not to scale.
// Kinematics (true to the Wankel): the rotor turns by `angle` θ about its own centre, which orbits the shaft at the
// eccentricity e, at 3θ (the eccentric shaft turns three times per rotor turn). Rotor tip k sits at
// centre + R·(cos(θ + 2πk/3), sin(θ + 2πk/3)), which always lies on the housing's epitrochoid
// (e·cos 3t + R·cos t, e·sin 3t + R·sin t). The waists are at the top (spark plugs) and the bottom (the intake port
// to the right of it, the exhaust port to the left); the rotor turns anticlockwise, so a chamber goes
// right (intake) → top (squeeze, spark) → left (power) → bottom (exhaust).
// Everything is a pure function of its props; no figures are drawn here (pass them with FigLabel3D from params.fig).
import React, { useMemo } from "react";
import * as THREE from "three";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { punch } from "./Turbofan";
import { FigLabel3D } from "./Figures";
import { Strut } from "./Desmo";
import { BevelGeometry } from "./Bevel";

type Group = React.JSX.IntrinsicElements["group"];
const TAU = Math.PI * 2;
const qz = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

export const ROTARY = {
  R: 1.0,
  e: 0.15,
  bulge: 0.12,
  depth: 0.5,
  intake: "#3aa0ff",
  squeeze: TECH.cyan,
  fire: "#ff7a1a",
  exhaust: "#9aa0aa",
  green: "#1f9e6e",
  orange: "#ff7a1a",
} as const;

/** a point of the housing's inner curve at parameter t */
export const housingPt = (t: number): [number, number] => [ROTARY.e * Math.cos(3 * t) + ROTARY.R * Math.cos(t), ROTARY.e * Math.sin(3 * t) + ROTARY.R * Math.sin(t)];
/** the rotor's centre for a rotor angle */
export const rotorCentre = (theta: number): [number, number] => [ROTARY.e * Math.cos(3 * theta), ROTARY.e * Math.sin(3 * theta)];
/** the angle (from +x) of the middle of the chamber in front of face k */
export const faceAngle = (theta: number, k = 0) => theta + (TAU * k) / 3 + Math.PI / 3;
export type Stage = "intake" | "squeeze" | "fire" | "exhaust";
/** which stroke the chamber centred at angle c is in */
export function rotaryStage(c: number): Stage {
  const a = ((c % TAU) + TAU) % TAU;
  if (a >= 5.0 || a < 0.8) return "intake";
  if (a < 1.5) return "squeeze";
  if (a < 3.4) return "fire";
  return "exhaust";
}
export const stageColor = (s: Stage) => ({ intake: ROTARY.intake, squeeze: ROTARY.squeeze, fire: ROTARY.fire, exhaust: ROTARY.exhaust })[s];

/** the rotor's outline in its own frame (tips at angles 0, 2π/3, 4π/3), each face a gentle outward bulge */
function rotorPoints(n = 24): [number, number][] {
  const { R, bulge } = ROTARY;
  const pts: [number, number][] = [];
  for (let k = 0; k < 3; k++) {
    const a0 = (TAU * k) / 3, a1 = (TAU * (k + 1)) / 3, am = (a0 + a1) / 2;
    const p0 = [R * Math.cos(a0), R * Math.sin(a0)], p1 = [R * Math.cos(a1), R * Math.sin(a1)];
    const c = [(R / 2 + 2 * bulge) * Math.cos(am), (R / 2 + 2 * bulge) * Math.sin(am)];
    for (let i = 0; i < n; i++) {
      const u = i / n;
      pts.push([(1 - u) ** 2 * p0[0]! + 2 * u * (1 - u) * c[0]! + u * u * p1[0]!, (1 - u) ** 2 * p0[1]! + 2 * u * (1 - u) * c[1]! + u * u * p1[1]!]);
    }
  }
  return pts;
}
const ROTOR_PTS = rotorPoints();
/** a rotor outline point (index into ROTOR_PTS) placed for a rotor angle */
const placeRotor = (theta: number, p: [number, number]): [number, number] => {
  const [cx, cy] = rotorCentre(theta);
  const c = Math.cos(theta), s = Math.sin(theta);
  return [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c];
};

/** The engine cut open face-on. `angle` turns the rotor; `faces` colours each chamber by its stroke (true) or only the
 * chamber in front of face `follow`; `mark` paints face `follow`'s tip seals white; `spark` 0..1 fires the plugs;
 * `intakeLit` / `exhaustLit` light the ports; `see` turns the housing wall to glass; `f` + `hit` punch it. */
export const RotaryCut: React.FC<Group & {
  angle?: number; faces?: boolean; follow?: number; mark?: boolean; spark?: number; intakeLit?: number; exhaustLit?: number;
  chamber?: number; f?: number; hit?: number | number[]; rotorLit?: number; shaft?: boolean;
}> = ({ angle = 0, faces = false, follow = 0, mark = false, spark = 0, intakeLit = 0, exhaustLit = 0, chamber = 0.55, f = 0, hit, rotorLit = 0, shaft = true, ...g }) => {
  const { depth } = ROTARY;
  const housing = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) { const [x, y] = housingPt((i / 160) * TAU); pts.push(new THREE.Vector3(x, y, 0)); }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const shape = new THREE.Shape();
    for (let i = 0; i <= 160; i++) { const [x, y] = housingPt((i / 160) * TAU); const s = 1.32; if (i === 0) shape.moveTo(x * s, y * s); else shape.lineTo(x * s, y * s); }
    return { wall: new THREE.TubeGeometry(curve, 200, 0.06, 8, true), back: new THREE.ShapeGeometry(shape) };
  }, []);
  const rotorGeo = useMemo(() => {
    const shape = new THREE.Shape();
    ROTOR_PTS.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.3, 0, TAU, true);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
    geo.translate(0, 0, -depth / 2);
    return geo;
  }, [depth]);
  const thq = Math.round(angle * 200) / 200;
  const chambers = useMemo(() => {
    const out: { geo: THREE.ShapeGeometry; c: number; k: number }[] = [];
    const n = ROTOR_PTS.length / 3;
    for (let k = 0; k < 3; k++) {
      const shape = new THREE.Shape();
      const t0 = thq + (TAU * k) / 3;
      for (let i = 0; i <= 40; i++) { const [x, y] = housingPt(t0 + (i / 40) * (TAU / 3)); if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y); }
      for (let i = n; i >= 0; i--) { const p = ROTOR_PTS[(k * n + i) % ROTOR_PTS.length]!; const [x, y] = placeRotor(thq, p); shape.lineTo(x, y); }
      out.push({ geo: new THREE.ShapeGeometry(shape), c: faceAngle(thq, k), k });
    }
    return out;
  }, [thq]);
  const [cx, cy] = rotorCentre(angle);
  const kick = 1 + 0.04 * punch(f, hit);
  const sp = qz(spark, 5);
  const rl = qz(rotorLit, 5);
  return (
    <group {...g}>
      <group scale={kick}>
        {/* back plate and the housing's wall */}
        <mesh geometry={housing.back} position={[0, 0, -depth / 2 - 0.05]} material={mat("brushed", "#30353e", { metalness: 0.7, roughness: 0.5 })} receiveShadow />
        <mesh geometry={housing.wall} position={[0, 0, -depth / 2 + 0.02]} material={mat("brushed", "#9aa2ad")} />
        <mesh geometry={housing.wall} position={[0, 0, depth / 2 - 0.02]} material={mat("brushed", "#b9c0ca")} />
        {/* ports at the bottom waist: intake right, exhaust left */}
        {([[-Math.PI / 3 - 0.25, intakeLit, ROTARY.intake], [-(2 * Math.PI) / 3 + 0.25, exhaustLit, ROTARY.exhaust]] as [number, number, string][]).map(([a, lit, col], i) => {
          const [x, y] = housingPt(a);
          const l = qz(lit, 5);
          return (
            <mesh key={i} position={[x * 1.18, y * 1.18, 0]} rotation-z={a} material={l > 0 ? glow(col, Math.max(0.5, l)) : mat("brushed", "#555c66")}>
              <BevelGeometry args={[0.42, 0.22, depth * 0.8]} />
            </mesh>
          );
        })}
        {/* spark plugs at the top waist */}
        {[-0.24, 0, 0.24].map((dx) => (
          <group key={dx} position={[dx, ROTARY.R - ROTARY.e + 0.22, 0]}>
            <mesh material={mat("white", "#e8e2d6")}>
              <cylinderGeometry args={[0.05, 0.05, 0.3, 12]} />
            </mesh>
            <mesh position={[0, -0.18, 0]} material={sp > 0 ? glow(ROTARY.fire, Math.max(0.5, sp)) : mat("brushed")}>
              <sphereGeometry args={[0.04 + 0.05 * sp, 10, 8]} />
            </mesh>
          </group>
        ))}
        {/* the chambers */}
        {chambers.map(({ geo, c, k }) => {
          const show = faces || k === follow;
          if (!show) return null;
          const st = rotaryStage(c);
          const o = qz(chamber * (st === "fire" ? 0.6 + 0.4 * sp + 0.25 : 1));
          return <mesh key={k} geometry={geo} position={[0, 0, 0.02]} material={glow(stageColor(st), Math.max(0.2, o))} />;
        })}
        {/* the rotor */}
        <group position={[cx, cy, 0]} rotation-z={angle}>
          <mesh geometry={rotorGeo} material={rl > 0 ? xray(TECH.amber, 0.9) : mat("brushed", "#c7ccd4")} castShadow />
          {/* internal gear ring */}
          <mesh position={[0, 0, depth / 2 + 0.02]} material={mat("gold", "#c9a24a")}>
            <ringGeometry args={[0.3, 0.38, 36]} />
          </mesh>
          {[0, 1, 2].map((k) => {
            const a = (TAU * k) / 3;
            const lit = mark && k === follow;
            return (
              <mesh key={k} position={[ROTARY.R * Math.cos(a) * 0.985, ROTARY.R * Math.sin(a) * 0.985, 0]} rotation-z={a} material={lit ? glow(TECH.white, 1) : mat("brushed", "#6b727d")}>
                <BevelGeometry args={[0.05, 0.08, depth * 1.02]} />
              </mesh>
            );
          })}
          {mark && (
            <mesh position={[(ROTARY.R / 2 + ROTARY.bulge) * Math.cos(((2 * follow + 1) * Math.PI) / 3), (ROTARY.R / 2 + ROTARY.bulge) * Math.sin(((2 * follow + 1) * Math.PI) / 3), depth / 2 + 0.03]}
              material={glow(TECH.white, 0.9)}>
              <circleGeometry args={[0.07, 16]} />
            </mesh>
          )}
        </group>
        {/* the fixed gear and the eccentric shaft (turning 3x the rotor) */}
        {shaft && (
          <group position={[0, 0, depth / 2 + 0.05]}>
            <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#8c949f")}>
              <cylinderGeometry args={[0.2, 0.2, 0.1, 24]} />
            </mesh>
            <group rotation-z={3 * angle}>
              <mesh position={[0.11, 0, 0.06]} material={glow(TECH.cyan, 0.8)}>
                <circleGeometry args={[0.045, 12]} />
              </mesh>
            </group>
          </group>
        )}
      </group>
    </group>
  );
};

/** Four rotary units stacked along z (the R26B layout), each a step round from the last; `fire(i)` 0..1 flashes unit
 * i's chamber orange, `angle` turns them all. Units are drawn simply (housing ring, rotor, glow). */
export const RotorStack: React.FC<Group & { angle?: number; fire?: (i: number) => number; gap?: number; n?: number; f?: number; hit?: number | number[] }> = ({
  angle = 0, fire = () => 0, gap = 0.75, n = 4, f = 0, hit, ...g
}) => (
  <group {...g}>
    {Array.from({ length: n }, (_, i) => (
      <group key={i} position={[0, 0, -i * gap]}>
        <RotaryCut angle={angle + (i * Math.PI) / 2 / 3} faces spark={fire(i)} chamber={0.35 + 0.4 * fire(i)} shaft={i === 0} f={f} hit={hit} />
      </group>
    ))}
    <mesh position={[0, 0, (-(n - 1) * gap) / 2]} rotation-x={Math.PI / 2} material={mat("brushed", "#7d8591")}>
      <cylinderGeometry args={[0.09, 0.09, n * gap + 0.8, 16]} />
    </mesh>
  </group>
);

const Wheel4: React.FC<Group & { spin: number }> = ({ spin, ...g }) => (
  <group {...g}>
    <mesh rotation-x={Math.PI / 2} material={mat("rubber")} castShadow>
      <cylinderGeometry args={[0.42, 0.42, 0.36, 28]} />
    </mesh>
    <group rotation-z={-spin}>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[0, 0, 0.19]} rotation-z={(i / 6) * TAU} material={mat("gold", "#d9b45a")}>
          <BevelGeometry args={[0.06, 0.5, 0.02]} />
        </mesh>
      ))}
    </group>
  </group>
);

/** Where the race car's engine sits (behind the cockpit), for insets and cameras. */
export const PROTO = { engine: [-0.95, 0.62, 0] as V3, length: 4.6 };

/** A 1990s Le Mans prototype side-on (nose +x, wheels on y = 0): a low closed body in green and orange, a glass
 * canopy, a big rear wing, gold wheels at `spin`; `see` 0..1 turns the body to an x-ray shell; `engine` glows the bay. */
export const RaceProto: React.FC<Group & { spin?: number; see?: number; engine?: number; f?: number; hit?: number | number[]; name?: string }> = ({ spin = 0, see = 0, engine = 0, f = 0, hit, name, ...g }) => {
  const xr = see > 0.5;
  const green = xr ? xray(TECH.cyan, 0.8) : mat("glossy", ROTARY.green, { clearcoat: 1, roughness: 0.25, metalness: 0.2 });
  const orange = xr ? xray(TECH.cyan, 0.8) : mat("glossy", ROTARY.orange, { clearcoat: 1, roughness: 0.25, metalness: 0.2 });
  const kick = 1 + 0.04 * punch(f, hit);
  const eg = qz(engine, 5);
  return (
    <group {...g}>
      <group scale={kick}>
        {[1.45, -1.35].flatMap((x) => [0.82, -0.82].map((z) => <Wheel4 key={`${x}${z}`} position={[x, 0.42, z]} spin={spin} />))}
        {/* the tub and the long nose */}
        <mesh position={[0, 0.5, 0]} material={green} castShadow>
          <BevelGeometry args={[3.6, 0.42, 1.7]} />
        </mesh>
        <mesh position={[1.9, 0.42, 0]} scale={[1.2, 0.35, 1]} material={orange} castShadow>
          <sphereGeometry args={[0.85, 28, 16]} />
        </mesh>
        {/* wheel arches */}
        {[1.45, -1.35].map((x) => (
          <mesh key={x} position={[x, 0.7, 0]} scale={[1, 0.45, 1.05]} material={orange}>
            <sphereGeometry args={[0.6, 24, 12]} />
          </mesh>
        ))}
        {/* the canopy and the engine cover */}
        <mesh position={[0.25, 0.85, 0]} scale={[1.3, 0.55, 0.75]} material={xr ? green : mat("glass")}>
          <sphereGeometry args={[0.5, 24, 14]} />
        </mesh>
        <mesh position={[-0.95, 0.78, 0]} scale={[1.6, 0.35, 0.8]} material={green}>
          <sphereGeometry args={[0.6, 24, 12]} />
        </mesh>
        {eg > 0 && (
          <mesh position={PROTO.engine} material={glow(ROTARY.fire, Math.max(0.3, eg * 0.7))}>
            <BevelGeometry args={[0.8, 0.3, 0.6]} />
          </mesh>
        )}
        {/* the maker's name painted on the side */}
        {name && !xr && <FigLabel3D fig={name} at={[0.3, 0.52, 0.86]} face="front" height={0.26} count={0} color={TECH.white} plate={false} />}
        {/* the rear wing on two posts */}
        <Strut a={[-1.85, 0.7, 0.4]} b={[-2.0, 1.25, 0.4]} r={0.03} m={mat("blackPlastic")} />
        <Strut a={[-1.85, 0.7, -0.4]} b={[-2.0, 1.25, -0.4]} r={0.03} m={mat("blackPlastic")} />
        <mesh position={[-2.0, 1.28, 0]} rotation-z={0.12} material={orange} castShadow>
          <BevelGeometry args={[0.5, 0.05, 1.9]} />
        </mesh>
      </group>
    </group>
  );
};

/** A chequered flag on a pole, waving with `t` (frames); `wave` 0..1 how hard. */
export const ChequeredFlag: React.FC<Group & { t?: number; wave?: number }> = ({ t = 0, wave = 1, ...g }) => (
  <group {...g}>
    <mesh position={[0, 1.2, 0]} material={mat("brushed", "#cfd4dc")}>
      <cylinderGeometry args={[0.03, 0.03, 2.4, 10]} />
    </mesh>
    {Array.from({ length: 24 }, (_, i) => {
      const cx = i % 6, cy = Math.floor(i / 6);
      const x = 0.1 + cx * 0.17;
      const z = wave * 0.12 * Math.sin(t * 0.3 - cx * 0.9) * (cx / 5);
      return (
        <mesh key={i} position={[x, 2.25 - cy * 0.17, z]} rotation-y={wave * 0.4 * Math.cos(t * 0.3 - cx * 0.9) * (cx / 5)} material={mat("white", (cx + cy) % 2 ? "#111216" : "#f2f2f4")}>
          <planeGeometry args={[0.17, 0.17]} />
        </mesh>
      );
    })}
  </group>
);

/** A chequered finish line across the track along z at x = 0. */
export const FinishLine: React.FC<Group & { w?: number }> = ({ w = 6, ...g }) => (
  <group {...g}>
    {Array.from({ length: Math.round(w / 0.25) * 2 }, (_, i) => {
      const row = i % 2, col = Math.floor(i / 2);
      return (
        <mesh key={i} position={[row * 0.25 - 0.125, 0.006, -w / 2 + col * 0.25 + 0.125]} rotation-x={-Math.PI / 2} material={mat("white", (row + col) % 2 ? "#111216" : "#f2f2f4")}>
          <planeGeometry args={[0.25, 0.25]} />
        </mesh>
      );
    })}
  </group>
);

/** A timing tower: a tall dark column with a glowing board facing +z (figures go on it from the beat). */
export const TimingTower: React.FC<Group & { lit?: number; h?: number }> = ({ lit = 0, h = 3.6, ...g }) => (
  <group {...g}>
    <mesh position={[0, h / 2, -0.2]} material={mat("brushed", "#1f232a")} castShadow>
      <BevelGeometry args={[1.6, h, 0.4]} />
    </mesh>
    <mesh position={[0, h - 1.1, 0.01]} material={lit > 0.05 ? glow("#10233a", 0.95) : mat("glossy")}>
      <planeGeometry args={[1.4, 1.8]} />
    </mesh>
    {Array.from({ length: 6 }, (_, i) => (
      <mesh key={i} position={[0, h - 0.4 - i * 0.26, 0.02]} material={glow(i === 0 ? TECH.amber : "#3e6a8a", qz(0.3 + 0.6 * lit))}>
        <planeGeometry args={[1.2, 0.08]} />
      </mesh>
    ))}
  </group>
);
