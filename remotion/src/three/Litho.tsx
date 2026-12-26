// Litho (2026-12-20, for v-20261220-22): an EUV lithography scanner cut open side-on, the way ASML's scanners
// work (the light lights one slit of the mask; the mask (reticle) stage and the wafer stage scan through it in
// opposite directions in step while a column of mirrors shrinks the pattern onto the wafer; the stages reverse
// between fields): `ReticleStage` (rails along x, a carriage with the mask; its pattern glows, a slit of violet light
// across it), `MirrorColumn` (curved mirrors zig-zagging down, a beam bouncing between them), `WaferStage` (a granite
// base, a table carrying a wafer whose chips print stripe by stripe), `ScannerHousing` (white panels round the cut),
// `ChipGrid` (a wafer seen from above as a grid of chips, each printed by a 0..1 share and lit, `glowK` how bright), and `GDial` (a dial
// gauge whose needle swings up on `k`). Illustrations, not to scale. No figures drawn here.
import React from "react";
import { TECH, type V3 } from "./core";
import { glow, mat } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { punch } from "./Turbofan";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;

/** EUV light's colour on screen (EUV is invisible; drawn violet), and the scanner's layout heights. */
export const LITHO = { euv: "#b48cff", maskY: 4.2, waferY: 0.75, track: 2.6, maskW: 1.3, maskD: 1.0 } as const;
/** Where the mask track's end stops sit (x = ±): just past the carriage's edge at full travel, so it stops dead
 * against them without passing through. */
export const LITHO_STOP = LITHO.track + (LITHO.maskW + 0.5) / 2 + 0.1;

/** A strip of chip pattern (cyan lines) on a dark plate, w × d, lying in x-z facing -y (the mask's underside) or +y. */
const Pattern: React.FC<Group & { w: number; d: number; lit?: number; only?: [number, number]; faceUp?: boolean }> = ({ w, d, lit = 0.6, only, faceUp = false, ...g }) => {
  const rows = 9, cols = 7;
  const bars: React.ReactNode[] = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = -w / 2 + (i + 0.5) * (w / cols);
    if (only && (x < only[0] || x > only[1])) continue;
    const long = (i * 3 + j * 5) % 4 !== 0;
    bars.push(
      <mesh key={`${i}-${j}`} position={[x, 0, -d / 2 + (j + 0.5) * (d / rows)]} material={glow(TECH.cyan, q(0.15 + 0.75 * lit))}>
        <boxGeometry args={[(w / cols) * (long ? 0.8 : 0.35), 0.004, (d / rows) * 0.32]} />
      </mesh>,
    );
  }
  return <group {...g} scale={[1, faceUp ? 1 : -1, 1]}>{bars}</group>;
};

/** The mask (reticle) stage at `LITHO.maskY`: two rails along x (±`LITHO.track`), a carriage at `x` holding the mask;
 * `lit` glows its pattern, `slit` 0..1 draws the slit of violet light across it at x = 0 (only that strip glows),
 * `shake` jolts the rails, `blur` stretches a ghost behind a fast carriage. */
