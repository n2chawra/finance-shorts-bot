// Engine: the Pratt and Whitney J58 on an engine test stand, its casing cut away (NASA Armstrong fact sheet FS-030: two
// J58 axial-flow turbojets with afterburners, 32,500 lb of thrust each): air into the compressor, fuel burned in the
// combustor, the turbine that turns the compressor through the shaft, the afterburner's fuel rings and flame, the
// nozzle; the stand's frame, a thrust load cell at the front and a gauge panel. The kit's J58Pod in bare engine grey.
// Actions: spool, open, plate, stand, twin, twinlit, twinoff, air, comp, spin, rows, rowsb, squeeze, hot, fuel, ignite,
// corehot, gasflow, gasflowb, turbine, turbinecool, shaft, ablit, abline, abfuel, abfuelb, burn, plume, push, gauge,
// runway, core, corepulse, coredim, gaugedrop, gaugelow, ask, recapspike, recapslide, tubes, bypass, bypassb, oxygen, doors,
// doorlit, doorscan, doorsclose, coreonly, spikelit, slowair, fast, gapline, wall.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, J58Pod, mat, PodAir, POD, steel, TECH, xray, type V3 } from "../../three/index";
import { Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { AMBER, CYAN, Dial, HOT, MET, QMark, Rod } from "./bits";

const BAY = { top: "#16131f", bottom: "#040306", glow: "rgba(255,170,90,0.08)" };
const LIP: V3 = [-4, 2.4, 0];
const P = (x: number, r = 0, z = 0): V3 => [LIP[0] + x, LIP[1] + r, LIP[2] + z];

const Engine: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  const open = has("open") ? k("open", 22) : 1;
  const spool = has("spool") ? 0.25 + 0.75 * k("spool", 40) : 1;
  const spin = f * 0.55 * Math.max(spool, k("spin", 20)) * (1 - 0.6 * k("coredim", 30));
  const comp = Math.max(k("comp", 12), k("rows", 12) * 0.5);
  const air = has("air") ? Math.max(0.4, k("air", 14)) : 0.7;
  const squeeze = Math.max(k("squeeze", 14), 0.4);
  const hot = Math.max(k("hot", 14), 0.3);
  const fuel = Math.max(k("fuel", 10), k("abfuel", 10), k("abfuelb", 10));
  const ignite = Math.max(k("ignite", 8), k("corehot", 12));
  const coreDim = k("coredim", 16);
  const coreLit = Math.max(k("core", 12), k("corehot", 12), ignite * 0.6, k("turbinecool", 12) * 0.6) * (1 - coreDim);
  const burn = Math.min(1, 0.3 + 0.45 * Math.max(k("burn", 14), k("plume", 14)) + 0.25 * Math.max(k("plume", 14), has("gauge") ? 1 : 0));
  const push = 0.18 * k("push", 10) * (1 - Math.min(1, Math.max(0, (since("push") - 40) / 30)) * 0.5);
  const twin = k("twin", 24) * (1 - k("twinoff", 24));
  const twinLit = k("twinlit", 12);
  const stand = k("stand", 10);
  const plate = k("plate", 12);
  const tubes = Math.max(k("tubes", 12), k("bypass", 12));
  // the ring of bypass doors at the engine's front (b_doors, b_open)
  let doors = has("doors") ? k("doors", 16) : 0;
  if (has("doorsclose")) doors = 0.6 * (1 - k("doorsclose", 10));
  const doorLit = Math.max(k("doorlit", 12), has("doorscan") && on("doorscan") ? 0.5 + 0.5 * Math.sin(since("doorscan") * 0.3) : 0);
  const bypass = has("coreonly") ? 0 : Math.max(0.7 * k("bypass", 16), 0.4 * k("bypassb", 16) + 0.35 * k("doors", 16));
  const gapLine = k("gapline", 14), wall = k("wall", 14);
  const spikeLit2 = k("spikelit", 12);
  const fastK = k("fast", 16);
  let gauge = has("gauge") ? 0.1 + 0.75 * k("gauge", 30) : has("gaugedrop") ? 0.85 : 0.1;
  if (has("gaugedrop")) gauge = 0.85 - 0.65 * k("gaugedrop", 30);
  const gaugeLow = k("gaugelow", 14);
  const showGauge = has("gauge") || has("gaugedrop");
  const ask = k("ask", 14);
  const corePulse = has("corepulse") && on("corepulse") ? 0.3 * Math.abs(Math.sin(since("corepulse") * 0.25)) : 0;
  const recap = Math.max(k("recapspike", 12), 0);
  const recapSlide = k("recapslide", 20);
  const runway = has("runway") && on("runway") ? since("runway") : -1;
  // the light running forward along the shaft, from the turbine to the compressor
  const shaftT = has("shaft") && on("shaft") ? Math.min(1, since("shaft") / 24) : -1;
  // the blade rows lighting front to back
  const rowsT = has("rows") && on("rows") ? since("rows") / 4 : -1;
  const rowsB = k("rowsb", 14);
  const gas = Math.max(k("gasflow", 12), k("gasflowb", 12));
  const ab = Math.max(k("ablit", 12), k("abline", 12) * 0.5);
  const oxygen = k("oxygen", 12) * (1 - (has("burn") && on("burn") ? Math.min(1, since("burn") / 14) : 0));
  const turbine = Math.max(k("turbine", 12), k("turbinecool", 12));
  const anchors: Record<string, Anchor> = {
    whole: { look: P(3.6, 0.2), dir: [0.2, 0.4, 1], d: 13.5 },
    comp: { look: P(3.0, 0), dir: [-0.3, 0.35, 1], d: 5.2 },
    core: { look: P(4.3, 0), dir: [0.15, 0.3, 1], d: 5.2 },
    turbine: { look: P(4.8, 0), dir: [0.3, 0.3, 1], d: 3.8 },
    ab: { look: P(6.6, 0), dir: [-0.15, 0.3, 1], d: 7 },
    gauge: { look: [-6.8, 3.0, 2.4], dir: [0.3, 0.1, 1], d: 9 },
    doors: { look: P(POD.doorX, 0.1), dir: [0.25, 0.4, 1], d: 4.8 },
    face: { look: P(POD.compX[0] - 0.2, 0), dir: [-0.35, 0.3, 1], d: 4.4 },
    gap: { look: P(3.2, 0.72), dir: [0.15, 0.25, 1], d: 3.8 },
  };
  const pos = (n: string): V3 => n === "gauge" ? [-7.6, 2.15, 2.5] : n === "plate" ? [-1.2, 0.95, 1.95] : anchors[n]?.look ?? P(3, 0);
  const signP: V3 = [7, 5.6, -2];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="engine" backdrop={BAY} floor="reflect" bloom={1.0} fov={38} light={0.9}
      dust={{ c: [0, 3, 0], r0: 8, r1: 22, size: 0.06, color: "#ffcf9a" }}>
      <directionalLight position={[5, 10, 12]} intensity={1.8} color="#f4ecff" />
      <pointLight position={[2, 5, 6]} intensity={26} distance={24} color="#ffd6b0" />
      <pointLight position={[-6, 3, 5]} intensity={16} distance={20} color="#8fc8ff" />
      <hemisphereLight args={["#6a6080", "#141414", 0.45]} />
      {/* the test cell behind: a dark panelled wall with a faint grid and strip lights */}
      <mesh position={[0, 5, -4.5]} material={mat("clay", "#221d2a")}><boxGeometry args={[44, 14, 0.2]} /></mesh>
      {Array.from({ length: 11 }, (_, i) => <mesh key={`gv${i}`} position={[-15 + i * 3, 5, -4.38]} material={glow("#5a4a70", 0.5)}><boxGeometry args={[0.04, 14, 0.02]} /></mesh>)}
      {[-9, 0, 9].map((x) => <mesh key={`sl${x}`} position={[x, 8.6, -4.3]} material={glow("#ffe2c0", 0.9)}><boxGeometry args={[4, 0.12, 0.05]} /></mesh>)}
      {/* the test stand: a steel frame over the engine, two hangers, a load cell at the front on a thrust wall */}
      {[-6.6, 5.0].map((x) => [1.4, -1.4].map((z) => <mesh key={`${x}${z}`} position={[x, 2.6, z]} material={steel("#6f7782")}><boxGeometry args={[0.2, 5.2, 0.2]} /></mesh>))}
      {[1.4, -1.4].map((z) => <mesh key={`t${z}`} position={[-0.8, 5.2, z]} material={steel("#6f7782")}><boxGeometry args={[11.8, 0.22, 0.22]} /></mesh>)}
      {[-1.5, 2.5].map((x) => <mesh key={`h${x}`} position={[x, 4.1, 0]} material={steel("#8a929d")}><boxGeometry args={[0.12, 2.0, 0.12]} /></mesh>)}
      <mesh position={[-7.3, 2.4, 0]} material={mat("clay", "#2b2f38")}><boxGeometry args={[0.6, 4.8, 3.2]} /></mesh>
      {/* the load cell between the thrust wall and the engine's front, squeezed by the push */}
      <mesh position={[-6.55 + push * 0.5, 2.4, 0]} rotation-z={Math.PI / 2} material={stand > 0.02 || push > 0.01 ? mat("brushed", "#8a7a5a", { emissive: AMBER, emissiveIntensity: q(0.3 * stand + 2 * push) }) : steel("#9aa2ac")}>
        <cylinderGeometry args={[0.35, 0.35, 0.9 - push * 1.5, 20]} />
      </mesh>
      {/* the maker's plate on the frame */}
      <mesh position={[-1.2, 0.95, 1.9]} material={mat("brushed", "#1d222b", MET)}><boxGeometry args={[3.2, 0.6, 0.06]} /></mesh>
      {plate > 0.02 && <mesh position={[-1.2, 0.62, 1.94]} material={glow(CYAN, q(plate))}><boxGeometry args={[3.1, 0.03, 0.02]} /></mesh>}
      <group position={[-push, 0, 0]}>
        <Hit f={f} hit={hitFrames(b)} amp={0.006}>
          <group position={LIP}>
            <J58Pod f={f} open={open} spike={has("doors") || has("doorsclose") ? 0.3 + 0.6 * fastK : 0.15 + 0.85 * recapSlide} spikeLit={Math.max(recap, spikeLit2)} shock={0} doors={doors} doorLit={doorLit} spin={spin} compLit={comp} tubes={tubes} dim={coreDim}
              coreLit={Math.min(1, coreLit + corePulse)} burn={burn} fuel={fuel} skin="#5a616c" soft />
            <PodAir f={f} k={air} slow={squeeze} hot={hot} bypass={bypass} n={200} speed={(0.014 + 0.016 * fastK) * Math.max(0.5, spool) * (has("slowair") ? 0.6 : 1)} size={0.08} x0={-5} dimCore={coreDim} />
            {/* the blade rows lighting front to back */}
            {(rowsT >= 0 || rowsB > 0.02) && Array.from({ length: 9 }, (_, i) => {
              const v = Math.max(rowsT >= 0 ? Math.min(1, Math.max(0, rowsT - i)) * 0.7 : 0, i > 5 ? rowsB : 0);
              return v > 0.02 ? <mesh key={`r${i}`} position={[POD.compX[0] + i * ((POD.compX[1] - POD.compX[0]) / 8), 0, 0]} rotation-y={Math.PI / 2} material={glow(CYAN, q(v))}><torusGeometry args={[0.5 - i * 0.012, 0.02, 6, 40, Math.PI]} /></mesh> : null;
            })}
            {/* fuel spray in the combustor and the ignition */}
            {k("fuel", 10) > 0.02 && Array.from({ length: 12 }, (_, i) => {
              const u = ((f * 0.05 + i / 12) % 1);
              const a = Math.PI * (i / 12);
              return <mesh key={`fs${i}`} position={[POD.combX[0] + 0.5 * u, Math.cos(a) * 0.38, Math.sin(a) * 0.38]} material={glow("#ffe9a8", q(k("fuel", 10) * (1 - u)))}><sphereGeometry args={[0.04, 6, 4]} /></mesh>;
            })}
            {ignite > 0.02 && <mesh position={[(POD.combX[0] + POD.combX[1]) / 2, 0, 0]} rotation-y={Math.PI / 2} material={glow(HOT, q(0.4 + 0.6 * ignite))}><torusGeometry args={[0.4, 0.12, 10, 36, Math.PI]} /></mesh>}
            {/* hot gas streaming back through the turbine and the afterburner */}
            {gas > 0.02 && Array.from({ length: 16 }, (_, i) => {
              const u = ((f * 0.02 + i / 16) % 1);
              const x = POD.combX[0] + u * (POD.abX[1] - POD.combX[0]);
              return <mesh key={`g${i}`} position={[x, ((i % 3) - 1) * 0.18, 0.1]} material={glow(HOT, q(0.8 * gas))}><sphereGeometry args={[0.07, 8, 6]} /></mesh>;
            })}
            {turbine > 0.02 && <mesh position={[(POD.turbX[0] + POD.turbX[1]) / 2, 0, 0]} rotation-y={Math.PI / 2} material={glow(k("turbinecool", 12) > 0.3 ? "#ff9a40" : AMBER, q(0.6 * turbine))}><torusGeometry args={[0.42, 0.06, 8, 36, Math.PI]} /></mesh>}
            {shaftT >= 0 && shaftT < 1 && <mesh position={[POD.turbX[0] - (POD.turbX[0] - POD.compX[0]) * shaftT, 0, 0.1]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.13, 12, 8]} /></mesh>}
            {/* leftover oxygen riding back with the gas */}
            {oxygen > 0.02 && Array.from({ length: 12 }, (_, i) => {
              const u = ((f * 0.018 + i / 12) % 1);
              return <mesh key={`o${i}`} position={[POD.combX[1] + u * (POD.abX[0] + 0.6 - POD.combX[1]), ((i % 4) - 1.5) * 0.12, 0.15]} material={glow("#8fd0ff", q(oxygen))}><sphereGeometry args={[0.06, 8, 6]} /></mesh>;
            })}
            {ab > 0.02 && <mesh position={[(POD.abX[0] + POD.abX[1]) / 2, 0, 0]} rotation-z={Math.PI / 2} material={xray(AMBER, q(0.5 * ab))}><cylinderGeometry args={[POD.abR + 0.04, POD.abR + 0.04, POD.abX[1] - POD.abX[0], 32, 1, true, Math.PI, Math.PI]} /></mesh>}
            {gapLine > 0.02 && <Rod a={[POD.doorX, 0.72, 0.1]} b={[POD.abX[0], 0.72, 0.1]} k={gapLine} r={0.03} color={CYAN} />}
            {wall > 0.02 && <mesh position={[POD.L / 2, 0, 0]} rotation-z={Math.PI / 2} material={xray(CYAN, q(0.3 * wall))}><cylinderGeometry args={[0.88, 0.88, POD.L, 40, 1, true, Math.PI, Math.PI]} /></mesh>}
            {k("abline", 12) > 0.02 && <Rod a={[POD.abX[0], -0.85, 0.1]} b={[POD.abX[1], -0.85, 0.1]} k={k("abline", 12)} r={0.03} color={AMBER} />}
          </group>
        </Hit>
      </group>
      {/* a ghost of the plane's second engine */}
      {twin > 0.02 && (
        <group position={[LIP[0], LIP[1], -3.4 + 1.2 * (1 - twin)]}>
          <mesh position={[POD.L / 2, 0, 0]} rotation-z={Math.PI / 2} material={xray(twinLit > 0.3 ? AMBER : CYAN, q(0.5 * twin))}><cylinderGeometry args={[1, 1, POD.L, 32, 1, true]} /></mesh>
        </group>
      )}
      {/* a runway stripe streaking under the stand */}
      {runway >= 0 && Array.from({ length: 8 }, (_, i) => {
        const x = 12 - (((runway * 0.5 + i * 3.5) % 28));
        return <mesh key={`rw${i}`} position={[x, 0.01, 2.6]} rotation-x={-Math.PI / 2} material={glow("#f2f2f2", q(Math.min(1, runway / 10) * 0.7))}><planeGeometry args={[2, 0.3]} /></mesh>;
      })}
      {/* the gauge panel */}
      {showGauge && (
        <group position={[-7.6, 3.6, 2.4]}>
          <mesh position={[0, 0.2, -0.1]} material={mat("glossy", "#141a26")}><boxGeometry args={[2.4, 2.8, 0.12]} /></mesh>
          <Dial k={gauge} r={0.9} lit={0.6} />
          {gaugeLow > 0.02 && <mesh position={[0, 0, 0.06]} rotation-z={Math.PI * 0.75 - Math.PI * 0.3} material={glow(AMBER, q(gaugeLow))}><ringGeometry args={[0.95, 1.08, 24, 1, 0, Math.PI * 0.3]} /></mesh>}
        </group>
      )}
      <QMark k={ask} position={P(4.2, 2.1, 0.5)} s={0.9} />
      <mesh position={[0, -2, 0]} material={glow(TECH.white, 0.01)}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={3.4} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} />
    </Shot>
  );
};
export default Engine;
