// SensorShift (2026-12-20, for v-20261220-21): an iPhone Pro standing upright with its back (and camera bump) toward
// +z, held in a clay hand; the bump can turn see-through to show the main camera's image sensor floating under its
// lens; a camera module cut open side-on (lens stack above a sensor on a floating stage with four coil motors) in two
// kinds, "sensor" (sensor-shift: the lens stays, the sensor slides) and "lens" (lens-shift: the barrel swings); a
// gyroscope chip whose tiny mass rocks; a night street of lamps and lit windows; a light beam, a light spot that can
// smear into a streak, a photo card (sharp or blurred street lights) and a hair. Layout follows Apple's description of
// sensor-shift stabilisation (the sensor, not the lens, is moved) and the usual voice-coil (magnet + coil) actuator.
// Illustrations, not to scale. No figures drawn here.
import React from "react";
import * as THREE from "three";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { punch } from "./Turbofan";
import { canvasTexture } from "./textures";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
/** A part's own `scale` prop times its punch (2026-12-20: the punch used to replace a caller's scale). */
const times = (sc: unknown, s: number): V3 => {
  if (typeof sc === "number") return [sc * s, sc * s, sc * s];
  if (Array.isArray(sc) && sc.length === 3) return [Number(sc[0]) * s, Number(sc[1]) * s, Number(sc[2]) * s];
  return [s, s, s];
};

/** The phone's proportions (world units; back at z = +t/2, bump centre on the back at `bump`). */
export const IP = {
  w: 1.28, h: 2.6, t: 0.12, r: 0.16,
  bump: [-0.27, 0.9] as [number, number], bumpS: 0.62,
  /** the three lenses inside the bump (x, y from the bump centre): wide, ultra wide, telephoto */
  lenses: [[-0.13, 0.13], [-0.13, -0.13], [0.14, 0]] as [number, number][],
  lensR: 0.11,
  body: "#2f3a4c",
  skin: "#c98f6b",
} as const;

/** The world point of the main (wide) lens centre on the bump's glass. */
export const ipWideLens = (): V3 => [IP.bump[0] + IP.lenses[0]![0], IP.bump[1] + IP.lenses[0]![1], IP.t / 2 + 0.07];
/** The world point of the main sensor's centre inside the bump (at rest). */
export const ipSensor = (): V3 => [IP.bump[0] + IP.lenses[0]![0], IP.bump[1] + IP.lenses[0]![1], IP.t / 2 - 0.01];

/** A lens ring seen from the front: dark glass in a metal ring, with a faint violet coating sheen. */
const LensFace: React.FC<Group & { r: number; see?: number }> = ({ r, see = 0, ...g }) => (
  <group {...g}>
    <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#8d93a0")}><cylinderGeometry args={[r * 1.18, r * 1.18, 0.05, 40]} /></mesh>
    <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.026]} material={see > 0.05 ? xray("#7fb7ff", 0.5) : mat("glossy", "#05070c")}><cylinderGeometry args={[r, r, 0.012, 40]} /></mesh>
    <mesh position={[r * 0.3, r * 0.3, 0.034]} material={glow("#a98bff", q(0.35 * (1 - see)))}><circleGeometry args={[r * 0.22, 20]} /></mesh>
  </group>
);

/** The sensor's colour-filter mosaic (a Bayer pattern: green on a checker, red and blue between), `n` pixels a side. */
const bayerTexture = (n = 24) => canvasTexture(`bayer-${n}`, 512, 512, (g) => {
  const c = 512 / n;
  g.fillStyle = "#05070c";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = (i + j) % 2 === 0 ? "#5dff8a" : i % 2 === 0 ? "#ff5a5a" : "#5a8cff";
    g.fillRect(i * c + c * 0.1, j * c + c * 0.1, c * 0.8, c * 0.8);
  }
});

