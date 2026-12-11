// Rings: beneath Super Heavy's aft skirt, the 33 Raptor bells seen from below in their three rings (a few in the centre,
// a ring of ten round them, the big outer ring of twenty), as SpaceX lays them out. Actions: all, allfire, c, m, o
// (the rings light), one/lone/pip/fill (one bell alone, recap pips, the others popping in ring by ring), tiltup, count,
// rings (circles drawn round the rings), weight/sag/red/up/balance (a weight arrow against push arrows), fixed, bolts,
// inner, gimbal, redflash, out, dip, carry, plumbing, valves, pipesglow, outmany, landInner, landCentre, dimouter,
// centremark, throttle, hover, steadymark, flare, ghost. Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, TECH, type V3 } from "../../three/index";
import { Beam, FigPanels, Hit, hitFrames, q, Shot, SignBoard, STEEL, useBeat, Words, type Anchor } from "./kit";
import { B, Booster, ENGINES, GhostBell, HOT, NOZ, RED } from "./rocket";

const Y = 3.2; // the skirt's base
const DEAD = 20;
const MANY = [16, 22, 27, 31, 25];

const Rings: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has, swell, steps } = b;
  const lit = (n: string) => (has(n) ? k(n, 12) : 0);
  const fire = Math.max(lit("allfire"), lit("all") * 0);
  let rings: [number, number, number] = [Math.max(lit("c"), fire), Math.max(lit("m"), fire), Math.max(lit("o"), fire)];
  if (has("landInner")) rings = [1, 1 - lit("landCentre"), 0];
  else if (has("landCentre")) rings = [1, 1 - lit("landCentre"), 1 - lit("landCentre")];
  if (has("dimouter")) rings[2] = rings[2] * (1 - lit("dimouter"));
  const flame = 0.13 * (1 - 0.6 * k("throttle", 24)) * (1 + 0.4 * swell("flare", 24) + 0.4 * k("carry", 16) - 0.35 * swell("dip", 20));
  // engines shown: all, or one alone then popping in ring by ring
  const fillK = has("fill") ? k("fill", 45) : has("one") ? 0 : 1;
  const shown = (i: number) => {
    const e = ENGINES[i]!;
    if (fillK >= 1) return 1;
    if (i === 0) return 1;
    const order = e.ring + (e.ring === 0 ? i / 3 : e.ring === 1 ? (i - 3) / 10 : (i - 13) / 20);
    return Math.max(0, Math.min(1, fillK * 3.2 - order));
  };
  // a dead engine (and many on the first flight)
  // the failing engine: the latest of its "out" and "relight" moments wins
  const lastOf = (name: string) => (b.prm.moments ?? []).filter((m) => m.do === name).map((m) => b.fr(m.at)).filter((t) => t <= f).reduce((a, t) => Math.max(a, t), -1);
  const lo = lastOf("out"), lr = lastOf("relight");
  const dead = lo >= 0 && lo > lr ? DEAD : -1;
  const manyOut = has("outmany") ? MANY.filter((_, j) => f >= at("outmany") + j * 9) : [];
  const gimbal = has("gimbal") ? Math.sin((f - at("gimbal", 0)) * 0.09) * 0.14 * k("gimbal", 10) : 0;
  const tilt = k("tiltup", 30);
  const anchors: Record<string, Anchor> = {
    ring: { look: [0, Y - 0.15, 0], dir: [0.3, -1, 0.42], d: 1.9 },
    side: { look: [0, Y + 0.25, 0], dir: [1, -0.35 - 0.4 * tilt, 0.6], d: 2.8 },
    one: { look: [ENGINES[0]!.x, Y - 0.2, ENGINES[0]!.z], dir: [0.6, -0.8, 0.7], d: 1.3 },
    centre: { look: [0, Y - 0.2, 0], dir: [0.6, -0.8, 0.7], d: 1.4 },
    outer: { look: [ENGINES[DEAD]!.x, Y - 0.2, ENGINES[DEAD]!.z], dir: [0.7, -0.7, 0.8], d: 1.4 },
    dead: { look: [ENGINES[DEAD]!.x, Y - 0.25, ENGINES[DEAD]!.z], dir: [0.7, -0.7, 0.8], d: 1.3 },
  };
  const pos = (on: string): V3 => on === "dead" || on === "outer" ? [ENGINES[DEAD]!.x + 0.42, Y - 0.1, ENGINES[DEAD]!.z + 0.3]
    : on === "centre" || on === "one" ? [0.55, Y - 0.1, 0.4] : [0.8, Y - 0.05, 0.55];
  const nPip = steps("pip", 10);
  const weight = k("weight", 16), up = k("up", 16), bal = k("balance", 16);
  const plumb = Math.max(k("plumbing", 16), k("pipesglow", 16));
  return (
    <Shot p={p} b={b} extra={<FigPanels b={b} />} anchors={anchors} seed="rings" backdrop={STEEL} floor={false} bloom={1.3} light={1.0} fov={40}
      dust={{ c: [0, Y, 0], r0: 3, r1: 10, size: 0.035, color: "#ffd9b0" }} fog={{ color: "#05070a", near: 6, far: 22 }}>
      <hemisphereLight args={["#ffd9b8", "#10141c", 0.7]} />
      <pointLight position={[0, Y - 1.5, 0.8]} intensity={3 + 6 * Math.max(...rings)} distance={6} color="#ffb070" />
      <group position={[0, Y - 0.08 * k("sag", 20) * (1 - bal), 0]}>
        <Hit f={f} hit={hitFrames(b)} amp={0.01}>
          <group scale={1}>
            {/* the booster with only the engines we show */}
            <Booster f={f} rings={rings} flame={flame} cut={0} frost={0.1} gimbal={gimbal} dead={dead} carry={k("carry", 16)}
              outerMark={Math.max(k("fixed", 14), swell("bolts", 20))} innerMark={Math.max(k("inner", 14), k("centremark", 14) * 0.6)} show={fillK < 1 ? shown : undefined} />
          </group>
          {/* the underside plate's feed lines and valves */}
          {plumb > 0.02 && ENGINES.map((e, i) => <Beam key={i} a={[0, -0.0, 0]} b={[e.x, -0.0, e.z]} r={0.006} color={HOT} o={q(plumb * 0.8)} />)}
          {k("valves", 10) > 0.02 && ENGINES.filter((_, i) => i % 3 === 0).map((e, i) => (
            <mesh key={i} position={[e.x * 0.6, -0.01, e.z * 0.6]} material={glow(TECH.amber, q(0.5 + 0.5 * Math.sin(f * 0.4 + i)))}><sphereGeometry args={[0.018, 8, 6]} /></mesh>))}
          {/* several engines out on the first flight */}
          {manyOut.map((i) => <mesh key={`x${i}`} position={[ENGINES[i]!.x, -NOZ.len - 0.02, ENGINES[i]!.z]} rotation-x={Math.PI / 2} material={glow(RED, 0.9)}><torusGeometry args={[NOZ.r * 1.2, 0.012, 6, 24]} /></mesh>)}
          {manyOut.map((i) => <mesh key={`d${i}`} position={[ENGINES[i]!.x, -NOZ.len - 0.03, ENGINES[i]!.z]} rotation-x={Math.PI / 2} material={mat("clay", "#0c0d10", { side: 2 })}><circleGeometry args={[NOZ.r, 16]} /></mesh>)}
          {/* a spark in the failing engine's bell */}
          {swell("spark", 12) > 0.02 && <mesh position={[ENGINES[DEAD]!.x, -NOZ.len * 0.4, ENGINES[DEAD]!.z]} material={glow("#ffffff", q(swell("spark", 12)))}><sphereGeometry args={[0.025 + 0.03 * swell("spark", 12), 10, 8]} /></mesh>}
          {/* a red flash on the failing engine */}
          {swell("redflash", 18) > 0.02 && <mesh position={[ENGINES[DEAD]!.x, -NOZ.len - 0.03, ENGINES[DEAD]!.z]} rotation-x={Math.PI / 2} material={glow(RED, q(swell("redflash", 18)))}><circleGeometry args={[NOZ.r * 1.3, 20]} /></mesh>}
          {/* ring outlines */}
          {[0.085, 0.235, 0.383].map((r, i) => { const kk = k("rings", 12 + i * 6); return kk > 0.02 ? <mesh key={i} position={[0, -NOZ.len - 0.04, 0]} rotation-x={Math.PI / 2} material={glow(i === 2 ? TECH.amber : TECH.cyan, q(kk))}><torusGeometry args={[r + NOZ.r * 1.05, 0.008, 6, 64]} /></mesh> : null; })}
          {/* recap pips beside the lone engine */}
          {Array.from({ length: 5 }, (_, i) => nPip > i + 0.02 ? <mesh key={`p${i}`} position={[0.16 + i * 0.07, -0.18, 0.16]} material={glow(TECH.cyan, q(Math.min(1, nPip - i)))}><sphereGeometry args={[0.022, 10, 8]} /></mesh> : null)}
          {k("lone", 14) > 0.02 && fillK < 0.3 && <mesh position={[ENGINES[0]!.x, -NOZ.len - 0.03, ENGINES[0]!.z]} rotation-x={Math.PI / 2} material={glow(TECH.cyan, q(k("lone", 14)))}><torusGeometry args={[NOZ.r * 1.25, 0.01, 6, 24]} /></mesh>}
          {/* a level line held flat under the hovering centre */}
          {k("steadymark", 14) > 0.02 && <Beam a={[-0.5, -NOZ.len - 0.12, 0.25]} b={[0.5, -NOZ.len - 0.12, 0.25]} r={0.008} color={TECH.white} o={k("steadymark", 14)} />}
          <GhostBell k={q(swell("ghost", 50))} y={-0.05} />
        </Hit>
        {/* the skirt edge glowing red (the price) */}
        {k("red", 14) > 0.02 && <mesh position={[0, 0.02, 0]} rotation-x={Math.PI / 2} material={glow(RED, q(0.7 * k("red", 14)))}><torusGeometry args={[B.r * 1.04, 0.012, 6, 64]} /></mesh>}
      </group>
      {/* the weight arrow (down, beside the skirt) and push arrows (up from the bells) */}
      {weight > 0.02 && <group position={[0.75, Y + 1.4, 0.3]}>
        <Beam a={[0, 0, 0]} b={[0, -1.1 * weight * (1 - 0.3 * bal), 0]} r={0.05} color={k("red", 12) > 0.5 || has("heaviest") ? RED : TECH.white} o={weight} />
        <mesh position={[0, -1.1 * weight * (1 - 0.3 * bal) - 0.1, 0]} rotation-x={Math.PI} material={glow(k("red", 12) > 0.5 ? RED : TECH.white, q(weight))}><coneGeometry args={[0.12, 0.22, 14]} /></mesh>
      </group>}
      {up > 0.02 && [-0.3, 0, 0.3].map((x, i) => <group key={i} position={[x - 0.75, Y - 0.6, 0.3]}>
        <Beam a={[0, 0, 0]} b={[0, 0.8 * up * (1 + 0.2 * bal), 0]} r={0.03} color={TECH.white} o={up} />
        <mesh position={[0, 0.8 * up * (1 + 0.2 * bal) + 0.08, 0]} material={glow(TECH.white, q(up))}><coneGeometry args={[0.07, 0.16, 12]} /></mesh>
      </group>)}
      {/* the floor far below: a flame deflector plate */}
      <mesh position={[0, 0, 0]} material={mat("brushed", "#2c3037")}><cylinderGeometry args={[2.4, 2.4, 0.1, 40]} /></mesh>
      <SignBoard b={b} at={[1.6, Y - 0.8, -0.6]} />
      <Words b={b} figs2d pos={pos} px={42} figH={0.13} face="camera" signAt={() => [1.6, Y - 0.8, -0.55]} signH={0.3} />
    </Shot>
  );
};
export default Rings;