export const ReticleStage: React.FC<Group & { x?: number; lit?: number; slit?: number; shake?: number; blur?: number; f?: number; hit?: number | number[] }> = ({
  x = 0, lit = 0.6, slit = 0, shake = 0, blur = 0, f = 0, hit, ...g
}) => {
  const { maskY, track, maskW, maskD } = LITHO;
  const s = 1 + 0.04 * punch(f, hit);
  const sl = q(slit, 10);
  return (
    <group {...g}>
      <group position={[0, maskY + shake, 0]}>
        {[-0.7, 0.7].map((z) => (
          <mesh key={z} position={[0, 0.22, z]} material={mat("brushed", "#80868f")}><BevelGeometry args={[track * 2 + 2.2, 0.12, 0.16]} radius={0.03} /></mesh>
        ))}
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * LITHO_STOP, 0.22, 0]} material={mat("blackPlastic", "#2a2e38")}><BevelGeometry args={[0.18, 0.34, 1.7]} radius={0.03} /></mesh>)}
        <group position={[x, 0, 0]} scale={[s, s, s]}>
          {/* the carriage: an open frame (so the mask shows from above), brushed with an amber edge */}
          {([[0, (maskD + 0.5) / 2 - 0.12, maskW + 0.5, 0.24], [0, -(maskD + 0.5) / 2 + 0.12, maskW + 0.5, 0.24], [(maskW + 0.5) / 2 - 0.12, 0, 0.24, maskD + 0.5], [-(maskW + 0.5) / 2 + 0.12, 0, 0.24, maskD + 0.5]] as [number, number, number, number][]).map(([cx, cz, w, d], i) => (
            <mesh key={i} position={[cx, 0.3, cz]} material={mat("brushed", "#c9ced8")}><BevelGeometry args={[w, 0.22, d]} radius={0.03} /></mesh>
          ))}
          <mesh position={[0, 0.42, (maskD + 0.5) / 2 - 0.02]} material={glow(TECH.amber, 0.7)}><boxGeometry args={[maskW + 0.5, 0.03, 0.03]} /></mesh>
          <mesh position={[0, 0.25, 0]} material={mat("glass", "#cfe6ff")}><BevelGeometry args={[maskW, 0.06, maskD]} radius={0.01} /></mesh>
          <mesh position={[0, 0.215, 0]} material={mat("glossy", "#0a0e1a")}><boxGeometry args={[maskW * 0.96, 0.01, maskD * 0.94]} /></mesh>
          <Pattern position={[0, 0.285, 0]} w={maskW * 0.92} d={maskD * 0.9} lit={lit * (sl > 0.5 ? 0.35 : 1)} faceUp />
          {sl > 0.5 && <Pattern position={[0, 0.29, 0]} w={maskW * 0.92} d={maskD * 0.9} lit={1} only={[-x - 0.1, -x + 0.1]} faceUp />}
        </group>
        {blur > 0.05 && (
          <mesh position={[x - Math.sign(blur) * 0.6, 0.3, 0]} material={glow("#dfe6f5", q(0.25 * Math.abs(blur)))}><boxGeometry args={[1.2 * Math.abs(blur), 0.2, maskD + 0.4]} /></mesh>
        )}
        {sl > 0.02 && (
          <mesh position={[0, 0.3, 0]} rotation-x={Math.PI / 2} material={glow(LITHO.euv, q(0.6 * sl))}><planeGeometry args={[0.14 + 1.4 * (1 - sl), maskD + 0.3]} /></mesh>
        )}
      </group>
    </group>
  );
};

/** The mirror column between the mask and the wafer: `n` curved mirrors zig-zagging down; `lit(i)` 0..1 glows mirror i;
 * `beam` 0..1 draws the violet light bouncing down from the mask's slit to the wafer. */
export const MIRRORS: V3[] = [[0.9, 3.4, 0], [-0.9, 2.8, 0], [0.8, 2.15, 0], [-0.7, 1.55, 0]];
/** `beamR` scales the beam's thickness (default 1; added for v-20261226-21: thinned to a line while a wave is drawn
 * along it). */