/** The sensor chip seen from its face: a ceramic carrier, a gold wire frame and an iridescent pixel area that glows
 * with `lit`. Faces +z; `w` wide. `bayer` 0..1 (added 2026-12-20, default off) shows the red, green and blue pixel
 * mosaic on the pixel area, so the chip reads as a camera sensor and not a lit panel. */
export const SensorChip: React.FC<Group & { w?: number; lit?: number; f?: number; hit?: number | number[]; bayer?: number }> = ({ w = 0.24, lit = 0.4, f = 0, hit, bayer = 0, ...g }) => {
  const s = 1 + 0.06 * punch(f, hit);
  const h = w * 0.82;
  const bq = q(bayer, 10);
  const bm = React.useMemo(() => {
    if (bq <= 0) return null;
    const m = new THREE.MeshBasicMaterial({ map: bayerTexture(24), transparent: true, opacity: bq, toneMapped: false });
    m.color.setScalar(0.55 + 0.6 * q(lit, 10));
    return m;
  }, [bq, lit]);
  return (
    <group {...g} scale={times(g.scale, s)}>
      <mesh material={mat("ceramic", "#3a3328")}><BevelGeometry args={[w, h, 0.03]} /></mesh>
      <mesh position={[0, 0, 0.017]} material={mat("gold")}><boxGeometry args={[w * 0.84, h * 0.84, 0.004]} /></mesh>
      <mesh position={[0, 0, 0.021]} material={mat("silicon")}><boxGeometry args={[w * 0.72, h * 0.72, 0.006]} /></mesh>
      <mesh position={[0, 0, 0.026]} material={glow(TECH.cyan, q((0.15 + 0.6 * lit) * (1 - 0.7 * bq)))}><planeGeometry args={[w * 0.68, h * 0.68]} /></mesh>
      {bm && <mesh position={[0, 0, 0.028]} material={bm}><planeGeometry args={[w * 0.68, h * 0.68]} /></mesh>}
    </group>
  );
};

/** An iPhone Pro standing upright, back toward +z. `tilt` [rx, rz] radians (the hand's shake), `see` 0..1 turns the
 * bump and the back round it to an x-ray shell and shows the main sensor, `shift` [x, y] moves that sensor inside
 * (world units), `sensorLit`, `screen` lights the front. Children ride in the phone's frame. */
