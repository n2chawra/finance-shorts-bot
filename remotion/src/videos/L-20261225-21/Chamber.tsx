// Chamber: inside one chamber of the cut-open lock, up close (the camera sits a hand's width from the row of stacks):
// the spring, the steel top tumbler (driver) and the brass bottom tumbler (key pin) in their chamber, the plug wall and
// the gap of the shear line, a steel rule standing beside the row for the lengths, a level bar for "the same height".
// Actions besides the lock's own (acts.tsx): push, point, keypeek, row, lengths, measure, sort, settle, floor, dust,
// straddle, upperhalf, lowerhalf, gapzoom, boltghost, longpin, deepcut, shortpin, shallowcut, tops, level, rattle,
// rattleb, squeeze, red, rowsweep.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, Hit, hitFrames, q, Shot, SignBoard, STEEL, useBeat, Words, type Anchor } from "./kit";
import { bump, GhostBar, jolt, lockState, RedRing, RowSweep } from "./acts";
import { chamberX, keyPinLen, PinLock, R, RIGHT, stack, TOWER } from "./lock";

const LONG = 1; // the longest bottom tumbler sits in chamber 1 (the deepest cut), the shortest in chamber 2
const SHORT = 2;

const Chamber: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const L = lockState(b);
  const ins = L.ins!;
  // the bottom tumblers lifted out and stood side by side (lengths), then settled back (sort)
  const lift = has("lengths") ? k("lengths", 20) * (1 - k("sort", 20)) : 0;
  const pull: Record<number, V3> = {};
  for (let i = 0; i < 5; i++) pull[i] = [0, 0, 0];
  const hl: Record<number, { c: string; o: number }> = {};
  const redK = L.redK;
  if (redK > 0.02) for (let i = 0; i < 5; i++) if (!stack(i, ins, RIGHT, L.cuts ?? null).ok) hl[i] = { c: "#ff4a3d", o: redK };
  if (has("longpin")) hl[LONG] = { c: TECH.amber, o: 0.9 * k("longpin", 12) };
  if (has("shortpin")) hl[SHORT] = { c: TECH.cyan, o: 0.9 * k("shortpin", 12) };
  // a key that slides in a little and taps (keypeek) is handled by acts; the deep and shallow cut sinking in
  const shake = jolt(b, "rattle", 0.25, 26) + jolt(b, "rattleb", 0.25, 26);
  const push = bump(b, "push", 20);
  const settle = jolt(b, "settle", 0.06, 20);
  const dust = has("dust") && f >= at("dust") ? Math.min(1, (f - at("dust")) / 30) : -1;
  const gapz = Math.max(k("gapzoom", 18), 0);
  const ghost = has("boltghost") ? k("boltghost", 20) : 0;
  const ruler = k("measure", 16);
  const level = has("level") ? k("level", 20) : 0;
  const sweep = has("rowsweep") ? Math.min(1, Math.max(0, (f - at("rowsweep")) / 30)) : has("row") ? Math.min(1, Math.max(0, (f - at("row")) / 30)) : -1;
  const point = bump(b, "point", 26);
  const tops = k("tops", 14);
  const floorK = bump(b, "floor", 30);
  const upper = bump(b, "upperhalf", 30), lowerH = bump(b, "lowerhalf", 30);
  const anchors: Record<string, Anchor> = {
    chamber: { look: [chamberX(2), 1.4, 0], dir: [0.15, 0.05, 1], d: 9 },
    keypin: { look: [chamberX(2), 0.4, 0], dir: [0.15, -0.05, 1], d: 8 },
    driver: { look: [chamberX(2), 1.4, 0], dir: [0.15, 0.05, 1], d: 8 },
    gap: { look: [chamberX(2), R, 0], dir: [0.12, 0.02, 1], d: 7 },
    row: { look: [-2.9, 1.1, 0], dir: [0.1, 0.06, 1], d: 11 },
    deep: { look: [chamberX(LONG), 0.4, 0], dir: [0.2, 0, 1], d: 8 },
    lock: { look: [-2.6, 1.2, 0], dir: [0.25, 0.15, 1], d: 16 },
  };
  const s2 = stack(2, ins, RIGHT, L.cuts ?? null);
  const pos = (n: string): V3 => n === "driver" ? [chamberX(2) + 0.5, s2.breaks[0]! + 0.4, 0.3] : n === "keypin" ? [chamberX(2) + 0.5, s2.yb + 0.2, 0.3] : n === "gap" ? [chamberX(3) + 0.3, R + 0.12, 0.3] : anchors[n]?.look ?? [0, 1, 0];
  const signP: V3 = [1.6, 3.2, -1.2];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="chamber" backdrop={STEEL} bloom={1.2} fov={34}
      dust={{ c: [-2.5, 1.5, 0], r0: 4, r1: 14, size: 0.05, color: "#cfe2ff" }}>
      <Focus at={anchors.chamber!.look} range={3} />
      <directionalLight position={[-4, 9, 8]} intensity={1.1} />
      <pointLight position={[-1.5, 2.5, 3]} intensity={1.6} distance={10} color="#e8f0ff" />
      <pointLight position={[-5, 0, 2.5]} intensity={0.9} distance={8} color="#ffcf8a" />
      {/* a dark machined backing plate behind the cut lock, with fine machining lines */}
      <mesh position={[-2.7, 1.2, -1.1]}><BevelGeometry args={[14, 10, 0.2]} /><Grain k="plate" c="#2e343e" metal={0.3} rough={0.6} /></mesh>
      {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[-2.7, -2.4 + i * 0.55, -0.99]} material={mat("glossy", "#1a1e24")}><boxGeometry args={[10.6, 0.02, 0.01]} /></mesh>)}
      <Hit f={f} hit={hitFrames(b)} amp={0.006}>
        <group position={[shake, 0, 0]}>
          <group position={[0, -0.05 * push + settle, 0]}>
            <PinLock {...L} f={f} pull={pull} hl={hl} drivers={Math.max(L.drivers ?? 0, 0.8 * upper)} keypins={Math.max(L.keypins ?? 0, 0.8 * lowerH, 0.6 * floorK)} springs={Math.max(L.springs ?? 0, 0.6 * push)} />
          </group>
          {/* the bottom tumblers lifted out side by side, in front of the row */}
          {lift > 0.02 && RIGHT.map((d, i) => (
            <group key={i} position={[chamberX(i), -0.3 + 0.2 * lift, 0.9 * lift]}>
              <mesh position={[0, keyPinLen(d) / 2, 0]} material={mat("white", "#e2b85a", { metalness: 0.3, roughness: 0.4, emissive: TECH.amber, emissiveIntensity: q(0.3 * lift) })}><cylinderGeometry args={[0.15, 0.15, keyPinLen(d), 20]} /></mesh>
            </group>
          ))}
          {/* the steel rule beside the row */}
          {ruler > 0.02 && (
            <group position={[0.35, -0.4, 0.4]} rotation-z={(1 - ruler) * 1.2}>
              <mesh position={[0, 1.2, 0]} material={mat("white", "#d5d9e0")}><BevelGeometry args={[0.3, 2.6, 0.04]} /></mesh>
              {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[-0.08, 0.05 + i * 0.18, 0.03]} material={mat("glossy", "#111")}><boxGeometry args={[i % 2 ? 0.08 : 0.15, 0.015, 0.01]} /></mesh>)}
            </group>
          )}
          {/* the level bar across the tops of the bottom tumblers */}
          {level > 0.02 && <mesh position={[-0.6 - 2.4 * level, R, 0.3]} material={glow(TECH.lime, 0.9)}><boxGeometry args={[4.8 * level + 0.05, 0.05, 0.05]} /></mesh>}
          {tops > 0.02 && RIGHT.map((_, i) => { const s = stack(i, ins, RIGHT, L.cuts ?? null); return <mesh key={i} position={[chamberX(i), s.yb + s.kp, 0.18]} rotation-x={Math.PI / 2} material={glow(TECH.white, q(0.9 * tops))}><torusGeometry args={[0.16, 0.025, 6, 24]} /></mesh>; })}
          {point > 0.02 && <mesh position={[chamberX(2), s2.yb - 0.05, 0.35]} material={glow(TECH.amber, q(point))}><coneGeometry args={[0.08, 0.2, 12]} /></mesh>}
          {upper > 0.02 && <mesh position={[chamberX(2), (R + s2.breaks[0]! + 0.56) / 2, 0.22]} material={glow(TECH.cyan, q(0.5 * upper))}><boxGeometry args={[0.36, Math.max(0.05, s2.breaks[0]! + 0.56 - R), 0.02]} /></mesh>}
          {lowerH > 0.02 && <mesh position={[chamberX(2), (R + s2.breaks[0]!) / 2, 0.22]} material={glow("#ff8a3d", q(0.5 * lowerH))}><boxGeometry args={[0.36, Math.max(0.05, R - s2.breaks[0]!), 0.02]} /></mesh>}
          {gapz > 0.02 && <mesh position={[-2.75, R, 0.05]} scale={[1, 1 + 2 * gapz, 1]} material={glow(TECH.cyan, q(0.25 * gapz))}><boxGeometry args={[5.7, 0.04, 0.02]} /></mesh>}
          <GhostBar k={ghost} x={chamberX(2) + 0.55} />
          {sweep >= 0 && <RowSweep k={sweep} y={TOWER - 0.4} />}
          {redK > 0.02 && <RedRing k={redK} at={[chamberX(2), R, 0.3]} r={0.32} />}
          {dust >= 0 && dust < 1 && Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[chamberX(i % 5) + 0.1 * Math.sin(i), -0.3 + 0.9 * dust, 0.25]} material={glow("#e9dcc4", q(0.5 * (1 - dust)))}><sphereGeometry args={[0.05 + 0.05 * dust, 8, 6]} /></mesh>)}
        </group>
      </Hit>
      <SignBoard b={b} at={signP} w={3.2} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} />
    </Shot>
  );
};
export default Chamber;
