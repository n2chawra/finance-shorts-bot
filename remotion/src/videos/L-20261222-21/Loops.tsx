// Loops: the reactor's two water loops in cutaway (after the NRC's pressurized-water-reactor page: pressurized water in
// the primary loop carries the core's heat to the steam generator, where it vaporizes the water of a separate,
// secondary loop; the steam line leads to the turbine; pumps circulate the primary water back to the core; the DOE: high
// pressure keeps the core water from boiling). The vessel, a pressurizer with its gauge, the thick hot pipe, the tall
// steam generator cut open on its U-shaped tubes, the coolant pump and the return pipe, the steam line out through the
// far wall. A share board, a thermometer and a ghost kettle for the figures; a ghost coal chimney beside the line.
// Actions: core, primary, primaryB, pump, squeeze, pressure, share, bubble, crush, crushB, thermo, kettle, back,
// nozzle, hot, hotB, run, bend, sg, sgin, sgcut, tubes, tubesB, turn, second, secondB, inletb, gaugeb, wall, wallB,
// warm, boil, boilB, steam, steamOut, puff, line, lineB, lineC, never, loop, door, sweep, coal.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { Hit, hitFrames, q, Shot, SignBoard, STEEL as STEELBG, useBeat, Words, type Anchor } from "./kit";
import { COLD, Dial, flowPts, HOT, Pipe, Vessel, pct, MET, Tint } from "./reactor";

const S = 0.9;
const SG: V3 = [9.5, 0, 0];
const HOTP: V3[] = [[3.06, 4.9, 0], [6.6, 4.9, 0], [6.6, 1.0, 0], [8.6, 1.0, 0]];
const COLDP: V3[] = [[10.4, 1.0, 0.9], [10.4, 0.5, 2.2], [5, 0.5, 2.2], [1.4, 0.8, 1.6]];
const STEAMP: V3[] = [[SG[0], 11.2, 0], [SG[0], 12.2, 0], [19, 12.2, 0]];
const NT = 5;