export const IPhonePro: React.FC<Group & { tilt?: [number, number]; see?: number; shift?: [number, number]; sensorLit?: number; screen?: number; f?: number; hit?: number | number[]; children?: React.ReactNode }> = ({
  tilt = [0, 0], see = 0, shift = [0, 0], sensorLit = 0.5, screen = 0.6, f = 0, hit, children, ...g
}) => {
  const { w, h, t, r, bump, bumpS, lenses, lensR } = IP;
  const s = 1 + 0.03 * punch(f, hit);
  const sv = q(see, 10);
  const shell = sv > 0.05 ? xray("#9fc7ff", 0.35 + 0.65 * sv) : mat("glossy", IP.body);
  const sc = ipSensor();
  return (
    <group {...g} rotation={[tilt[0], 0, tilt[1]]} scale={times(g.scale, s)}>
      {/* frame and back */}
      <mesh material={mat("brushed", "#9aa3b2")}><BevelGeometry args={[w, h, t]} radius={r * 0.5} /></mesh>
      <mesh position={[0, 0, t / 2 + 0.002]} material={sv > 0.05 ? xray("#9fc7ff", 0.25 + 0.4 * sv) : mat("glossy", IP.body)}><BevelGeometry args={[w * 0.97, h * 0.985, 0.01]} radius={0.004} /></mesh>
      {/* the front screen */}
      <mesh position={[0, 0, -t / 2 - 0.002]} rotation-y={Math.PI} material={glow("#3a6cff", q(0.15 + 0.6 * screen))}><planeGeometry args={[w * 0.92, h * 0.95]} /></mesh>
      {/* the bump */}
      <group position={[bump[0], bump[1], t / 2 + 0.02]}>
        <mesh material={shell}><BevelGeometry args={[bumpS, bumpS, 0.035]} radius={0.012} /></mesh>
        {lenses.map(([x, y], i) => (i === 0 && sv > 0.3
          ? <mesh key={i} position={[x, y, 0.035]} material={glow(TECH.cyan, q(0.5 * sv))}><ringGeometry args={[lensR * 1.05, lensR * 1.2, 40]} /></mesh>
          : <LensFace key={i} position={[x, y, 0.03]} r={lensR} see={i === 0 ? sv : 0} />))}
        <mesh position={[0.15, 0.2, 0.02]} material={glow("#fff4d8", 0.6)}><circleGeometry args={[0.035, 16]} /></mesh>
        <mesh position={[0.15, -0.2, 0.02]} material={mat("glossy", "#0a0c12")}><circleGeometry args={[0.03, 16]} /></mesh>
      </group>
      {/* the main sensor inside, on its stage (seen only through the x-ray) */}
      {sv > 0.05 && (
        <group position={[sc[0], sc[1], sc[2] + 0.06]}>
          <mesh material={glow("#0b1322", q(0.6 * sv))}><planeGeometry args={[0.36, 0.32]} /></mesh>
          {[[-0.16, 0], [0.16, 0], [0, -0.14], [0, 0.14]].map(([x, y], i) => (
            <mesh key={i} position={[x!, y!, 0.006]} material={glow(TECH.amber, q(0.25 + 0.5 * sv * sensorLit))}><boxGeometry args={i < 2 ? [0.025, 0.12, 0.01] : [0.12, 0.025, 0.01]} /></mesh>
          ))}
          <SensorChip position={[shift[0], shift[1], 0.012]} w={0.2} lit={sensorLit} f={f} hit={hit} />
        </group>
      )}
      {children}
    </group>
  );
};

/** A clay hand holding the phone from below (phone at the origin in its own frame): the palm behind, four jointed
 * fingers (knuckle, two phalanges, a nail) curled round the right edge onto the back, middle finger longest, a
 * two-jointed thumb on the left edge, the forearm going down and back (animator 2026-12-20: fingers were plain tubes). */
