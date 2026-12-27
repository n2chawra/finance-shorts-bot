// Inlet: one Blackbird engine pod alone on a dark test stage, cut open along its length, air streaming in from the left
// (NASA Armstrong fact sheet FS-030: a moveable conical spike at the front of each nacelle; at high-speed cruise the
// inlet air bypassed the engine, going directly to the afterburner and ejector nozzle, acting as a ramjet). The kit's
// J58Pod: spike, shock cone off its tip, the ring of bypass doors, the compressor, the core, the bypass tubes, the
// afterburner and the nozzle. A speed gauge on a post, a thrust bar over the pod, a bike pump on the floor.
// Actions: air, open, cutlit, spikelit, spikefwd, spike, rail, comp, slowair, tip, fast, gauge, pile, pileoff, shake, ask,
// shock, shockb, shockline, slow, squeeze, dense, shocklean, miss, fit, lip, hot, hotb, pump, pumpb, pumphot, pumphotb,
// pushback, shockwobble, unstart, restart, doorlit, doorscan, doorsclose, doors, coreonly, core, spill, dragred, bypass,
// bypassb, bypassc, bypassrush, gapline, coredim, wall, tubes, tubesb, tubeflow, tubeflowb, bleed, burn, burnbig, flash,
// turbinedark, bar, barsplit, barlit, barrest, nozzle, ramlit.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, J58Pod, mat, PodAir, POD, spikeTip, TECH, ThrustBar3D, xray, type V3 } from "../../three/index";
import { Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { BikePump, CYAN, Dial, GREEN, MET, QMark, RED, Rod } from "./bits";

const STAGE = { top: "#0b1426", bottom: "#020308", glow: "rgba(56,225,255,0.07)" };
const LIP: V3 = [-4, 2.2, 0];
/** a point of the pod (pod x from the lip, r up, z toward the camera) in world coordinates */
const P = (x: number, r = 0, z = 0): V3 => [LIP[0] + x, LIP[1] + r, LIP[2] + z];
const pctOf = (s?: string) => { const v = parseFloat(String(s ?? "").replace(/[^0-9.]/g, "")); return Number.isFinite(v) ? Math.max(0.05, Math.min(0.95, v / 100)) : 0.2; };

const Inlet: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  const open = has("open") ? k("open", 22) : 1;
  const air = has("air") ? Math.max(0.5, k("air", 14)) : 0.8;
  const fast = Math.max(k("fast", 16), k("bypassrush", 16));
  const slowA = has("slowair") ? 0.2 : 0.45;
  const slow = Math.max(slowA, k("slow", 14) * 0.8, k("squeeze", 14));
  const dense = k("dense", 14);
  const hot = Math.max(k("hot", 14), k("hotb", 14), has("squeeze") ? 0.3 * k("squeeze", 14) : 0);
  let spike = 0.75;
  if (has("spikefwd")) spike = 0.75 - 0.75 * k("spikefwd", 20);
  if (has("spike")) spike = Math.min(1, spike + 0.85 * k("spike", 26));
  const spikeLit = Math.max(k("spikelit", 12), k("tip", 12) * 0.6, k("ramlit", 14) * 0.7);
  const shockBase = has("spikefwd") ? 0 : 0.5;
  const shock = Math.max(shockBase, k("shock", 12), k("shockb", 14), k("fit", 14));
  const wobble = has("shockwobble") && on("shockwobble") ? 0.12 * Math.sin(since("shockwobble") * 0.7) * Math.max(0, 1 - since("shockwobble") / 50) : 0;
  const unstart = k("unstart", 6) * (1 - k("restart", 10));
  const miss = k("miss", 14) * (1 - k("fit", 14));
  const lean = k("shocklean", 14) * (1 - k("fit", 14));
  const pile = Math.max(k("pile", 14) * (1 - k("pileoff", 16)), k("pushback", 14));
  const push = k("pushback", 16);
  const shake = has("shake") && on("shake") ? 0.03 * Math.sin(since("shake") * 1.9) * Math.max(0, 1 - since("shake") / 40) : 0;
  let doors = has("doors") ? k("doors", 16) : has("bypassc") || has("bar") ? 1 : 0;
  if (has("doorsclose")) doors = 0.6 * (1 - k("doorsclose", 10));
  const doorLit = Math.max(k("doorlit", 12), has("doorscan") && on("doorscan") ? 0.5 + 0.5 * Math.sin(since("doorscan") * 0.3) : 0);
  const bypass = Math.max(has("coreonly") ? 0 : doors > 0.5 ? 0.35 : 0.05, 0.4 * k("bypass", 16), 0.6 * k("bypassb", 16), 0.75 * Math.max(k("bypassc", 16), k("bypassrush", 16)), has("bar") ? 0.7 : 0);
  const coreDim = Math.max(k("coredim", 16), k("turbinedark", 16), has("bar") ? 0.7 : 0);
  const coreLit = k("core", 14) * (1 - coreDim);
  const tubes = Math.max(k("tubes", 12), k("tubesb", 12), k("ramlit", 12), has("bypassc") ? 0.6 : 0);
  const burn = 0.35 + 0.35 * Math.max(k("burn", 14), k("ramlit", 14)) + 0.3 * k("burnbig", 14);
  const comp = Math.max(k("comp", 12), has("pile") ? 0.5 : 0);
  const spin = f * (0.5 - 0.35 * k("turbinedark", 30));
  const flash = has("flash") && on("flash") ? Math.max(0, 1 - since("flash") / 20) : 0;
  const ask = k("ask", 14);
  const gauge = has("gauge") ? 0.1 + 0.8 * k("gauge", 30) : 0;
  const pumpPush = has("pump") ? Math.abs(Math.sin(Math.min(Math.PI, (since("pump") / 22) * Math.PI))) + (has("pumpb") && on("pumpb") ? Math.abs(Math.sin(Math.min(Math.PI, (since("pumpb") / 22) * Math.PI))) : 0) : 0;
  const pumpHot = Math.max(0.5 * k("pumphot", 20), k("pumphotb", 20));
  const showPump = has("pump");
  const bar = k("bar", 20), barSplit = k("barsplit", 14), barLit = k("barlit", 10), barRest = k("barrest", 14);
  const share = pctOf(b.fig.share);
  const gapLine = k("gapline", 14), wall = k("wall", 14), lip = Math.max(k("lip", 12), k("fit", 12) * 0.6, k("ramlit", 12) * 0.6);
  const nozzle = Math.max(k("nozzle", 12), k("ramlit", 12) * 0.7);
  const bleed = Math.max(k("bleed", 14), k("tubeflow", 14));
  const tubeFlow = Math.max(k("tubeflow", 14), k("tubeflowb", 14), k("bleed", 14));
  const spill = Math.max(k("spill", 14), k("miss", 14) * 0.6) * (1 - k("fit", 14));
  const dragRed = k("dragred", 12) * (1 - k("fit", 14));
  const cutLit = k("cutlit", 12);
  const rail = k("rail", 12);
  const tipX = spikeTip(spike);
  const anchors: Record<string, Anchor> = {
    whole: { look: P(3.2, 0.1), dir: [0.25, 0.4, 1], d: 9.5 },
    mouth: { look: P(-0.4, 0.1), dir: [0.6, 0.35, 1], d: 5.5 },
    spike: { look: P(tipX + 1.0, 0), dir: [0.5, 0.35, 1], d: 4.2 },
    shock: { look: P(tipX * 0.5, 0.2), dir: [0.35, 0.3, 1], d: 4.2 },
    lip: { look: P(0, 0.75), dir: [0.55, 0.3, 1], d: 3.6 },
    face: { look: P(POD.compX[0] - 0.2, 0), dir: [-0.35, 0.3, 1], d: 4.2 },
    doors: { look: P(POD.doorX, 0.1), dir: [0.2, 0.4, 1], d: 4.6 },
    tubes: { look: P(4.3, 0.4), dir: [0.15, 0.45, 1], d: 6 },
    core: { look: P(4.4, 0), dir: [0.2, 0.3, 1], d: 5 },
    gap: { look: P(3.2, 0.72), dir: [0.15, 0.25, 1], d: 3.6 },
    ab: { look: P(6.4, 0), dir: [-0.2, 0.3, 1], d: 6 },
    bar: { look: P(3.4, 2.6), dir: [0.1, 0.25, 1], d: 8.5 },
    pump: { look: [-8.2, 1.4, 1.5], dir: [0.35, 0.25, 1], d: 6.5 },
  };
  const pos = (n: string): V3 => n === "gauge" ? [-7.2, 4.8, 0.6] : n === "bar" ? P(1.2, 3.25, 0.1) : anchors[n]?.look ?? P(3, 0);
  const signP: V3 = [6.5, 5.2, -1.8];
  const nDots = Math.round(170 + 140 * dense);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="inlet" backdrop={STAGE} floor="reflect" bloom={1.0} fov={38} light={0.9}
      dust={{ c: [0, 2.5, 0], r0: 8, r1: 22, size: 0.06, color: "#7fb8ff" }}>
      <directionalLight position={[6, 10, 12]} intensity={2.0} color="#e8eeff" />
      <pointLight position={[-5, 4, 6]} intensity={30} distance={26} color="#38c8ff" />
      <pointLight position={[6, 1, 5]} intensity={22} distance={22} color="#ffb070" />
      <hemisphereLight args={["#5a6a90", "#141414", 0.5]} />
      {/* the test cell behind: a dark panelled wall with a faint grid and strip lights */}
      <mesh position={[0, 5, -4.5]} material={mat("clay", "#1a2433")}><boxGeometry args={[44, 14, 0.2]} /></mesh>
      {Array.from({ length: 11 }, (_, i) => <mesh key={`gv${i}`} position={[-15 + i * 3, 5, -4.38]} material={glow("#3a5a80", 0.55)}><boxGeometry args={[0.04, 14, 0.02]} /></mesh>)}
      {Array.from({ length: 5 }, (_, i) => <mesh key={`gh${i}`} position={[0, 0.8 + i * 2.2, -4.38]} material={glow("#3a5a80", 0.45)}><boxGeometry args={[44, 0.04, 0.02]} /></mesh>)}
      {[-9, 0, 9].map((x) => <mesh key={`sl${x}`} position={[x, 8.6, -4.3]} material={glow("#cfe8ff", 0.9)}><boxGeometry args={[4, 0.12, 0.05]} /></mesh>)}
      {/* two stands under the pod */}
      {[0.8, 6.2].map((x) => <mesh key={x} position={[LIP[0] + x, (LIP[1] - 1) / 2, 0]} material={mat("brushed", "#2c333d", MET)}><boxGeometry args={[0.3, LIP[1] - 1, 0.9]} /></mesh>)}
      <group position={[shake, wobble * 0.3, 0]}>
        <Hit f={f} hit={hitFrames(b)} amp={0.006}>
          <group position={LIP}>
            <J58Pod f={f} open={open} spike={spike} spikeLit={spikeLit} shock={unstart > 0.5 ? 0 : shock} spin={spin} compLit={comp}
              doors={doors} doorLit={doorLit} tubes={tubes} dim={coreDim} coreLit={coreLit} burn={burn} fuel={Math.max(k("ramlit", 12), k("burn", 12)) * 0.7} pile={pile} soft />
            <PodAir f={f} k={air} slow={slow} hot={hot} bypass={bypass} pile={pile} n={nDots} speed={0.012 + 0.02 * fast} size={0.08} dimCore={coreDim} x0={-6} />
            {/* the shock cone leaning back and missing the lip, spilling air round the outside */}
            {(miss > 0.02 || lean > 0.02) && (
              <mesh position={[(tipX - 0.6) / 2, 0, 0]} rotation-z={Math.PI / 2} material={xray(RED, q(0.3 + 0.5 * Math.max(miss, lean)))}>
                <coneGeometry args={[1.25 - 0.55 * lean, Math.max(0.05, -tipX + 0.6), 40, 1, true]} />
              </mesh>
            )}
            {spill > 0.02 && Array.from({ length: 14 }, (_, i) => {
              const u = ((f * 0.025 + i / 14) % 1);
              const a = (i / 14) * Math.PI * 2;
              const r = 1.1 + 0.8 * u;
              return <mesh key={`sp${i}`} position={[-0.3 + 2.4 * u, Math.sin(a) * r, Math.cos(a) * r * 0.4]} material={glow(dragRed > 0.3 ? RED : "#dff6ff", q(spill * (1 - u)))}><sphereGeometry args={[0.07, 8, 6]} /></mesh>;
            })}
            {/* the shock thrown out of the inlet: a flat wall of shock ahead of the mouth */}
            {unstart > 0.02 && <mesh position={[-2.6, 0, 0]} rotation-y={Math.PI / 2} material={xray(RED, q(0.4 + 0.6 * unstart))}><circleGeometry args={[1.3, 40]} /></mesh>}
            {/* the shock cone's edge drawn bright */}
            {k("shockline", 12) > 0.02 && <Rod a={[tipX, 0, 0.02]} b={[0, POD.lipR + 0.06, 0.02]} k={k("shockline", 12)} r={0.02} color="#ffffff" />}
            {k("tip", 10) > 0.02 && <mesh position={[tipX, 0, 0]} material={glow("#ffffff", q(k("tip", 10)))}><sphereGeometry args={[0.09, 12, 8]} /></mesh>}
            {rail > 0.02 && <Rod a={[tipX + 1.6, 0, 0.05]} b={[tipX + 3.2, 0, 0.05]} k={rail} r={0.04} color={CYAN} />}
            {cutLit > 0.02 && <Rod a={[0, 1.02, 0.02]} b={[8, 1.02, 0.02]} k={cutLit} r={0.025} color={CYAN} />}
            {cutLit > 0.02 && <Rod a={[0, -1.02, 0.02]} b={[8, -1.02, 0.02]} k={cutLit} r={0.025} color={CYAN} />}
            {/* the gap round the engine, the inner wall, the lip ring, the nozzle */}
            {gapLine > 0.02 && <Rod a={[POD.doorX, 0.72, 0.1]} b={[POD.abX[0], 0.72, 0.1]} k={gapLine} r={0.03} color={CYAN} />}
            {wall > 0.02 && <mesh position={[POD.L / 2, 0, 0]} rotation-z={Math.PI / 2} material={xray(CYAN, q(0.3 * wall))}><cylinderGeometry args={[0.88, 0.88, POD.L, 40, 1, true, Math.PI, Math.PI]} /></mesh>}
            {lip > 0.02 && <mesh rotation-y={Math.PI / 2} material={glow(CYAN, q(lip))}><torusGeometry args={[POD.lipR + 0.08, 0.04, 8, 48, Math.PI]} /></mesh>}
            {nozzle > 0.02 && <mesh position={[POD.nozX[1], 0, 0]} rotation-y={Math.PI / 2} material={glow(CYAN, q(nozzle))}><torusGeometry args={[0.98, 0.04, 8, 48, Math.PI]} /></mesh>}
            {/* air leaving the compressor halfway along into the bypass tubes */}
            {bleed > 0.02 && Array.from({ length: 10 }, (_, i) => {
              const u = ((f * 0.02 + i / 10) % 1);
              const x = (POD.compX[0] + POD.compX[1]) / 2 + u * (POD.tubeX[1] - 3);
              const y = 0.45 + Math.min(1, u * 4) * (POD.tubeR - 0.45);
              return <mesh key={`bl${i}`} position={[x, y, 0.12]} material={glow(CYAN, q(tubeFlow))}><sphereGeometry args={[0.07, 8, 6]} /></mesh>;
            })}
            {flash > 0.02 && <mesh position={[POD.L / 2, 0, 0]} rotation-z={Math.PI / 2} material={xray(CYAN, q(0.6 * flash))}><cylinderGeometry args={[1.05, 1.05, POD.L, 40, 1, true]} /></mesh>}
          </group>
        </Hit>
      </group>
      {/* the speed gauge on its post */}
      {has("gauge") && (
        <group position={[-7.2, 3.6, 0.6]}>
          <mesh position={[0, -1.8, -0.1]} material={mat("brushed", "#2b313b", MET)}><boxGeometry args={[0.12, 3.6, 0.12]} /></mesh>
          <Dial k={gauge} r={0.85} lit={0.5 + 0.5 * k("gauge", 20)} />
        </group>
      )}
      {/* the thrust bar over the pod */}
      {has("bar") && (
        <group position={P(3.4, 2.6, 0.2)} scale={1.5}>
          <ThrustBar3D fill={bar} split={barSplit} share={share} lit={Math.max(barLit, barRest * 0.3)} f={f} soft />
        </group>
      )}
      {showPump && <BikePump push={Math.min(1, pumpPush)} hot={pumpHot} position={[-8.2, 0, 1.6]} />}
      <QMark k={ask} position={P(0.6, 2.0, 0.4)} s={0.9} />
      {k("tick", 10) > 0.02 && <mesh position={P(1, 2, 0)} material={glow(GREEN, 0.8)}><sphereGeometry args={[0.05, 4, 4]} /></mesh>}
      <mesh position={[0, -2, 0]} material={glow(TECH.white, 0.01)}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={3.4} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} />
    </Shot>
  );
};
export default Inlet;
