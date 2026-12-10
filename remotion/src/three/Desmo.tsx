// Desmo (2026-12-06, for v-20261206-21): a desmodromic valve train and an ordinary spring valve train, cut open in a
// side-on slice (camshaft along z, valve vertical at x = 0, the valve opens downward into the cylinder), plus a red
// superbike, a small vintage racer, a night track, a dyno and a pit board. Illustrations, not to scale.
// Desmo geometry: one camshaft at DESMO.cam carries an opening lobe (z = DESMO.zO, its bump touches the top rocker
// from below) and a closing lobe (z = DESMO.zC, a bigger cam with a dip, touching the forked bottom rocker from
// above). The top rocker pushes the valve tip down to open it; the bottom rocker's fork lifts a collar on the stem to
// pull it shut. Both lobes are cut from the same lift curve, so the valve always follows the cams exactly.
// Everything is a pure function of its props; no figures are drawn here (pass them with FigLabel3D from params.fig).
import React, { useMemo } from "react";
import * as THREE from "three";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { punch } from "./Turbofan";
import { BevelGeometry } from "./Bevel";

type Group = React.JSX.IntrinsicElements["group"];
const qz = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;
const TAU = Math.PI * 2;

/** Shared dimensions (world units). */
export const DESMO = {
  cam: [-1.2, 0.62] as [number, number],
  rO: 0.32,
  rC: 0.46,
  lmax: 0.24,
  /** half-width of the lobe's bump (radians of cam turn) */
  w: 1.15,
  pivX: -0.6,
  oY: 1.0,
  cY: 0.1,
  tipY: 0.94,
  collarY: 0.42,
  seatY: -1.0,
  zO: 0.14,
  zC: -0.14,
  headR: 0.3,
  steel: "#b9c0cb",
  dark: "#3c424c",
  red: "#d0142c",
  hot: "#ff3b30",
  open: TECH.cyan,
  close: TECH.amber,
} as const;

/** The lift bump 0..1 for a cam angle (peak at 0, 2π periodic). */
export function camBump(theta: number, w: number = DESMO.w): number {
  let p = ((theta % TAU) + TAU) % TAU;
  if (p > Math.PI) p -= TAU;
  return Math.abs(p) < w ? 0.5 * (1 + Math.cos((Math.PI * p) / w)) : 0;
}
/** The valve's lift (world units, downward) for a cam angle. */
export const desmoLift = (theta: number) => DESMO.lmax * camBump(theta);

/** A cam lobe: an extruded profile whose radius at the contact angle `at` (0 = top, π = bottom) is r0 + s·lmax·bump,
 * turned by `angle`. Same `angle` on the opening (s +1, at 0) and closing (s −1, at π) lobes keeps them conjugate. */
export const CamLobe: React.FC<Group & { r0: number; s?: 1 | -1; at?: number; angle?: number; depth?: number; lit?: number; color?: string; preset?: "brushed" | "gold" }> = ({
  r0, s = 1, at = 0, angle = 0, depth = 0.2, lit = 0, color = DESMO.open, preset = "brushed", ...g
}) => {
  const geo = useMemo(() => {
    const shape = new THREE.Shape();
    const n = 96;
    for (let i = 0; i <= n; i++) {
      const phi = (i / n) * TAU;
      const r = r0 + s * DESMO.lmax * camBump(at - phi);
      const x = -Math.sin(phi) * r, y = Math.cos(phi) * r;
      if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.08, 0, TAU, true);
    shape.holes.push(hole);
    const g2 = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 8 });
    g2.translate(0, 0, -depth / 2);
    return g2;
  }, [r0, s, at, depth]);
  const l = qz(lit, 5);
  return (
    <group {...g}>
      <mesh geometry={geo} rotation-z={angle} material={l > 0 ? glow(color, Math.max(0.5, l)) : mat(preset, DESMO.steel)} castShadow />
    </group>
  );
};

/** A poppet valve, closed with its head on the seat at y = DESMO.seatY, lowered by `lift`. `collar` adds the desmo
 * closing collar on the stem; `color` tints it (a hot red when it hangs open). */