export const PhoneHand: React.FC<Group & { skin?: string }> = ({ skin = IP.skin, ...g }) => {
  const m = mat("clay", skin);
  const nail = mat("glossy", "#e9c2ae");
  const crease = mat("clay", "#a9704f");
  const { w, h, t } = IP;
  const fingers: [number, number][] = [[0.38, 0.078], [0.44, 0.084], [0.4, 0.08], [0.31, 0.07]];
  const zb = t / 2 + 0.075;
  return (
    <group {...g}>
      <mesh position={[0.05, -h * 0.3, -t / 2 - 0.12]} material={m}><BevelGeometry args={[w * 0.95, h * 0.42, 0.2]} radius={0.09} /></mesh>
      <mesh position={[0.1, -h * 0.62, -0.38]} rotation-x={-0.6} material={m}><cylinderGeometry args={[0.26, 0.3, 1.6, 24]} /></mesh>
      {fingers.map(([len, rad], i) => {
        const y = -h * 0.04 - i * 0.235;
        const l1 = len * 0.55, l2 = len * 0.45;
        return (
          <group key={i} position={[w / 2, y, 0]} rotation-z={0.04 * (i - 1.5)}>
            {/* round the edge */}
            <mesh position={[0.045, 0, -0.01]} rotation-x={Math.PI / 2} material={m}><capsuleGeometry args={[rad * 1.05, t + 0.05, 6, 14]} /></mesh>
            <mesh position={[0.02, 0, zb]} material={m}><sphereGeometry args={[rad * 1.12, 16, 12]} /></mesh>
            {/* the middle and end phalanges on the back, the end one a little lower and thinner */}
            <mesh position={[-l1 / 2 + 0.02, 0, zb]} rotation-z={Math.PI / 2} material={m}><capsuleGeometry args={[rad, l1, 6, 14]} /></mesh>
            <mesh position={[-l1 + 0.02, 0, zb + 0.004]} material={m}><sphereGeometry args={[rad * 1.04, 16, 12]} /></mesh>
            <mesh position={[-l1 + 0.025, 0, zb + rad * 0.98]} rotation-y={Math.PI / 2} material={crease}><torusGeometry args={[rad * 0.25, rad * 0.06, 4, 10, Math.PI]} /></mesh>
            <group position={[-l1 + 0.02, 0, zb]} rotation-z={-0.06}>
              <mesh position={[-l2 / 2, 0, -0.004]} rotation-z={Math.PI / 2} material={m}><capsuleGeometry args={[rad * 0.9, l2 - rad * 0.4, 6, 14]} /></mesh>
              <mesh position={[-l2 + rad * 0.55, 0, rad * 0.62]} scale={[1.3, 0.85, 0.32]} material={nail}><sphereGeometry args={[rad * 0.62, 16, 10]} /></mesh>
            </group>
          </group>
        );
      })}
      {/* the thumb on the left edge: base, knuckle, tip with its nail */}
      <group position={[-w / 2 - 0.06, -h * 0.3, -0.04]} rotation-z={0.3}>
        <mesh rotation-z={0} material={m}><capsuleGeometry args={[0.105, 0.32, 6, 14]} /></mesh>
        <mesh position={[0, 0.2, 0.01]} material={m}><sphereGeometry args={[0.1, 16, 12]} /></mesh>
        <group position={[0, 0.2, 0.01]} rotation-z={-0.25}>
          <mesh position={[0, 0.15, 0]} material={m}><capsuleGeometry args={[0.092, 0.2, 6, 14]} /></mesh>
          <mesh position={[0.0, 0.25, 0.07]} scale={[0.85, 1.2, 0.32]} material={nail}><sphereGeometry args={[0.06, 16, 10]} /></mesh>
        </group>
      </group>
    </group>
  );
};

/** A camera module cut open side-on, light arriving from +y (lens on top, sensor at the bottom), facing +z.
 * kind "sensor": the lens stays still and the sensor slides by `shift` (x); kind "lens": the lens barrel swings by
 * `shift` and the sensor stays. `coils` 0..1 glows the four coil motors, `lit` lights the sensor, `dim` greys it. */