export const MirrorColumn: React.FC<Group & { lit?: (i: number) => number; beam?: number; narrow?: number; beamR?: number }> = ({ lit = () => 0.3, beam = 0, narrow = 1, beamR = 1, ...g }) => {
  const pts: V3[] = [[0, LITHO.maskY + 0.05, 0], ...MIRRORS, [0, LITHO.waferY + 0.25, 0]];
  const segs = pts.length - 1;
  const b = c01(beam) * segs;
  return (
    <group {...g}>
      {MIRRORS.map((m, i) => (
        <group key={i} position={m} rotation-z={(i % 2 === 0 ? 1 : -1) * 0.5}>
          <mesh rotation-x={Math.PI / 2} material={mat("aluminium", "#d9dde5")}><cylinderGeometry args={[0.42, 0.46, 0.1, 40]} /></mesh>
          <mesh position={[0, 0.06, 0]} rotation-x={-Math.PI / 2} material={glow(LITHO.euv, q(0.1 + 0.8 * lit(i)))}><circleGeometry args={[0.4, 40]} /></mesh>
        </group>
      ))}
      {Array.from({ length: segs }, (_, i) => {
        const k = c01(b - i);
        if (k <= 0.01) return null;
        const a = pts[i]!, z = pts[i + 1]!;
        const d: V3 = [z[0] - a[0], z[1] - a[1], z[2] - a[2]];
        const L = Math.hypot(d[0], d[1]);
        const r = 0.09 * beamR * (1 - (0.6 * narrow * i) / segs);
        return (
          <mesh key={i} position={[a[0] + d[0] * k / 2, a[1] + d[1] * k / 2, 0]} rotation-z={Math.atan2(d[1], d[0]) - Math.PI / 2} material={glow(LITHO.euv, 0.55)}>
            <cylinderGeometry args={[r, r, L * k, 12]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** The wafer stage at `LITHO.waferY`: a dark granite base and a table at `x` carrying a wafer (a disc with a grid of
 * chips); `printed` 0..1 grows a stripe of printed pattern across the centre chip, `chips` 0..1 lights that share of
 * chips as done, `shake`, `stop` 0..1 flashes a red ring round the table. */
export const WaferStage: React.FC<Group & { x?: number; printed?: number; chips?: number; shake?: number; stop?: number; f?: number; hit?: number | number[] }> = ({
  x = 0, printed = 0, chips = 0, shake = 0, stop = 0, f = 0, hit, ...g
}) => {
  const s = 1 + 0.04 * punch(f, hit);
  return (
    <group {...g}>
      <mesh position={[0, LITHO.waferY - 0.45, 0]} material={mat("ceramic", "#3b3f47")}><BevelGeometry args={[5.4, 0.5, 2.0]} radius={0.05} /></mesh>
      <group position={[x + shake, LITHO.waferY, 0]} scale={[s, s, s]}>
        <mesh position={[0, -0.08, 0]} material={mat("brushed", "#9aa1ad")}><BevelGeometry args={[1.9, 0.16, 1.9]} radius={0.04} /></mesh>
        <mesh position={[0, 0.02, 0]} material={mat("silicon")}><cylinderGeometry args={[0.85, 0.85, 0.03, 48]} /></mesh>
        <ChipGrid position={[0, 0.04, 0]} r={0.82} printed={printed} chips={chips} />
        {stop > 0.02 && <mesh position={[0, 0.05, 0]} rotation-x={-Math.PI / 2} material={glow("#ff4040", q(stop))}><ringGeometry args={[1.0, 1.07, 48]} /></mesh>}
      </group>
    </group>
  );
};

/** A wafer's chips seen from above (lying on y = 0): a square grid inside radius `r`, `chips` 0..1 of them printed
 * (lit cyan, in a back-and-forth order), and the next one printing by `printed` 0..1 as a growing stripe. */
export const ChipGrid: React.FC<Group & { r?: number; n?: number; chips?: number; printed?: number; at?: number; glowK?: number }> = ({ r = 0.82, n = 6, chips = 0, printed = 0, at, glowK = 0.55, ...g }) => {
  const cell = (r * 2) / n;
  const list: [number, number][] = [];
  for (let j = 0; j < n; j++) {
    const row: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * cell, z = (j - (n - 1) / 2) * cell;
      if (Math.hypot(Math.abs(x) + cell / 2, Math.abs(z) + cell / 2) < r * 1.02) row.push([x, z]);
    }
    list.push(...(j % 2 === 0 ? row : row.reverse()));
  }
  const done = Math.floor(c01(chips) * list.length);
  const cur = at ?? done;
  return (
    <group {...g}>
      {list.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.005, z]} material={i < done ? glow(TECH.cyan, glowK) : mat("silicon", "#30365e")}>
          <boxGeometry args={[cell * 0.88, 0.01, cell * 0.88]} />
        </mesh>
      ))}
      {printed > 0.01 && list[cur] && (
        <mesh position={[list[cur]![0] - cell * 0.44 + cell * 0.44 * c01(printed), 0.015, list[cur]![1]]} material={glow(TECH.cyan, 0.9)}>
          <boxGeometry args={[cell * 0.88 * c01(printed), 0.012, cell * 0.88]} />
        </mesh>
      )}
    </group>
  );
};

/** Dark grey housing panels round a cut-open scanner (back wall and a frame), `see` 0..1 thins them; `open` leaves
 * out the +x side wall and the roof bar (for a camera looking down the stages' track from that end, above). */
export const ScannerHousing: React.FC<Group & { see?: number; open?: boolean }> = ({ see = 0, open = false, ...g }) => {
  const m = mat("ceramic", "#262b36");
  const sv = q(see, 10);
  return (
    <group {...g}>
      <mesh position={[0, 2.6, -1.4]} material={m}><BevelGeometry args={[8.2, 5.6, 0.2]} radius={0.06} /></mesh>
      {(open ? [-4.0] : [-4.0, 4.0]).map((x) => <mesh key={x} position={[x, 2.6, -0.4]} material={m}><BevelGeometry args={[0.3, 5.6, 2.1]} radius={0.06} /></mesh>)}
      {!open && <mesh position={[0, 5.5, -0.4]} material={m}><BevelGeometry args={[8.2, 0.3, 2.1]} radius={0.06} /></mesh>}
      {sv < 0.9 && [0.9, 2.2, 3.5].map((y) => <mesh key={y} position={[0, y, -1.28]} material={glow("#9fb8ff", q(0.12 * (1 - sv), 20))}><boxGeometry args={[7.6, 0.03, 0.02]} /></mesh>)}
    </group>
  );
};

/** A dial gauge facing +z (radius `r`): a dark face, a scale arc, a needle that swings from the bottom left up by `k`
 * 0..1 of its sweep, `color` for the arc's lit part. */
export const GDial: React.FC<Group & { r?: number; k?: number; color?: string; f?: number; hit?: number | number[] }> = ({ r = 0.45, k = 0, color = TECH.amber, f = 0, hit, ...g }) => {
  const s = 1 + 0.06 * punch(f, hit);
  const a0 = Math.PI * 1.25, sweep = Math.PI * 1.5;
  const a = a0 - sweep * c01(k);
  return (
    <group {...g} scale={[s, s, s]}>
      <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#8d93a0")}><cylinderGeometry args={[r * 1.12, r * 1.12, 0.06, 40]} /></mesh>
      <mesh position={[0, 0, 0.032]} material={mat("glossy", "#0b0e16")}><circleGeometry args={[r, 40]} /></mesh>
      <mesh position={[0, 0, 0.034]} material={glow("#ffffff", 0.25)}><ringGeometry args={[r * 0.78, r * 0.86, 40, 1, a0 - sweep, sweep]} /></mesh>
      {k > 0.01 && <mesh position={[0, 0, 0.036]} material={glow(color, 0.9)}><ringGeometry args={[r * 0.78, r * 0.86, 40, 1, a, a0 - a]} /></mesh>}
      <group position={[0, 0, 0.04]} rotation-z={a - Math.PI / 2}>
        <mesh position={[0, r * 0.38, 0]} material={glow("#ff5d5d", 0.95)}><boxGeometry args={[r * 0.06, r * 0.76, 0.01]} /></mesh>
      </group>
      <mesh position={[0, 0, 0.045]} material={mat("brushed")}><circleGeometry args={[r * 0.08, 16]} /></mesh>
    </group>
  );
};