export const Valve3D: React.FC<Group & { lift?: number; collar?: boolean; lit?: number; color?: string }> = ({ lift = 0, collar = false, lit = 0, color = DESMO.close, ...g }) => {
  const { seatY, tipY, headR, collarY } = DESMO;
  const l = qz(lit, 5);
  const m = l > 0 ? glow(color, Math.max(0.45, l)) : mat("brushed", DESMO.steel);
  const stemH = tipY - seatY - 0.1;
  return (
    <group {...g}>
      <group position={[0, -lift, 0]}>
        <mesh position={[0, seatY + 0.1 + stemH / 2, 0]} material={m} castShadow>
          <cylinderGeometry args={[0.045, 0.045, stemH, 16]} />
        </mesh>
        <mesh position={[0, seatY + 0.07, 0]} material={m} castShadow>
          <cylinderGeometry args={[0.07, headR, 0.14, 40]} />
        </mesh>
        <mesh position={[0, seatY - 0.01, 0]} material={m}>
          <cylinderGeometry args={[headR, headR, 0.03, 40]} />
        </mesh>
        {collar && (
          <mesh position={[0, collarY, 0]} material={mat("brushed", "#d9dee6")} castShadow>
            <cylinderGeometry args={[0.14, 0.12, 0.06, 28]} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/** The cut-open head around the valve: a back wall, the port, the seat ring, the cylinder below and a piston at
 * `piston` 0..1 (never reaching the open valve). `flash` lights the seat (a closing valve sealing), `gap` glows the
 * opening under the valve head. */
export const HeadSlice: React.FC<Group & { piston?: number; flash?: number; gap?: number; gapColor?: string; lift?: number; tone?: string }> = ({
  piston = 0, flash = 0, gap = 0, gapColor = DESMO.open, lift = 0, tone = "#2a2f38", ...g
}) => {
  const { seatY, headR } = DESMO;
  const fl = qz(flash, 5), gp = qz(gap, 5);
  const py = -1.95 + 0.45 * Math.min(1, Math.max(0, piston));
  return (
    <group {...g}>
      {/* back wall of the cut */}
      <mesh position={[-0.5, -0.3, -0.42]} material={mat("brushed", tone, { metalness: 0.6, roughness: 0.55 })} receiveShadow>
        <BevelGeometry args={[3.4, 3.4, 0.06]} />
      </mesh>
      {/* the head's cut faces round the chamber */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.95, seatY + 0.18, -0.12]} material={mat("brushed", "#59606b")} castShadow>
          <BevelGeometry args={[0.6, 0.36, 0.6]} />
        </mesh>
      ))}
      {/* the seat ring */}
      <mesh position={[0, seatY, 0]} rotation-x={Math.PI / 2} material={fl > 0 ? glow(DESMO.close, Math.max(0.5, fl)) : mat("gold", "#c9a24a")}>
        <torusGeometry args={[headR + 0.02, 0.035, 10, 48]} />
      </mesh>
      {/* the opening under the head */}
      {gp > 0 && lift > 0.02 && (
        <mesh position={[0, seatY - lift / 2, 0]} material={glow(gapColor, gp * 0.7)}>
          <cylinderGeometry args={[headR + 0.02, headR + 0.02, lift, 40, 1, true]} />
        </mesh>
      )}
      {/* the cylinder walls and the piston */}
      {[-1, 1].map((s) => (
        <mesh key={`w${s}`} position={[s * 0.62, -1.75, -0.12]} material={mat("brushed", "#4a515c")}>
          <BevelGeometry args={[0.12, 1.3, 0.6]} />
        </mesh>
      ))}
      <group position={[0, py, 0]}>
        <mesh material={mat("aluminium")} castShadow>
          <cylinderGeometry args={[0.54, 0.54, 0.4, 40]} />
        </mesh>
        {[0.08, -0.02].map((y) => (
          <mesh key={y} position={[0, y, 0]} material={mat("brushed", "#6b727d")}>
            <cylinderGeometry args={[0.55, 0.55, 0.03, 40]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** A rocker arm (a beam pivoting at its middle), `len` long, tipped by `tilt` radians (negative: right end down). */
const Beam: React.FC<Group & { len: number; tilt: number; depth: number; m: THREE.Material }> = ({ len, tilt, depth, m, ...g }) => (
  <group {...g} rotation-z={tilt}>
    <mesh material={m} castShadow>
      <BevelGeometry args={[len, 0.1, depth]} />
    </mesh>
  </group>
);

/** The whole desmodromic valve train, cut open. `angle` turns the camshaft (the valve follows `desmoLift(angle)`).
 * `openLit` / `closeLit` light the opening lobe and top rocker (cyan) / the closing lobe and forked rocker (amber);
 * `valveLit`, `flash` (the seat), `gap` (the opening), `piston`, `head` (draw the slice), `labels` none here. */
export const DesmoHead: React.FC<Group & {
  angle?: number; openLit?: number; closeLit?: number; valveLit?: number; flash?: number; gap?: number; piston?: number;
  head?: boolean; tone?: string; f?: number; hit?: number | number[]; closing?: boolean;
}> = ({ angle = 0, openLit = 0, closeLit = 0, valveLit = 0, flash = 0, gap = 0, piston = 0, head = true, tone, f = 0, hit, closing = true, ...g }) => {
  const { cam, rO, rC, pivX, oY, cY, zO, zC } = DESMO;
  const L = desmoLift(angle);
  const tilt = -Math.atan2(L, Math.abs(pivX));
  const ol = qz(openLit, 5), cl = qz(closeLit, 5);
  const kick = 1 + 0.05 * punch(f, hit);
  const mO = ol > 0 ? glow(DESMO.open, Math.max(0.45, ol)) : mat("brushed", "#9aa3b0");
  const mC = cl > 0 ? glow(DESMO.close, Math.max(0.45, cl)) : mat("brushed", "#8a929e");
  return (
    <group {...g}>
      <group scale={kick}>
        {head && <HeadSlice piston={piston} flash={flash} gap={gap} lift={L} tone={tone} />}
        {/* camshaft and its two lobes */}
        <mesh position={[cam[0], cam[1], 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#7d8591")}>
          <cylinderGeometry args={[0.08, 0.08, 1.1, 20]} />
        </mesh>
        <CamLobe position={[cam[0], cam[1], zO]} r0={rO} s={1} at={0} angle={angle} lit={openLit} color={DESMO.open} />
        {closing && <CamLobe position={[cam[0], cam[1], zC]} r0={rC} s={-1} at={Math.PI} angle={angle} lit={closeLit} color={DESMO.close} />}
        {/* top (opening) rocker on its pivot */}
        <mesh position={[pivX, oY, 0.1]} rotation-x={Math.PI / 2} material={mat("brushed", DESMO.dark)}>
          <cylinderGeometry args={[0.06, 0.06, 0.5, 16]} />
        </mesh>
        <Beam position={[pivX, oY + 0.01, 0.1]} len={1.32} tilt={tilt} depth={0.26} m={mO} />
        {/* bottom (closing) rocker: a beam to the left, a fork round the stem to the right */}
        {closing && (
          <group position={[pivX, cY, 0]} rotation-z={tilt}>
            <mesh position={[0, 0, -0.1]} rotation-x={Math.PI / 2} material={mat("brushed", DESMO.dark)}>
              <cylinderGeometry args={[0.06, 0.06, 0.42, 16]} />
            </mesh>
            <mesh position={[-0.32, 0, zC]} material={mC} castShadow>
              <BevelGeometry args={[0.72, 0.1, 0.18]} />
            </mesh>
            <mesh position={[0.2, 0, -0.04]} material={mC} castShadow>
              <BevelGeometry args={[0.42, 0.1, 0.3]} />
            </mesh>
            {[-1, 1].map((s) => (
              <group key={s}>
                <mesh position={[0.52, 0, s * 0.1]} material={mC}>
                  <BevelGeometry args={[0.24, 0.08, 0.06]} />
                </mesh>
                <mesh position={[0.6, 0.15, s * 0.1]} material={mC}>
                  <BevelGeometry args={[0.07, 0.3, 0.06]} />
                </mesh>
              </group>
            ))}
          </group>
        )}
        <Valve3D lift={L} collar={closing} lit={valveLit} color={DESMO.close} />
      </group>
    </group>
  );
};

/** A coil spring along y from 0 up to `h`, `turns` coils of radius `r`, wire `wire`. */
export const CoilSpring: React.FC<Group & { h: number; r?: number; turns?: number; wire?: number; lit?: number; color?: string }> = ({
  h, r = 0.2, turns = 6, wire = 0.028, lit = 0, color = TECH.cyan, ...g
}) => {
  const hq = Math.round(h * 50) / 50;
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const n = turns * 24;
    for (let i = 0; i <= n; i++) {
      const a = (i / 24) * TAU;
      pts.push(new THREE.Vector3(Math.cos(a) * r, (i / n) * hq, Math.sin(a) * r));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, wire, 8, false);
  }, [hq, r, turns, wire]);
  const l = qz(lit, 5);
  return (
    <group {...g}>
      <mesh geometry={geo} material={l > 0 ? glow(color, Math.max(0.45, l)) : mat("brushed", "#c4cad3")} castShadow />
    </group>
  );
};

/** An ordinary spring valve train: one cam right above the valve pressing a bucket on its tip, a coil spring round
 * the stem pushing it back up. `angle` turns the cam; `lift` (optional) overrides where the valve really is (a valve
 * that floats lags the cam); `hot` turns the valve red; `springLit`, `camLit`, `flash`, `gap`, `piston`, `head`. */
export const SpringHead: React.FC<Group & {
  angle?: number; lift?: number; hot?: number; springLit?: number; camLit?: number; flash?: number; gap?: number; piston?: number;
  head?: boolean; tone?: string; f?: number; hit?: number | number[]; blur?: number;
}> = ({ angle = 0, lift, hot = 0, springLit = 0, camLit = 0, flash = 0, gap = 0, piston = 0, head = true, tone, f = 0, hit, blur = 0, ...g }) => {
  const camL = desmoLift(angle);
  const L = lift ?? camL;
  const camY = DESMO.tipY + 0.1 + DESMO.rO;
  const kick = 1 + 0.05 * punch(f, hit);
  const h = qz(hot, 5);
  const floorY = 0.15;
  const topY = 0.82 - L;
  return (
    <group {...g}>
      <group scale={kick}>
        {head && <HeadSlice piston={piston} flash={flash} gap={gap} gapColor={h > 0 ? DESMO.hot : DESMO.open} lift={L} tone={tone} />}
        <mesh position={[0, camY, 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#7d8591")}>
          <cylinderGeometry args={[0.08, 0.08, 0.9, 20]} />
        </mesh>
        <CamLobe position={[0, camY, 0]} r0={DESMO.rO} s={1} at={Math.PI} angle={angle} lit={camLit} color={DESMO.open} />
        {blur > 0.05 && (
          <mesh position={[0, camY, 0.12]} material={glow(DESMO.open, qz(blur * 0.35))}>
            <circleGeometry args={[DESMO.rO + DESMO.lmax, 40]} />
          </mesh>
        )}
        {/* the bucket on the valve tip */}
        <mesh position={[0, DESMO.tipY + 0.05 - L, 0]} material={mat("brushed", "#d0d5dd")} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.1, 32]} />
        </mesh>
        {/* the spring seat and the retainer */}
        <mesh position={[0, floorY - 0.02, 0]} material={mat("brushed", "#6d7480")}>
          <cylinderGeometry args={[0.27, 0.27, 0.04, 32]} />
        </mesh>
        <mesh position={[0, topY + 0.02, 0]} material={mat("brushed", "#d9dee6")}>
          <cylinderGeometry args={[0.25, 0.2, 0.05, 32]} />
        </mesh>
        <CoilSpring position={[0, floorY, 0]} h={Math.max(0.2, topY - floorY)} lit={springLit} />
        <Valve3D lift={L} lit={h > 0 ? h : 0} color={DESMO.hot} />
      </group>
    </group>
  );
};

/** A tube (a frame member) from a to b. */
export const Strut: React.FC<{ a: V3; b: V3; r?: number; m: THREE.Material }> = ({ a, b, r = 0.035, m }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const mid = A.clone().add(B).multiplyScalar(0.5);
  const len = A.distanceTo(B);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return (
    <mesh position={mid.toArray() as V3} quaternion={q} material={m} castShadow>
      <cylinderGeometry args={[r, r, len, 10]} />
    </mesh>
  );
};

const Wheel: React.FC<Group & { r: number; tyre: number; spin: number; rim: THREE.Material; spokes?: number }> = ({ r, tyre, spin, rim, spokes = 5, ...g }) => (
  <group {...g}>
    <mesh material={mat("rubber")} castShadow>
      <torusGeometry args={[r - tyre, tyre, 14, 48]} />
    </mesh>
    <group rotation-z={-spin}>
      <mesh material={rim}>
        <torusGeometry args={[r - tyre * 1.9, 0.03, 8, 40]} />
      </mesh>
      {Array.from({ length: spokes }, (_, i) => (
        <mesh key={i} rotation-z={(i / spokes) * TAU} position={[0, 0, 0]} material={rim}>
          <BevelGeometry args={[0.05, (r - tyre * 1.9) * 2, 0.04]} />
        </mesh>
      ))}
      <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#8c949f")}>
        <cylinderGeometry args={[0.1, 0.1, 0.24, 16]} />
      </mesh>
    </group>
  </group>
);

/** Where the superbike's (rear) cylinder head sits, for cameras and labels. */
export const BIKE = { head: [-0.05, 1.42, 0] as V3, wheelR: 0.6, base: 2.8 };

/** A red sport bike side-on (nose +x, wheels on y = 0): a red trellis frame, an L-twin engine, tank, seat, tail,
 * fairing with a screen, forks and bars. `spin` turns the wheels, `lean` banks it, `see` 0..1 turns the bodywork to
 * an x-ray shell, `engine` glows the cylinder heads amber, `f` + `hit` punch it. */
export const Superbike: React.FC<Group & { spin?: number; lean?: number; see?: number; engine?: number; f?: number; hit?: number | number[]; livery?: string }> = ({
  spin = 0, lean = 0, see = 0, engine = 0, f = 0, hit, livery = DESMO.red, ...g
}) => {
  const R = BIKE.wheelR;
  const xr = see > 0.5;
  const body = xr ? xray(TECH.cyan, 0.8) : mat("glossy", livery, { clearcoat: 1, roughness: 0.25, metalness: 0.2 });
  const frame = mat("glossy", "#e01b2f", { metalness: 0.4, roughness: 0.3 });
  const eg = qz(engine, 5);
  const headM = eg > 0 ? glow(DESMO.close, Math.max(0.5, eg)) : mat("brushed", "#9ea6b2");
  const kick = 1 + 0.04 * punch(f, hit);
  const rim = mat("brushed", "#d6dbe3");
  return (
    <group {...g}>
      <group rotation-x={lean} scale={kick}>
        <Wheel position={[-1.4, R, 0]} r={R} tyre={0.13} spin={spin} rim={rim} />
        <Wheel position={[1.4, R, 0]} r={R} tyre={0.11} spin={spin} rim={rim} />
        {/* trellis frame */}
        {([[[0.95, 1.75, 0.12], [-0.2, 1.3, 0.16]], [[0.95, 1.75, -0.12], [-0.2, 1.3, -0.16]], [[0.95, 1.75, 0.12], [0.2, 0.9, 0.16]],
          [[0.95, 1.75, -0.12], [0.2, 0.9, -0.16]], [[-0.2, 1.3, 0.16], [0.2, 0.9, 0.16]], [[-0.2, 1.3, -0.16], [0.2, 0.9, -0.16]],
          [[-0.2, 1.3, 0.16], [-0.6, 1.0, 0.16]], [[-0.2, 1.3, -0.16], [-0.6, 1.0, -0.16]]] as [V3, V3][]).map(([a, b], i) => <Strut key={i} a={a} b={b} m={frame} />)}
        {/* swingarm */}
        <Strut a={[-0.5, 0.85, 0.12]} b={[-1.4, R, 0.12]} r={0.05} m={mat("brushed", "#c9ced6")} />
        {/* engine: crankcase, front cylinder leaning forward, rear cylinder upright, heads */}
        <mesh position={[0, 0.72, 0]} material={mat("brushed", "#5b626d")} castShadow>
          <BevelGeometry args={[0.9, 0.45, 0.42]} />
        </mesh>
        <group position={[0.3, 0.85, 0]} rotation-z={-1.2}>
          <mesh position={[0, 0.35, 0]} material={mat("brushed", "#6f7782")}>
            <BevelGeometry args={[0.34, 0.6, 0.36]} />
          </mesh>
          <mesh position={[0, 0.72, 0]} material={headM}>
            <BevelGeometry args={[0.4, 0.2, 0.42]} />
          </mesh>
        </group>
        <group position={[-0.1, 0.9, 0]} rotation-z={0.15}>
          <mesh position={[0, 0.25, 0]} material={mat("brushed", "#6f7782")}>
            <BevelGeometry args={[0.34, 0.5, 0.36]} />
          </mesh>
          <mesh position={[0, 0.58, 0]} material={headM}>
            <BevelGeometry args={[0.42, 0.2, 0.42]} />
          </mesh>
        </group>
        {/* tank, seat, tail, fairing, screen */}
        <mesh position={[0.2, 1.62, 0]} scale={[1, 0.55, 0.7]} material={body} castShadow>
          <sphereGeometry args={[0.5, 28, 18]} />
        </mesh>
        <mesh position={[-0.65, 1.66, 0]} material={xr ? body : mat("rubber", "#141418")}>
          <BevelGeometry args={[0.7, 0.1, 0.32]} />
        </mesh>
        <mesh position={[-1.1, 1.66, 0]} rotation-z={0.25} scale={[1, 0.35, 0.4]} material={body}>
          <sphereGeometry args={[0.42, 24, 14]} />
        </mesh>
        <mesh position={[1.0, 1.4, 0]} rotation-z={-0.5} scale={[0.6, 1, 0.55]} material={body} castShadow>
          <sphereGeometry args={[0.45, 24, 16]} />
        </mesh>
        <mesh position={[0.95, 1.95, 0]} rotation-z={-0.9} material={mat("glass")}>
          <BevelGeometry args={[0.36, 0.04, 0.4]} />
        </mesh>
        {/* forks and bars */}
        <Strut a={[1.4, R, 0.12]} b={[0.98, 1.82, 0.14]} r={0.04} m={mat("gold", "#d9a93a")} />
        <Strut a={[1.4, R, -0.12]} b={[0.98, 1.82, -0.14]} r={0.04} m={mat("gold", "#d9a93a")} />
        <Strut a={[0.9, 1.9, 0.35]} b={[0.9, 1.9, -0.35]} r={0.025} m={mat("brushed", "#30343c")} />
        {/* exhaust under the tail */}
        <Strut a={[0.1, 0.5, 0.2]} b={[-1.2, 1.25, 0.22]} r={0.07} m={mat("brushed", "#b0b6bf")} />
      </group>
    </group>
  );
};

/** A small silver racer of the 1950s side-on: thin tyres, a round tank, one upright cylinder, a round number plate at
 * the front (put the number on it from the beat). `spin`, `plate` lights the plate, `engine` glows the head. */
export const VintageRacer: React.FC<Group & { spin?: number; plate?: number; engine?: number; f?: number; hit?: number | number[] }> = ({ spin = 0, plate = 0, engine = 0, f = 0, hit, ...g }) => {
  const R = 0.55;
  const silver = mat("aluminium");
  const red = mat("glossy", "#b3121f", { clearcoat: 1, roughness: 0.3 });
  const kick = 1 + 0.05 * punch(f, hit);
  const eg = qz(engine, 5);
  const pl = qz(plate, 5);
  const rim = mat("brushed", "#d6dbe3");
  return (
    <group {...g}>
      <group scale={kick}>
        <Wheel position={[-1.1, R, 0]} r={R} tyre={0.07} spin={spin} rim={rim} spokes={9} />
        <Wheel position={[1.1, R, 0]} r={R} tyre={0.07} spin={spin} rim={rim} spokes={9} />
        <Strut a={[0.85, 1.45, 0]} b={[-0.6, 1.25, 0]} r={0.04} m={red} />
        <Strut a={[0.85, 1.45, 0]} b={[0.1, 0.6, 0]} r={0.04} m={red} />
        <Strut a={[-0.6, 1.25, 0]} b={[-0.2, 0.6, 0]} r={0.04} m={red} />
        <Strut a={[-0.2, 0.6, 0.1]} b={[-1.1, R, 0.1]} r={0.04} m={red} />
        <Strut a={[1.1, R, 0.08]} b={[0.8, 1.5, 0.08]} r={0.035} m={silver} />
        <mesh position={[0.25, 1.48, 0]} scale={[1.1, 0.6, 0.6]} material={silver} castShadow>
          <sphereGeometry args={[0.38, 28, 16]} />
        </mesh>
        <mesh position={[-0.45, 1.35, 0]} material={mat("rubber", "#2a1a12")}>
          <BevelGeometry args={[0.5, 0.08, 0.22]} />
        </mesh>
        <mesh position={[0, 0.7, 0]} material={mat("brushed", "#7a818c")} castShadow>
          <BevelGeometry args={[0.55, 0.32, 0.3]} />
        </mesh>
        <mesh position={[0.02, 1.0, 0]} material={mat("brushed", "#8c939e")}>
          <cylinderGeometry args={[0.15, 0.17, 0.35, 20]} />
        </mesh>
        <mesh position={[0.02, 1.2, 0]} material={eg > 0 ? glow(DESMO.close, Math.max(0.5, eg)) : mat("brushed", "#a8afb9")}>
          <BevelGeometry args={[0.36, 0.14, 0.34]} />
        </mesh>
        <Strut a={[0.05, 0.85, 0.18]} b={[-1.25, 0.95, 0.2]} r={0.05} m={mat("brushed", "#b0b6bf")} />
        {/* the round number plate on the front */}
        <mesh position={[1.0, 1.42, 0.0]} rotation-y={Math.PI / 2} material={pl > 0 ? glow("#f4f1e6", Math.max(0.5, pl)) : mat("white", "#f1ede0")}>
          <cylinderGeometry args={[0.24, 0.24, 0.03, 32]} />
        </mesh>
      </group>
    </group>
  );
};

/** A night track under floodlights: dark asphalt to the horizon, a red/white kerb along z = `kerbZ` and a dashed
 * line scrolling by `shift` (world units moved), floodlight posts glowing in the fog. */
export const NightTrack: React.FC<Group & { shift?: number; kerbZ?: number; lights?: number }> = ({ shift = 0, kerbZ = -1.4, lights = 1, ...g }) => {
  const seg = 0.6;
  const off = ((shift % (seg * 2)) + seg * 2) % (seg * 2);
  const n = 30;
  return (
    <group {...g}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -4]} material={mat("rubber", "#1a1c22", { roughness: 0.8 })} receiveShadow>
        <planeGeometry args={[60, 30]} />
      </mesh>
      {Array.from({ length: n }, (_, i) => {
        const x = -n * seg + i * seg * 2 - off;
        return (
          <group key={i}>
            <mesh position={[x, 0.02, kerbZ]} material={mat("white", i % 2 ? "#e8e8ec" : "#d4202c")}>
              <BevelGeometry args={[seg, 0.04, 0.4]} />
            </mesh>
            <mesh position={[x + seg / 2, 0.011, 1.6]} material={mat("white", "#cfd3db")}>
              <BevelGeometry args={[seg * 0.6, 0.01, 0.06]} />
            </mesh>
          </group>
        );
      })}
      {[-9, -3, 3, 9].map((x, i) => (
        <group key={i} position={[x - (off * 0.2), 0, -6]}>
          <mesh position={[0, 3, 0]} material={mat("brushed", "#2c3038")}>
            <cylinderGeometry args={[0.06, 0.08, 6, 10]} />
          </mesh>
          <mesh position={[0, 6.1, 0.1]} material={glow("#ffe9c2", qz(0.5 + 0.5 * lights))}>
            <BevelGeometry args={[0.8, 0.3, 0.1]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** A chassis dyno: a steel platform with two rollers turning at `spin` and a strap post. */
export const Dyno: React.FC<Group & { spin?: number; lit?: number }> = ({ spin = 0, lit = 0, ...g }) => (
  <group {...g}>
    <mesh position={[0, 0.1, 0]} material={mat("brushed", "#3b4048")} receiveShadow>
      <BevelGeometry args={[4.2, 0.2, 1.6]} />
    </mesh>
    {[-0.18, 0.18].map((x) => (
      <mesh key={x} position={[-1.1 + x, 0.22, 0]} rotation-x={Math.PI / 2} rotation-y={-spin} material={mat("brushed", "#9aa2ad")}>
        <cylinderGeometry args={[0.16, 0.16, 1.2, 20]} />
      </mesh>
    ))}
    <mesh position={[0, 0.205, 0.78]} material={lit > 0.05 ? glow(TECH.lime, qz(lit)) : mat("white", "#c9a227")}>
      <BevelGeometry args={[4.2, 0.02, 0.06]} />
    </mesh>
  </group>
);

/** A wooden pit board on a post, facing +z (the figure goes on it from the beat with FigLabel3D). */
export const PitBoard: React.FC<Group & { drop?: number }> = ({ drop = 1, ...g }) => (
  <group {...g}>
    <group position={[0, (1 - Math.min(1, Math.max(0, drop))) * 3, 0]}>
      <mesh position={[0, 0.9, -0.05]} material={mat("clay", "#5b3d22")}>
        <BevelGeometry args={[0.08, 1.8, 0.08]} />
      </mesh>
      <mesh position={[0, 2.1, 0]} material={mat("clay", "#2b2f2a")} castShadow>
        <BevelGeometry args={[1.7, 1.25, 0.06]} />
      </mesh>
      <mesh position={[0, 2.1, -0.04]} material={mat("clay", "#6b4a2b")}>
        <BevelGeometry args={[1.82, 1.37, 0.04]} />
      </mesh>
    </group>
  </group>
);

/** A drafting board leaning back, a sheet with the two-cam head drawn as glowing lines (`lit` lights the cams). */
export const DraftBoard: React.FC<Group & { k?: number; lit?: number }> = ({ k = 1, lit = 0, ...g }) => {
  const l = qz(lit, 5);
  const ink = glow("#cfe8ff", 0.7);
  const camM = l > 0 ? glow(DESMO.close, Math.max(0.5, l)) : ink;
  const kk = Math.min(1, Math.max(0, k));
  return (
    <group {...g}>
      <group rotation-x={-0.35} scale={0.4 + 0.6 * kk}>
        <mesh material={mat("clay", "#6b4a2b")} castShadow>
          <BevelGeometry args={[2.2, 1.6, 0.06]} />
        </mesh>
        <mesh position={[0, 0, 0.035]} material={mat("white", "#1d3550")}>
          <planeGeometry args={[2.0, 1.4]} />
        </mesh>
        {([[-0.45, 0.1, 0.28], [-0.45, 0.1, 0.4]] as [number, number, number][]).map(([x, y, r], i) => (
          <mesh key={i} position={[x, y, 0.04]} material={i === 0 ? camM : ink}>
            <ringGeometry args={[r - 0.015, r, 40]} />
          </mesh>
        ))}
        {([[0.05, 0.45, 1.0, -0.12], [0.05, -0.25, 1.0, -0.12], [0.45, -0.05, 0.02, 0.9]] as [number, number, number, number][]).map(([x, y, w, h], i) => (
          <mesh key={`b${i}`} position={[x, y, 0.04]} rotation-z={i < 2 ? -0.05 : 0} material={i < 2 ? camM : ink}>
            <planeGeometry args={[w, Math.abs(h) < 0.2 ? 0.03 : h]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