export const CameraModule: React.FC<Group & { kind?: "sensor" | "lens"; shift?: number; coils?: number; lit?: number; dim?: number; f?: number; hit?: number | number[] }> = ({
  kind = "sensor", shift = 0, coils = 0, lit = 0.4, dim = 0, f = 0, hit, ...g
}) => {
  const s = 1 + 0.04 * punch(f, hit);
  const dk = q(dim, 10);
  const lensX = kind === "lens" ? shift : 0;
  const senX = kind === "sensor" ? shift : 0;
  const housing = mat("blackPlastic", dk > 0.3 ? "#15171c" : "#20232c");
  return (
    <group {...g} scale={times(g.scale, s)}>
      {/* the cut housing: back wall, base and two side walls */}
      <mesh position={[0, 0.55, -0.32]} material={housing}><BevelGeometry args={[1.5, 1.7, 0.08]} radius={0.03} /></mesh>
      <mesh position={[0, -0.32, 0]} material={mat("pcbDark")}><BevelGeometry args={[1.6, 0.08, 0.7]} radius={0.02} /></mesh>
      {[-0.74, 0.74].map((x) => <mesh key={x} position={[x, 0.55, 0]} material={housing}><BevelGeometry args={[0.06, 1.7, 0.66]} radius={0.02} /></mesh>)}
      {/* the lens barrel: a tube with four glass elements, on two springs */}
      <group position={[lensX, 0.85, 0]}>
        <mesh material={mat("brushed", "#7b818d")}><cylinderGeometry args={[0.42, 0.42, 0.9, 40, 1, true, -Math.PI / 2, Math.PI]} /></mesh>
        {[0.32, 0.12, -0.08, -0.28].map((y, i) => (
          <mesh key={i} position={[0, y, 0]} scale={[1, 0.28, 1]} material={mat("glass")}><sphereGeometry args={[0.38 - i * 0.03, 32, 16]} /></mesh>
        ))}
        {kind === "lens" && [-1, 1].map((sd) => (
          <mesh key={sd} position={[sd * 0.56, 0, 0]} rotation-z={Math.PI / 2} material={mat("solder")}><torusGeometry args={[0.05, 0.012, 6, 16]} /></mesh>
        ))}
      </group>
      {/* the coil motors (round the lens for "lens", round the sensor for "sensor") */}
      {(kind === "lens" ? [[-0.6, 0.85], [0.6, 0.85]] : [[-0.6, -0.12], [0.6, -0.12]]).map(([x, y], i) => (
        <group key={i} position={[x!, y!, 0]}>
          <mesh rotation-z={Math.PI / 2} material={mat("copper")}><cylinderGeometry args={[0.1, 0.1, 0.16, 20]} /></mesh>
          <mesh rotation-z={Math.PI / 2} material={glow(TECH.amber, q(0.1 + 0.85 * coils))}><cylinderGeometry args={[0.105, 0.105, 0.06, 20]} /></mesh>
        </group>
      ))}
      {/* the sensor on its stage, on thin flex springs */}
      <group position={[senX, -0.18, 0]}>
        <mesh position={[0, -0.04, 0]} material={mat("ceramic", "#3a3328")}><BevelGeometry args={[0.7, 0.06, 0.5]} radius={0.015} /></mesh>
        <mesh position={[0, 0.005, 0]} material={mat("silicon")}><boxGeometry args={[0.52, 0.02, 0.38]} /></mesh>
        <mesh position={[0, 0.018, 0]} rotation-x={-Math.PI / 2} material={glow(dk > 0.3 ? "#5d6470" : TECH.cyan, q((0.15 + 0.7 * lit) * (1 - 0.7 * dk)))}><planeGeometry args={[0.5, 0.36]} /></mesh>
      </group>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[(sd * 0.55 + senX) / 2 + sd * 0.17, -0.24, 0]} material={mat("gold")}><boxGeometry args={[Math.abs(sd * 0.55 - senX) * 0.5 + 0.05, 0.012, 0.3]} /></mesh>
      ))}
    </group>
  );
};

/** A gyroscope chip on a board: a package whose lid is see-through by `see`, a tiny vibrating mass inside that rocks
 * by `rock` (radians), its comb fingers glowing with `lit`. Faces +y (lying on the board). */
export const GyroChip: React.FC<Group & { see?: number; rock?: number; lit?: number; f?: number; hit?: number | number[] }> = ({ see = 0, rock = 0, lit = 0.4, f = 0, hit, ...g }) => {
  const s = 1 + 0.06 * punch(f, hit);
  const sv = q(see, 10);
  return (
    <group {...g} scale={times(g.scale, s)}>
      <mesh material={mat("ceramic", "#22252e")}><BevelGeometry args={[0.6, 0.1, 0.6]} radius={0.02} /></mesh>
      <mesh position={[0, 0.06, 0]} material={sv > 0.05 ? xray("#9fc7ff", 0.3 + 0.6 * sv) : mat("blackPlastic")}><BevelGeometry args={[0.56, 0.03, 0.56]} radius={0.01} /></mesh>
      {sv > 0.05 && (
        <group position={[0, 0.06, 0]} rotation-y={rock}>
          <mesh material={mat("silicon")}><boxGeometry args={[0.3, 0.02, 0.3]} /></mesh>
          {[-0.12, -0.06, 0, 0.06, 0.12].map((z) => (
            <mesh key={z} position={[0.2, 0, z]} material={glow(TECH.cyan, q(0.2 + 0.7 * lit))}><boxGeometry args={[0.1, 0.012, 0.015]} /></mesh>
          ))}
          {[-0.12, -0.06, 0, 0.06, 0.12].map((z) => (
            <mesh key={`l${z}`} position={[-0.2, 0, z]} material={glow(TECH.cyan, q(0.2 + 0.7 * lit))}><boxGeometry args={[0.1, 0.012, 0.015]} /></mesh>
          ))}
        </group>
      )}
    </group>
  );
};