const Loops: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has, fig } = b;
  const PWR = pct(fig.pwr);
  const on = (n: string) => has(n) && f >= at(n);
  const prim = Math.max(k("primary", 20), k("primaryB", 20), k("hot", 20), k("loop", 20), 0.25);
  const hotFlow = Math.max(k("hot", 20), k("hotB", 20) * 1.3, k("run", 16) * 1.2, k("primary", 20) * 0.7, k("sgin", 16), 0.3);
  const back = Math.max(k("back", 20), k("pump", 20) * 0.6, 0.25);
  const pump = has("pump") ? k("pump", 16) : 0.4;
  const sq = Math.max(k("squeeze", 16), 0);
  const press = has("pressure") ? Math.min(1, k("pressure", 24) + 0.2 * k("pressureB", 12)) : 0.7;
  const share = k("share", 30);
  const bubbleT = has("bubble") && on("bubble") ? f - at("bubble") : -1;
  const crush = Math.max(k("crush", 8), k("crushB", 8));
  const thermo = k("thermo", 30), kettle = k("kettle", 16);
  const noz = k("nozzle", 14);
  const bend = k("bend", 16);
  const sgLit = Math.max(k("sg", 20), k("sgin", 20));
  const sgCut = has("sgcut") ? k("sgcut", 24) : (has("tubes") || has("boil") || has("never") || has("steamOut") || has("second") || has("wall") ? 1 : has("sg") ? 0 : 1);
  const tubes = Math.max(k("tubes", 24), k("tubesB", 24), k("turn", 24), has("wall") || has("boil") || has("never") ? 1 : 0);
  const second = has("second") ? 0.6 * k("second", 30) + 0.4 * k("secondB", 30) : 1;
  const inlet = k("inletb", 20);
  const gauge2 = has("gaugeb") ? 0.3 * k("gaugeb", 20) : 0.3;
  const wallK = Math.max(k("wall", 16), k("wallB", 16));
  const warm = k("warm", 30);
  const boil = Math.max(k("boil", 20), k("boilB", 20) * 1.4, has("steam") || has("steamOut") || has("line") ? 0.8 : 0);
  const steamK = Math.max(k("steam", 20), k("steamOut", 20), k("puff", 10), has("line") || has("lineB") ? 1 : 0);
  const lineK = Math.max(k("line", 20), k("lineB", 20), k("lineC", 20), k("steamOut", 20) * 0.6);
  const never = k("never", 20);
  const loopT = has("loop") && on("loop") ? (f - at("loop")) / 50 : -1;
  const door = k("door", 24);
  const coal = k("coal", 20);
  const sweep = k("sweep", 30);
  const anchors: Record<string, Anchor> = {
    vessel: { look: [0, 3.6, 0.5], dir: [0.2, 0.2, 1], d: 11 },
    loops: { look: [7, 5, 0], dir: [0.15, 0.3, 1], d: 26 },
    pump: { look: [5, 0.8, 2.2], dir: [0.3, 0.35, 1], d: 6 },
    hotleg: { look: [5, 4, 0], dir: [0.2, 0.25, 1], d: 10 },
    sg: { look: [SG[0], 5.5, 0], dir: [0.25, 0.15, 1], d: 13 },
    tubes: { look: [SG[0], 4.2, 0.4], dir: [0.15, 0.1, 1], d: 6 },
    sgtop: { look: [SG[0], 10.4, 0], dir: [0.3, 0.2, 1], d: 9 },
    line: { look: [14, 11, 0], dir: [0.15, 0.2, 1], d: 14 },
  };
  const pos = (n: string): V3 => n === "share" ? [-6.4, 9.4, 0.6] : n === "sg" ? [SG[0] - 1.6, 12.6, 1.6] : anchors[n]?.look ?? [0, 4, 0];
  const signP: V3 = [-5.5, 11, -1];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="loops" backdrop={STEELBG} floor="reflect" bloom={1.15} fov={38}
      dust={{ c: [6, 5, 0], r0: 10, r1: 28, size: 0.07, color: "#cfe4ff" }}>
      <Focus at={anchors.sg!.look} range={8} />
      <directionalLight position={[-8, 14, 10]} intensity={1.3} />
      <pointLight position={[5, 7, 8]} intensity={1.4} distance={26} color="#e8f0ff" />
      <Hit f={f} hit={hitFrames(b)} amp={0.01}>
        {/* the vessel */}
        <group scale={S} rotation-y={0}>
          <Vessel f={f} cut={1} glowK={0.4 + 0.5 * Math.max(k("core", 16), prim * 0.5)} rods={0.35} flow={0.4 + 0.5 * prim} drives={1} />
        </group>
        {/* bubbles trying to form in the core water, crushed */}
        {bubbleT >= 0 && Array.from({ length: 10 }, (_, i) => {
          const g = Math.min(1, (bubbleT - i * 2) / 12) * (1 - crush);
          return g > 0.02 ? <mesh key={i} position={[-0.8 + (i % 5) * 0.4, 2 + Math.floor(i / 5) * 1.2, 1.4]} scale={[q(g), q(g * (1 - 0.7 * crush)), q(g)]} material={glow("#e8f6ff", 0.8)}><sphereGeometry args={[0.16, 10, 8]} /></mesh> : null;
        })}
        {/* the squeeze arrows */}
        {sq > 0.02 && Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; const r = 3.4 - 0.5 * sq * (0.8 + 0.2 * Math.sin(f * 0.3)); return <mesh key={i} position={[Math.cos(a) * r, 3.4, Math.sin(a) * r * 0.6 + 0.6]} rotation-z={a + Math.PI / 2} material={glow(TECH.amber, q(0.9 * sq))}><coneGeometry args={[0.25, 0.7, 12]} /></mesh>; })}
        {/* the pressurizer and its gauge */}
        <group position={[-4.2, 0, -0.6]}>
          <mesh position={[0, 4, 0]} material={mat("brushed", "#9aa3b2", MET)}><capsuleGeometry args={[0.8, 5.5, 8, 24]} /></mesh>
          <Pipe a={[0, 0.8, 0]} b={[-1.9, 0.8, 0.4]} r={0.15} />
          <Dial k={press} r={0.85} position={[0, 7.6, 0.9]} />
        </group>
        {/* the share board */}
        {share > 0.02 && (
          <group position={[-7.4, 8.2, 0]}>
            <mesh position={[0, 0, -0.1]} material={mat("glossy", "#141a26")}><boxGeometry args={[4.2, 2.4, 0.12]} /></mesh>
            <mesh position={[-1.8 + 1.8 * PWR * share, -0.6, 0]} material={glow(TECH.amber, 0.95)}><boxGeometry args={[3.6 * PWR * share + 0.01, 0.4, 0.06]} /></mesh>
            <mesh position={[0, -0.6, -0.02]} material={glow("#3a4252", 0.9)}><boxGeometry args={[3.6, 0.42, 0.04]} /></mesh>
          </group>
        )}
        {/* thermometer and ghost kettle */}
        {thermo > 0.02 && (
          <group position={[-2.6, 0.6, 2.4]}>
            <mesh position={[0, 2.6, 0]} material={glow("#dfe8f5", 0.15)}><cylinderGeometry args={[0.18, 0.18, 5.2, 16]} /></mesh>
            <mesh position={[0, 0.1 + 2.4 * thermo, 0]} material={glow(HOT, 1)}><cylinderGeometry args={[0.1, 0.1, 4.8 * thermo + 0.01, 12]} /></mesh>
            <mesh position={[0.4, 1.6, 0]} material={glow(TECH.white, 0.9)}><boxGeometry args={[0.5, 0.05, 0.05]} /></mesh>
          </group>
        )}
        {kettle > 0.02 && (
          <group position={[-4.2, 1.6, 2.8]} scale={q(kettle)}>
            <mesh material={glow("#bcd2ea", 0.2)}><sphereGeometry args={[0.7, 20, 14]} /></mesh>
            <mesh position={[0.8, 0.2, 0]} rotation-z={-0.8} material={glow("#bcd2ea", 0.2)}><cylinderGeometry args={[0.08, 0.14, 0.7, 10]} /></mesh>
            {Array.from({ length: 4 }, (_, i) => { const u = ((f * 0.02 + i / 4) % 1); return <mesh key={i} position={[1.2 + u * 0.6, 0.5 + u * 1.2, 0]} material={mat("clay", "#ffffff", { transparent: true, opacity: q(0.5 * (1 - u)) })}><sphereGeometry args={[0.15 + 0.2 * u, 10, 8]} /></mesh>; })}
          </group>
        )}
        {/* the hot pipe and its flow */}
        {HOTP.slice(1).map((pt, i) => <Pipe key={i} a={HOTP[i]!} b={pt} r={0.5} m={mat("brushed", "#8d96a6", MET)} />)}
        {noz > 0.02 && <mesh position={[3.1, 4.9, 0]} rotation-z={Math.PI / 2} material={glow(HOT, q(0.6 * noz))}><torusGeometry args={[0.55, 0.06, 8, 32]} /></mesh>}
        {flowPts(HOTP, f, 18, 0.014 + 0.012 * hotFlow).map((pt, i) => <mesh key={i} position={[pt[0], pt[1], pt[2] + 0.55]} material={glow(HOT, q(Math.min(1, hotFlow)))}><sphereGeometry args={[0.13 + 0.05 * k("hotB", 20), 8, 6]} /></mesh>)}
        {bend > 0.02 && <mesh position={[6.6, 4.9, 0.6]} material={glow(HOT, q(0.6 * bend))}><sphereGeometry args={[0.6, 16, 12]} /></mesh>}
        {/* the cold return pipe and pump */}
        {COLDP.slice(1).map((pt, i) => <Pipe key={i} a={COLDP[i]!} b={pt} r={0.42} m={mat("brushed", "#8d96a6", MET)} />)}
        {flowPts(COLDP, f, 14, 0.016).map((pt, i) => <mesh key={i} position={[pt[0], pt[1] + 0.45, pt[2]]} material={glow(COLD, q(Math.min(1, back)))}><sphereGeometry args={[0.12, 8, 6]} /></mesh>)}
        <group position={[5, 0.5, 2.2]}>
          <mesh material={mat("brushed", "#6f7888", MET)}><cylinderGeometry args={[0.9, 0.9, 1.6, 24]} /></mesh>
          <group position={[0, 1, 0]} rotation-y={f * (0.05 + 0.4 * pump)}>{[0, 1, 2].map((j) => <mesh key={j} rotation-y={(j * Math.PI) / 3} material={mat("brushed", "#c9d0db", MET)}><boxGeometry args={[1.6, 0.1, 0.22]} /></mesh>)}</group>
        </group>
        {/* the loop's ring of light */}
        {loopT >= 0 && loopT <= 1.2 && <mesh position={flowPts([...HOTP, [SG[0], 4.8, 0], ...COLDP], loopT * 50, 1, 0.02)[0]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.45, 14, 10]} /></mesh>}
        {/* the steam generator */}
        <group position={SG}>
          <mesh position={[0, 5.8, 0]} material={mat("brushed", "#8d96a6", { ...MET, side: 2, emissive: "#2a4a6a", emissiveIntensity: q(0.4 * sgLit) })}>
            <cylinderGeometry args={[1.8, 1.8, 10.4, 48, 1, true, (Math.PI / 2) * sgCut * 0.0 + 1.2 * sgCut, Math.PI * 2 - 2.4 * sgCut]} />
          </mesh>
          <mesh position={[0, 0.6, 0]} material={mat("brushed", "#7d8696", MET)}><sphereGeometry args={[1.8, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
          <mesh position={[0, 11, 0]} material={mat("brushed", "#9aa3b2", MET)}><sphereGeometry args={[1.8, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          {/* the second water around the tubes */}
          {second > 0.02 && <mesh position={[0, 0.9 + 3.6 * second, 0]} ><cylinderGeometry args={[1.7, 1.7, 7.2 * second, 40]} /><Tint c={warm > 0.3 ? "#6fa8e0" : "#2f7fc0"} o={0.25 + 0.08 * warm} /></mesh>}
          {inlet > 0.02 && flowPts([[3.4, 6.8, 0], [1.7, 6.8, 0]], f, 6, 0.03).map((pt, i) => <mesh key={i} position={pt} material={glow(COLD, q(inlet))}><sphereGeometry args={[0.12, 8, 6]} /></mesh>)}
          {inlet > 0.02 && <Pipe a={[1.7, 6.8, 0]} b={[3.6, 6.8, 0]} r={0.25} />}
          {/* the U-tubes */}
          {Array.from({ length: NT }, (_, i) => {
            const w = 0.25 + i * 0.22, top = 4.6 + i * 0.45;
            const path: V3[] = [[-w, 1.0, 0.4], [-w, top, 0.4], [0, top + w, 0.4], [w, top, 0.4], [w, 1.0, 0.4]];
            const lit = q(0.35 + 0.65 * tubes);
            return (
              <group key={i}>
                <mesh position={[-w, (1 + top) / 2, 0.4]} material={mat("brushed", "#c8a27a", { ...MET, emissive: HOT, emissiveIntensity: q(0.3 * lit + 0.6 * wallK) })}><cylinderGeometry args={[0.07, 0.07, top - 1, 10]} /></mesh>
                <mesh position={[w, (1 + top) / 2, 0.4]} material={mat("brushed", "#c8a27a", { ...MET, emissive: HOT, emissiveIntensity: q(0.2 * lit + 0.5 * wallK) })}><cylinderGeometry args={[0.07, 0.07, top - 1, 10]} /></mesh>
                <mesh position={[0, top, 0.4]} material={mat("brushed", "#c8a27a", { ...MET, emissive: HOT, emissiveIntensity: q(0.3 * lit) })}><torusGeometry args={[w, 0.07, 8, 24, Math.PI]} /></mesh>
                {tubes > 0.02 && flowPts(path, f + i * 7, 6, 0.02).map((pt, j) => <mesh key={j} position={[pt[0], pt[1], pt[2] + 0.09]} material={glow(HOT, q(tubes))}><sphereGeometry args={[0.07, 8, 6]} /></mesh>)}
              </group>
            );
          })}
          {/* heat crossing the walls */}
          {wallK > 0.02 && Array.from({ length: 8 }, (_, i) => { const u = ((f * 0.03 + i / 8) % 1); return <mesh key={i} position={[(i % 2 ? 1 : -1) * (0.4 + u * 0.9), 2 + (i % 4) * 0.9, 0.5]} material={glow(HOT, q(0.7 * wallK * (1 - u)))}><torusGeometry args={[0.12 + 0.2 * u, 0.02, 6, 16]} /></mesh>; })}
          {/* boiling and steam */}
          {boil > 0.02 && Array.from({ length: 26 }, (_, i) => { const u = ((f * (0.015 + 0.01 * boil) + i / 26) % 1); return <mesh key={i} position={[Math.sin(i * 2.4) * 1.3, 1.4 + u * 6.4, Math.cos(i * 1.7) * 0.6 + 0.4]} material={glow("#eaf6ff", q(0.8 * boil))}><sphereGeometry args={[0.08 + 0.1 * u, 8, 6]} /></mesh>; })}
          {steamK > 0.02 && Array.from({ length: 10 }, (_, i) => { const u = ((f * 0.01 + i / 10) % 1); return <mesh key={i} position={[Math.sin(i * 1.9) * 0.9, 8.6 + u * 2.2, 0.3]} material={mat("clay", "#ffffff", { transparent: true, opacity: q(0.5 * steamK * (1 - u * 0.6)), depthWrite: false })}><sphereGeometry args={[0.45 + 0.3 * u, 14, 10]} /></mesh>; })}
          <Dial k={gauge2} r={0.6} position={[-2.4, 8.8, 0.6]} color={TECH.cyan} />
        </group>
        {/* the steam line, the far wall, its door */}
        {STEAMP.slice(1).map((pt, i) => <Pipe key={i} a={STEAMP[i]!} b={pt} r={0.4} m={mat("brushed", "#8d96a6", MET)} />)}
        {lineK > 0.02 && flowPts(STEAMP, f, 12, 0.02 + 0.01 * k("lineB", 20)).map((pt, i) => <mesh key={i} position={[pt[0], pt[1], pt[2] + 0.45]} material={mat("clay", "#ffffff", { transparent: true, opacity: q(0.75 * lineK), depthWrite: false })}><sphereGeometry args={[0.3 + 0.2 * sweep, 10, 8]} /></mesh>)}
        <mesh position={[18, 7, -1]} material={mat("clay", "#2c323c")}><boxGeometry args={[0.6, 14, 8]} /></mesh>
        <mesh position={[17.65, 12.2, 2.4 * door]} material={mat("brushed", "#5a6270", MET)}><boxGeometry args={[0.1, 1.6, 1.8]} /></mesh>
        {door > 0.02 && <mesh position={[17.6, 12.2, 0]} material={glow("#ffe7c0", q(0.6 * door))}><boxGeometry args={[0.05, 1.5, 1.6]} /></mesh>}
        {coal > 0.02 && <mesh position={[14, 4 * coal, -4]} material={mat("clay", "#6b5f58", { transparent: true, opacity: q(0.5 * coal) })}><cylinderGeometry args={[0.7, 1, 8 * coal, 24]} /></mesh>}
        {/* the two waters in their own colours */}
        {never > 0.02 && <mesh position={[SG[0], 4.2, 0.45]} ><boxGeometry args={[2.4, 4.4, 0.02]} /><Tint c="#ffffff" o={0.12 * never * (0.6 + 0.4 * Math.sin(f * 0.2))} /></mesh>}
      </Hit>
      <SignBoard b={b} at={signP} w={3.4} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} figH={() => 0.6} />
    </Shot>
  );
};
export default Loops;
