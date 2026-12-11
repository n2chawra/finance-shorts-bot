// Flight: the stack in flight, the camera flying with it. Up high (climb beats): the booster and Starship climbing over
// the Gulf on the booster's flames, the Earth's curve below; then most engines off, the ship lighting its own and
// pulling away, the booster flipping and relighting to head back. On the way home (fall beats): the booster falling
// engines-first over the sea at dusk, grid fins out, the coast and the tower below. Actions: climb, shiplit,
// boosterlit, timer, heavy, air, fulltanks, wobble, inner, gimbal, flametilt, sidearrow, turn, mostoff, vent, sep,
// shipaway, flip, boost, head, fall, fins, finlab, fintilt, tower, coast, spin, empty, lightarrow, ghost, ghostfire,
// bounce. Labels from params.labels.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { CloudDeck, EarthBelow, HighSky, SeaBelow } from "../../three/daylight/rocket";
import { Beam, DUSK, Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { B, Booster, CH4, Flame, GhostBell, LOX, Ship, Tower } from "./rocket";

const Flight: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has, swell } = b;
  const high = has("climb") || has("sep");
  // ---- the booster's attitude and engines
  const flip = k("flip", 40);
  const wob = has("wobble") ? Math.sin(Math.min(1, (f - at("wobble", 0)) / 30) * Math.PI / 2) * 0.12 * (1 - k("turn", 30)) * (f >= at("wobble") ? 1 : 0) : 0;
  const roll = has("spin") ? (f - at("spin", 0)) * 0.01 * (f >= at("spin") ? 1 : 0) : 0;
  const finTilt = 0.35 * k("fintilt", 16);
  const lean = 0.08 * k("fintilt", 20);
  let rings: [number, number, number] = high ? [1, 1, 1] : [0, 0, 0];
  if (has("mostoff")) rings = [1, 1 - k("mostoff", 10), 1 - k("mostoff", 10)];
  if (has("boost")) rings = [Math.max(rings[0], k("boost", 10)), Math.max(rings[1] * (1 - k("flip", 10)), k("boost", 10)), rings[2]];
  if (has("flip") && !has("boost")) rings = [rings[0] * (1 - k("flip", 10)), 0, 0];
  const gimbal = Math.max(k("gimbal", 14), k("flametilt", 14)) * 0.16 * (1 - k("turn", 30));
  const sep = k("sep", 30), away = k("shipaway", 50);
  const headX = 3 * k("head", 60);
  // ---- the world streaming past
  const climbing = high && !has("flip");
  const stream = climbing ? f * 0.25 : -f * 0.2;
  const bounce = has("bounce") ? Math.sin(Math.min(1, (f - at("bounce", 0)) / 18) * Math.PI) * 2.6 * (f >= at("bounce") ? 1 : 0) : 0;
  const ghostF = k("ghostfire", 8);
  const anchors: Record<string, Anchor> = {
    stack: { look: [headX, B.h * 0.8, 0], dir: [0.9, 0.05, 1], d: 12 },
    booster: { look: [headX, B.h * 0.5, 0], dir: [0.9, 0.12, 1], d: 8.5 },
    ship: { look: [0, B.h + 3 + sep * 3, 0], dir: [0.9, 0.05, 1], d: 7 },
    base: { look: [0, -0.2, 0], dir: [0.8, -0.35, 1], d: 3.3 },
    fins: { look: [0, B.h - 0.45, 0], dir: [0.9, 0.15, 1], d: 2.6 },
    giant: { look: [0, 0.5, 0], dir: [0.9, -0.1, 1], d: 5.5 },
    sea: { look: [0, -8, 0], dir: [0.7, 0.6, 1], d: 14 },
    tower: { look: [2.5, -14, -6], dir: [0.6, 0.7, 1], d: 12 },
  };
  const pos = (on: string): V3 => on === "fins" ? [0.9, B.h - 0.2, 0.6] : on === "ship" ? [1.0, B.h + 3, 0.5] : on === "base" ? [0.8, -0.3, 0.6] : [1.2, B.h * 0.5, 0.6];
  const tanksK = Math.max(k("fulltanks", 16), k("empty", 16));
  const emptyK = k("empty", 16);
  return (
    <Shot p={p} b={b} anchors={anchors} seed={high ? "sky" : "home"} backdrop={high ? { top: "#02040a", bottom: "#1c3f86", glow: "rgba(120,170,255,0.18)" } : DUSK}
      floor={false} bloom={1.25} light={1.0} fov={40} fog={high ? undefined : { color: "#4a3448", near: 40, far: 160 }}>
      {high ? <HighSky dark={0.8} /> : null}
      {high ? <EarthBelow y={-260} r={230} spin={f * 0.0004} /> : <SeaBelow y={-40 + (has("coast") ? 18 * k("coast", 60) : 0)} scroll={f * 0.002} />}
      {high && <group position={[0, -60 - stream, 0]}><CloudDeck y={0} f={0} n={40} spread={120} /></group>}
      <hemisphereLight args={[high ? "#cfe0ff" : "#ffb489", "#1b1d33", 0.9]} />
      <directionalLight position={[-20, 10, 15]} intensity={1.8} color={high ? "#fff4e8" : "#ffb070"} />
      {/* streaks of air rushing past */}
      {(has("air") || has("fall") || climbing) && Array.from({ length: 24 }, (_, i) => {
        const u = (((climbing ? -1 : 1) * f * 0.03 + rnd("as", i)) % 1 + 1) % 1;
        const x = (rnd("ax", i) - 0.5) * 6, z = (rnd("az", i) - 0.5) * 6;
        const y = climbing ? 14 - u * 20 : -6 + u * 20;
        return <Beam key={i} a={[x, y, z]} b={[x, y + (climbing ? 1.6 : -1.6), z]} r={0.012} color="#dfe9ff" o={q(0.25 + 0.4 * k("air", 12))} />;
      })}
      {/* the tower far below on the shore */}
      {!high && k("tower", 20) > 0.02 && <group position={[2.5, -40 + 18 * k("coast", 60), -6]} scale={1}>
        <Tower open={1} lit={swell("tower", 40)} />
        <mesh position={[-1.5, 7.5, 0]} material={glow(TECH.amber, q(0.6 * k("tower", 20)))}><sphereGeometry args={[0.4, 10, 8]} /></mesh>
      </group>}
      <group position={[headX, bounce, 0]} rotation-z={wob + lean + flip * Math.PI} rotation-y={roll}>
        <Hit f={f} hit={hitFrames(b)} amp={0.01}>
          <Booster f={f} rings={rings} flame={(high ? 3.2 : 1.8) * (1 + 0.3 * swell("flare", 24))} frost={0.1} gimbal={gimbal} fins={has("fins") ? k("fins", 16) : high ? 0.3 : 1} finTilt={finTilt}
            vent={Math.max(k("vent", 10), sep * (1 - away))} innerMark={k("inner", 14)} cut={0} />
          {/* the tanks glowing through the skin: full on the climb, nearly empty on the way home */}
          {tanksK > 0.02 && <group>
            <mesh position={[0, B.lox[0] + ((B.lox[1] - B.lox[0]) * (1 - 0.9 * emptyK)) / 2, 0]} material={glow(LOX, q(0.3 * tanksK))}><cylinderGeometry args={[B.r * 1.02, B.r * 1.02, (B.lox[1] - B.lox[0]) * (1 - 0.9 * emptyK), 32, 1, true]} /></mesh>
            <mesh position={[0, B.ch4[0] + ((B.ch4[1] - B.ch4[0]) * (1 - 0.9 * emptyK)) / 2, 0]} material={glow(CH4, q(0.3 * tanksK))}><cylinderGeometry args={[B.r * 1.02, B.r * 1.02, (B.ch4[1] - B.ch4[0]) * (1 - 0.9 * emptyK), 32, 1, true]} /></mesh>
          </group>}
          {k("boosterlit", 12) > 0.02 && <mesh position={[0, B.h / 2, 0]} material={glow(TECH.cyan, q(0.22 * k("boosterlit", 12)))}><cylinderGeometry args={[B.r * 1.05, B.r * 1.05, B.h, 32, 1, true]} /></mesh>}
          <GhostBell k={q(k("ghost", 14))} y={-0.05} />
          {ghostF > 0.02 && <group position={[0, -0.7, 0]}><Flame f={f} k={q(ghostF)} r={0.42} len={4} seed={5} /></group>}
        </Hit>
      </group>
      {/* the ship: on top, then lighting its own engines and pulling away */}
      {high && <group position={[0, B.h + 0.3 + sep * 1.5 + away * 18, 0]} rotation-z={wob}>
        <Ship />
        {[0, 1, 2].map((i) => <group key={i} position={[Math.cos(i * 2.1) * 0.12, 0, Math.sin(i * 2.1) * 0.12]}>
          <mesh position={[0, -0.05, 0]} material={glow(TECH.amber, q(0.4 + 0.6 * Math.max(k("shiplit", 12), sep)))}><cylinderGeometry args={[0.03, 0.06, 0.12, 12]} /></mesh>
          <group position={[0, -0.12, 0]}><Flame f={f} k={q(sep)} r={0.06} len={2.2} seed={20 + i} /></group>
        </group>)}
      </group>}
      {/* the booster's part of the climb: a short arc drawn up its path */}
      {k("timer", 30) > 0.02 && Array.from({ length: 20 }, (_, i) => i / 20 < k("timer", 30) ? <mesh key={i} position={[-2.4 - i * 0.05, -4 + i * 0.9, 0.5]} material={glow(TECH.amber, 0.85)}><sphereGeometry args={[0.07, 8, 6]} /></mesh> : null)}
      {/* arrows: the weight under the stack, the side push at the base, the light weight on the way home */}
      {k("heavy", 16) > 0.02 && <group position={[1.6, -0.5, 0.6]}>
        <Beam a={[0, 0, 0]} b={[0, -2.6 * k("heavy", 16), 0]} r={0.08} color="#ff5a4a" o={k("heavy", 16)} />
        <mesh position={[0, -2.6 * k("heavy", 16) - 0.2, 0]} rotation-x={Math.PI} material={glow("#ff5a4a", q(k("heavy", 16)))}><coneGeometry args={[0.24, 0.45, 14]} /></mesh>
      </group>}
      {k("lightarrow", 16) > 0.02 && <group position={[1.4, B.h * 0.4 + bounce, 0.6]}>
        <Beam a={[0, 0, 0]} b={[0, -0.9 * k("lightarrow", 16), 0]} r={0.03} color={TECH.white} o={k("lightarrow", 16)} />
        <mesh position={[0, -0.9 * k("lightarrow", 16) - 0.1, 0]} rotation-x={Math.PI} material={glow(TECH.white, q(k("lightarrow", 16)))}><coneGeometry args={[0.1, 0.2, 12]} /></mesh>
      </group>}
      {k("sidearrow", 14) > 0.02 && <group position={[0, -0.6, 0.6]}>
        <Beam a={[0, 0, 0]} b={[-1.4 * k("sidearrow", 14), 0, 0]} r={0.05} color={TECH.cyan} o={k("sidearrow", 14) * (1 - k("turn", 20) * 0.6)} />
        <mesh position={[-1.4 * k("sidearrow", 14) - 0.12, 0, 0]} rotation-z={Math.PI / 2} material={glow(TECH.cyan, q(k("sidearrow", 14)))}><coneGeometry args={[0.13, 0.26, 12]} /></mesh>
      </group>}
      <SignBoard b={b} at={[-2.6, B.h * 0.7, 1.2]} />
      <Words b={b} pos={pos} px={44} figH={0.5} signAt={() => [-2.6, B.h * 0.7, 1.25]} signH={0.55} />
    </Shot>
  );
};
export default Flight;
