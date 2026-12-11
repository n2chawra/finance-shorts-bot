// Raptor: one Raptor hung in a test stand at night, cut open down the middle (the raptor model), seen from the side for
// the pumps and low by the bell for the fire. Actions: cut, fuelIn, oxIn, fuelOut, oxOut, spin, spinF, spinO, spinpulse,
// spinFfast, spinOfast, toPre, preF, preO, hotF, hotO, hotFpath, hotOpath, turbF, turbcool, swing, nodump/undump (a
// ghost dump pipe crossed out), meet (the two streams swirl in the head), burnhint, burn, burnfull, squeeze, jet,
// jetcore, widen, fast, throat, bell, hotwall, drip, cool, coolwall, spark (re-triggerable), off/relight (alternate),
// push, pushhint, downarrow, mount; label landings from params.labels. Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, TECH, type V3 } from "../../three/index";
import { Beam, Dots, FloorGrid, Hit, hitFrames, NIGHT, q, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { HOT, RED } from "./rocket";
import { R, Raptor as Engine } from "./engine";

const Y = 2.4; // the nozzle exit's height above the stand floor

const Raptor: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has, swell, prm } = b;
  const acts = prm.moments ?? [];
  // the fire's on/off state: the latest of `off` and `relight` wins
  const last = (name: string) => acts.filter((m) => m.do === name).map((m) => b.fr(m.at)).filter((t) => t <= f).reduce((a, t) => Math.max(a, t), -1);
  const lo = last("off"), lr = last("relight");
  const fireOn = lo < 0 ? 1 : lr > lo ? Math.min(1, (f - lr) / 8) : Math.max(0, 1 - (f - lo) / 8);
  const burning = Math.max(k("burn", 14), k("burnfull", 10), has("jet") ? 1 : 0, k("meet", 20) * 0.35, k("burnhint", 14) * 0.3);
  const burn = burning * fireOn * (1 + 0.25 * swell("burnfull", 24) + 0.2 * swell("squeeze", 20));
  const jet = Math.max(k("jet", 16), k("jetcore", 16) * 0.5) * fireOn * (1 + 0.35 * k("fast", 20) + 0.15 * swell("widen", 30));
  const running = has("jet") || has("burn") || has("burnfull") || has("hotF");
  const base = (name: string, alt = 0) => Math.max(has(name) ? k(name, 14) : 0, alt);
  const spinF = Math.max(k("spin", 20) * 0.6, k("spinF", 20) * 0.7, k("spinFfast", 16) * 1.6, running ? 1 : 0) * fireOn + swell("spinpulse", 20) * 0.6;
  const spinO = Math.max(k("spin", 20) * 0.6, k("spinO", 20) * 0.7, k("spinOfast", 16) * 1.6, running ? 1 : 0) * fireOn;
  const hotF = Math.max(base("hotF"), k("hotFpath", 12), k("turbF", 12)) * fireOn * (1 - 0.5 * k("turbcool", 20));
  const hotO = Math.max(base("hotO"), k("hotOpath", 12)) * fireOn;
  const preF = Math.max(base("preF"), hotF) * fireOn, preO = Math.max(base("preO"), hotO) * fireOn;
  const wallHot = Math.max(k("hotwall", 14), k("drip", 14)) * (1 - k("coolwall", 24));
  const sag = k("drip", 30) * (1 - k("coolwall", 24));
  const swingK = k("swing", 20);
  const dump = k("nodump", 14) * (1 - k("undump", 16));
  const pushK = Math.max(k("push", 16), k("pushhint", 16) * 0.4) * fireOn;
  const slow = has("spindown") && f >= at("spindown") ? Math.max(0, 1 - k("backflow", 30) * 0 - Math.min(1, (f - at("spindown")) / 10)) : 1;
  const back = k("backflow", 14) * (has("spindown") && at("back", Infinity) > 0 ? 1 - Math.max(0, Math.min(1, (f - (b.prm.moments ?? []).filter((m) => m.do === "spinFfast").map((m) => b.fr(m.at)).filter((t) => t > at("backflow", 0)).reduce((a, t) => Math.min(a, t), Infinity)) / 14)) : 1);
  const gauge = k("pressup", 20) * (1 - 0.5 * (1 - slow) * (1 - back * 0)) ;
  const anchors: Record<string, Anchor> = {
    all: { look: [0, Y + 2.0, 0], dir: [0.35, 0.15, 1], d: 6.4 },
    head: { look: [0, Y + 2.2, 0], dir: [0.2, 0.15, 1], d: 2.6 },
    pumps: { look: [0, Y + 2.7, 0], dir: [0.15, 0.1, 1], d: 3.3 },
    pumpO: { look: [R.pumpX, Y + R.pumpY, 0], dir: [0.45, 0.12, 1], d: 1.7 },
    pumpF: { look: [-R.pumpX, Y + R.pumpY, 0], dir: [-0.35, 0.12, 1], d: 1.7 },
    preF: { look: [-R.pumpX, Y + R.preY, 0], dir: [-0.3, 0.1, 1], d: 1.5 },
    preO: { look: [R.pumpX, Y + R.preY, 0], dir: [0.4, 0.1, 1], d: 1.5 },
    chamber: { look: [0, Y + 1.7, 0], dir: [0.2, 0.05, 1], d: 1.9 },
    throat: { look: [0, Y + R.yThroat, 0], dir: [0.3, -0.05, 1], d: 1.5 },
    bell: { look: [0, Y + 0.5, 0], dir: [0.45, -0.08, 1], d: 3.0 },
    wall: { look: [-0.38, Y + 0.6, -0.25], dir: [0.25, 0.02, 1], d: 1.5 },
  };
  const pos = (on: string): V3 => on === "pumpO" ? [R.pumpX + 0.3, Y + R.pumpY - 0.1, 0.3] : on === "pumpF" ? [-R.pumpX - 0.3, Y + R.pumpY, 0.3]
    : on === "preF" ? [-R.pumpX - 0.2, Y + R.preY + 0.1, 0.3] : on === "preO" ? [R.pumpX + 0.2, Y + R.preY + 0.1, 0.3]
    : on === "chamber" ? [0.35, Y + 1.75, 0.35] : on === "throat" ? [0.25, Y + R.yThroat, 0.3] : on === "bell" ? [0.55, Y + 0.45, 0.4]
    : on === "wall" ? [-0.2, Y + 0.7, 0.2] : on === "head" ? [0.4, Y + 2.3, 0.3] : [0.5, Y + 2.4, 0.3];
  const swirl: V3[] = k("meet", 14) > 0.02 ? Array.from({ length: 16 }, (_, i): V3 => {
    const a = f * 0.18 + (i / 16) * Math.PI * 2, r = 0.18 * (0.5 + 0.5 * ((i % 4) / 3));
    return [Math.cos(a) * r, Y + R.yHead - 0.1 - (i % 4) * 0.05, Math.sin(a) * r];
  }) : [];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="raptor" backdrop={NIGHT} floor={false} bloom={1.25} light={1.0} fov={38}
      dust={{ c: [0, 3, 0], r0: 4, r1: 12, size: 0.04, color: "#ffd2a8" }} fog={{ color: "#03050c", near: 9, far: 28 }}>
      {/* the stand: a concrete floor with a flame trench, four steel posts and the top beam the engine hangs from */}
      <mesh position={[0, -0.1, 0]} material={mat("glossy", "#08090c", { roughness: 0.5 })}><boxGeometry args={[16, 0.2, 12]} /></mesh>
      <mesh position={[0, 0.005, 0]} rotation-x={-Math.PI / 2} material={mat("clay", "#0b0c0f")}><planeGeometry args={[2.4, 6]} /></mesh>
      <FloorGrid x0={-6} x1={6} z0={-5} z1={5} y={0.004} step={0.8} color="#2a2f3a" o={0.4} />
      {[[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]].map(([x, z], i) => (
        <mesh key={i} position={[x!, 3.6, z!]} material={mat("clay", "#3d434c", { metalness: 0.5, roughness: 0.5 })}><boxGeometry args={[0.16, 7.2, 0.16]} /></mesh>))}
      <mesh position={[0, Y + 4.7, 0]} material={mat("clay", "#3d434c", { metalness: 0.5 })}><boxGeometry args={[3.2, 0.25, 2.6]} /></mesh>
      {[-1.4, 1.4].map((x) => <mesh key={x} position={[x, 6.9, 1.25]} material={glow("#ffe2b8", 0.9)}><sphereGeometry args={[0.1, 8, 6]} /></mesh>)}
      <pointLight position={[-2.5 + 5 * swingK, 4.5, 2.5]} intensity={6} distance={9} color="#ffd9b0" />
      {/* the thrust frame where the engine bolts on */}
      <mesh position={[0, Y + 4.45, 0]} rotation-x={Math.PI / 2} material={glow(TECH.amber, q(0.2 + 0.7 * k("mount", 14)))}><torusGeometry args={[0.45, 0.03, 8, 32]} /></mesh>
      <group position={[0, Y, 0]}>
        <Hit f={f} hit={hitFrames(b)} amp={0.01}>
          <group scale={[1 + 0.04 * sag, 1, 1 + 0.04 * sag]}>
            <Engine f={f} cut={has("cut") ? k("cut", 20) : 1} fuelIn={Math.max(base("fuelIn"), running ? 1 : 0, spinF > 0.2 ? 0.7 : 0)} oxIn={Math.max(base("oxIn"), running ? 1 : 0, spinO > 0.2 ? 0.7 : 0)}
              fuelOut={Math.max(base("fuelOut"), running ? 0.8 : 0)} oxOut={Math.max(base("oxOut"), running ? 0.8 : 0)} toPre={Math.max(base("toPre"), running ? 0.6 : 0) * fireOn}
              preF={preF} preO={preO} hotF={hotF * (1 + 0.6 * k("hotFpath", 12))} hotO={hotO * (1 + 0.6 * k("hotOpath", 12))} spinF={Math.min(spinF, 2) * (back > 0.05 ? 0.4 : slow < 1 && back < 0.05 && has("spindown") && f < at("backflow", Infinity) ? 0.4 : 1)} spinO={Math.min(spinO, 2) * (back > 0.05 ? 0.4 : 1)}
              burn={burn} jet={jet} cool={Math.max(k("cool", 16), k("coolwall", 16))} spark={swell("spark", 14)}
              throatLit={Math.max(k("throat", 12), k("throatlab", 12))} bellLit={Math.max(k("bell", 12), wallHot * 2)} push={0} />
          </group>
        </Hit>
        {/* pressure gauges on both feed lines */}
        {has("pressup") && [-1, 1].map((sd) => <group key={sd} position={[sd * (R.pumpX + 0.32), R.inletY - 0.4, 0.15]}>
          <mesh rotation-x={Math.PI / 2} material={mat("clay", "#e8ecf2")}><cylinderGeometry args={[0.16, 0.16, 0.04, 24]} /></mesh>
          <mesh position={[0, 0, 0.03]} rotation-z={Math.PI * 0.75 - gauge * Math.PI * 1.3} material={glow(RED, 0.95)}><boxGeometry args={[0.02, 0.26, 0.01]} /></mesh>
        </group>)}
        {/* fire pushing back up the lines when the pumps slow */}
        {back > 0.02 && [-1, 1].map((sd) => <group key={`bf${sd}`}>
          <Beam a={[sd * R.pumpX, R.pumpY - 0.3, 0.12]} b={[sd * R.pumpX, R.pumpY + 0.9 * back, 0.12]} r={0.05} color={RED} o={back} />
          <mesh position={[sd * R.pumpX, R.pumpY + 0.9 * back + 0.1, 0.12]} material={glow(RED, q(back))}><coneGeometry args={[0.1, 0.2, 12]} /></mesh>
        </group>)}
        <Dots pts={swirl} color="#fff1d0" size={0.06} o={k("meet", 14)} />
        {wallHot > 0.02 && <mesh position={[0, 0.6, 0]} material={glow(RED, q(0.35 * wallHot))}><cylinderGeometry args={[R.exit * 0.8, R.exit * 1.02, 1.2, 32, 1, true, Math.PI / 2, Math.PI]} /></mesh>}
        {/* a ghost dump pipe off the side, crossed out */}
        {dump > 0.02 && <group position={[-1.1, 2.4, 0.2]}>
          <Beam a={[0.45, 0.2, 0]} b={[-0.5, -0.6, 0]} r={0.05} color={TECH.white} o={0.5 * dump} />
          <Beam a={[-0.35, 0.15, 0.05]} b={[0.25, -0.45, 0.05]} r={0.035} color={RED} o={dump} />
          <Beam a={[0.25, 0.15, 0.05]} b={[-0.35, -0.45, 0.05]} r={0.035} color={RED} o={dump} />
        </group>}
        {/* the push: up the axis; the gas: down out of the bell */}
        {pushK > 0.02 && <group position={[0.95, 1.0, 0.3]}>
          <Beam a={[0, 0, 0]} b={[0, 1.6 * pushK, 0]} r={0.05} color={TECH.white} o={pushK} />
          <mesh position={[0, 1.6 * pushK + 0.12, 0]} material={glow(TECH.white, q(pushK))}><coneGeometry args={[0.14, 0.26, 16]} /></mesh>
        </group>}
        {k("downarrow", 16) > 0.02 && <group position={[-0.95, 0.2, 0.3]}>
          <Beam a={[0, 0, 0]} b={[0, -1.4 * k("downarrow", 16), 0]} r={0.05} color={HOT} o={k("downarrow", 16)} />
          <mesh position={[0, -1.4 * k("downarrow", 16) - 0.12, 0]} rotation-x={Math.PI} material={glow(HOT, q(k("downarrow", 16)))}><coneGeometry args={[0.14, 0.26, 16]} /></mesh>
        </group>}
      </group>
      <SignBoard b={b} at={[-2.4, 1.1, 2.2]} />
      <Words b={b} pos={pos} px={42} figH={0.3} signAt={() => [-2.4, 1.1, 2.25]} signH={0.4} />
    </Shot>
  );
};
export default Raptor;