/** A night street behind or round a scene: lamp posts with warm glowing heads, a row of dark buildings with lit
 * windows (seeded by index), a wet ground strip. Spans x ±`span`, at depth `z`. `on` 0..1 lights them. */
export const NightStreet: React.FC<Group & { span?: number; on?: number }> = ({ span = 9, on = 1, ...g }) => {
  const o = q(on, 10);
  const lamps = [-span * 0.8, -span * 0.35, span * 0.15, span * 0.6];
  return (
    <group {...g}>
      {Array.from({ length: 9 }, (_, i) => {
        const x = -span + (i + 0.5) * (2 * span / 9);
        const bh = 2.2 + ((i * 7) % 5) * 0.55;
        return (
          <group key={i} position={[x, bh / 2, -1.2]}>
            <mesh material={mat("blackPlastic", "#121826")}><boxGeometry args={[2 * span / 9 - 0.12, bh, 1]} /></mesh>
            {Array.from({ length: 6 }, (_, k) => {
              const lit = ((i * 13 + k * 5) % 7) < 3;
              return lit ? <mesh key={k} position={[((k % 2) - 0.5) * 0.7, bh / 2 - 0.5 - Math.floor(k / 2) * 0.65, 0.51]} material={glow("#ffcf7a", q(0.35 * o))}><planeGeometry args={[0.32, 0.36]} /></mesh> : null;
            })}
          </group>
        );
      })}
      {lamps.map((x, i) => (
        <group key={i} position={[x, 0, 0.6]}>
          <mesh position={[0, 1.6, 0]} material={mat("blackPlastic", "#2a2f3a")}><cylinderGeometry args={[0.04, 0.05, 3.2, 10]} /></mesh>
          <mesh position={[0, 3.25, 0]} material={glow("#ffd27a", q(0.2 + 0.8 * o))}><sphereGeometry args={[0.17, 18, 12]} /></mesh>
          <mesh position={[0, 0.01, 0.2]} rotation-x={-Math.PI / 2} material={glow("#ffb347", q(0.12 * o))}><circleGeometry args={[0.9, 28]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** A glowing beam of light from `from` to `to` (a cone narrowing onto the target), drawn on by `k`. */
export const LightBeam: React.FC<{ from: V3; to: V3; k?: number; r0?: number; r1?: number; color?: string; opacity?: number }> = ({ from, to, k = 1, r0 = 0.25, r1 = 0.03, color = "#ffe3a3", opacity = 0.35 }) => {
  if (k <= 0.01) return null;
  const d: V3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const L = Math.hypot(d[0], d[1], d[2]) || 1;
  const len = L * c01(k);
  const dir = new THREE.Vector3(d[0] / L, d[1] / L, d[2] / L);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  const mid: V3 = [from[0] + dir.x * len / 2, from[1] + dir.y * len / 2, from[2] + dir.z * len / 2];
  return (
    <mesh position={mid} quaternion={quat} material={glow(color, q(opacity, 20))}>
      <cylinderGeometry args={[r0, r0 + (r1 - r0) * c01(k), len, 24, 1, true]} />
    </mesh>
  );
};

/** A spot of light on a surface (lying in the plane the group faces, +z) that can smear: `trail` is a list of
 * earlier offsets [x, y] it passed, drawn as a fading streak; `bright` 0..1. */
export const LightSpot: React.FC<Group & { trail?: [number, number][]; bright?: number; r?: number; color?: string }> = ({ trail = [], bright = 1, r = 0.06, color = "#fff2c4", ...g }) => (
  <group {...g}>
    {trail.map(([x, y], i) => (
      <mesh key={i} position={[x, y, 0.001 * i]} material={glow(color, q(0.08 + 0.5 * bright * ((i + 1) / (trail.length + 1)), 20))}><circleGeometry args={[r * (0.7 + 0.3 * (i + 1) / (trail.length + 1)), 20]} /></mesh>
    ))}
    <mesh position={[0, 0, 0.002 * (trail.length + 1)]} material={glow(color, q(0.3 + 0.7 * bright))}><circleGeometry args={[r, 24]} /></mesh>
  </group>
);

/** A photo card (portrait, facing +z): a dark night scene of street lights, sharp or blurred by `blur` 0..1 (each
 * light stretched into a streak), with a white border. `k` 0..1 grows it in. */
export const PhotoCard: React.FC<Group & { blur?: number; k?: number; w?: number }> = ({ blur = 0, k = 1, w = 1.1, ...g }) => {
  if (k <= 0.01) return null;
  const h = w * 1.35;
  const b = q(blur, 10);
  const lights: [number, number, string][] = [[-0.3, 0.25, "#ffd27a"], [0.05, 0.32, "#ffcf7a"], [0.32, 0.18, "#ffe3a3"], [-0.12, -0.05, "#7fd6ff"], [0.25, -0.2, "#ffb347"], [-0.32, -0.28, "#ffd27a"]];
  return (
    <group {...g} scale={[k, k, k]}>
      <mesh material={mat("white")}><BevelGeometry args={[w, h, 0.02]} radius={0.008} /></mesh>
      <mesh position={[0, 0.04, 0.012]} material={glow("#0b1428", 0.95)}><planeGeometry args={[w * 0.9, h * 0.8]} /></mesh>
      {lights.map(([x, y, c], i) => (
        <mesh key={i} position={[x * w, (y + 0.03) * h, 0.014]} scale={[1 + 3.2 * b, 1 - 0.35 * b, 1]} material={glow(c, q(0.95 - 0.35 * b))}><circleGeometry args={[0.035 * w * 1.4, 18]} /></mesh>
      ))}
    </group>
  );
};

/** A single hair lying along x, `len` long, `r` thick (dark brown, slightly glossy), rolled in by `k`. `scales` 0..1
 * (added 2026-12-20, default off) adds the overlapping cuticle scales and a lengthwise sheen a microscope shows, so a
 * close hair reads as a hair and not a rod or a plank. */
export const Hair3D: React.FC<Group & { len?: number; r?: number; k?: number; scales?: number }> = ({ len = 4, r = 0.35, k = 1, scales = 0, ...g }) => {
  if (k <= 0.01) return null;
  const n = Math.round(len / (r * 0.55));
  const sk = q(scales, 10);
  return (
    <group {...g}>
      <group position={[-(1 - c01(k)) * len, 0, 0]} rotation-x={(1 - c01(k)) * 3}>
        <mesh rotation-z={Math.PI / 2} material={mat("glossy", "#3b2414")}>
          <cylinderGeometry args={[r, r, len, 32]} />
        </mesh>
        {sk > 0 && Array.from({ length: n }, (_, i) => (
          <mesh key={i} position={[-len / 2 + (i + 0.5) * (len / n), 0, 0]} rotation-y={Math.PI / 2} rotation-x={0.25 * Math.sin(i * 1.7)} material={mat("glossy", "#5a3820")}>
            <torusGeometry args={[r * 1.005, r * 0.045, 6, 32]} />
          </mesh>
        ))}
        {sk > 0 && (
          <mesh position={[0, r * 0.55, r * 0.6]} rotation-z={Math.PI / 2} material={glow("#c79a6a", q(0.25 * sk, 20))}>
            <cylinderGeometry args={[r * 0.12, r * 0.12, len * 0.98, 12]} />
          </mesh>
        )}
      </group>
    </group>
  );
};
