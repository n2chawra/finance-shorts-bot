// Race: the column of sky between one GPS satellite and the street (heights not to scale): the satellite at the top,
// the charged upper air and the damp lower air as two glowing bands, the café table and the phone at the bottom, a
// dial that compares the time the message was sent with the time it arrived, the distance ruler and the bubble.
// Actions (params.moments `do`): launch, fall, trail, scale, air, arrive, phoneclock, stamp, phonewait, slowmo, open,
// tags, align, gap, measure, multiply, ruler, lock, ticks, pick, swing, arc, ring, bubble, grow, turn, ghosts, skin,
// earth, earthcmp, others, shrink, dotphone, errbar, small, lockbar, pulsebar, errphone, compare, extra, low, skyopen,
// slowpass, iono, tropo, slowB, lag, longruler. Figures from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, Label3D, mat, rnd, TECH, type V3 } from "../../three/index";
import { Beam, Dots, Hit, hitFrames, lerpV, NIGHT, q, Ripples, Shot, SignBoard, Stars, useBeat, Words, type Anchor } from "./kit";
import { BLUE, Bubble, ClockFace, Earth, GpsSat, Packet, Phone, RED, Ruler } from "./gps";

const SAT: V3 = [0, 40, 0];
const ANT: V3 = [0, 38, 0];
const PH: V3 = [0, 4.4, 0.1];
const L = ANT[1] - PH[1];
const IONO = [24, 29] as const;
const TROPO = [5, 10] as const;
const DIAL: V3 = [3.4, 6.6, 0.6];

const Race: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  // ---- the packet's fall, stepped frame by frame so it can slow in the air and in slow motion
  const start0 = has("launch") ? at("launch") : has("fall") ? at("fall") : Infinity;
  // in the air beat the packets keep coming, one every 3 s, so one is always crossing the layers
  const start = has("slowpass") && !has("arrive") && f > start0 ? start0 + Math.floor((f - start0) / 90) * 90 : start0;
  let u = -1;
  if (f >= start) {
    u = 0;
    for (let t = start; t < f && u < 1; t++) {
      const y = ANT[1] - u * L;
      let rate = 1 / 34;
      if (has("slowmo") && t >= at("slowmo") && u > 0.3 && u < 0.7) rate = 1 / 260;
      if (has("slowpass") && t >= at("slowpass") && y < IONO[1] && y > IONO[0]) rate = 1 / 120;
      if (has("slowB") && t >= at("slowB") && y < TROPO[1] && y > TROPO[0]) rate = 1 / 120;
      u += rate;
    }
    if (has("arrive")) u = f >= at("arrive") ? 1 : Math.min(u, 0.96);
  }
  const pkt = u >= 0 && u < 1 ? lerpV(ANT, PH, u) : null;
  const lagU = f >= start && has("lag") ? Math.min(1, (f - start) / 30) : -1;
  const arrived = has("arrive") && on("arrive");
  const flash = arrived ? Math.max(0, 1 - since("arrive") / 14) : 0;
  const trail = Math.max(k("trail", 14), has("launch") || has("fall") ? 0.35 : 0);
  const scaleK = has("scale");
  const air = Math.max(k("air", 14), has("slowpass") || has("iono") || has("tropo") ? 0.6 : 0, 0.25);
  const iono = has("iono") && on("iono") ? since("iono") : -1;
  const tropo = k("tropo", 20);
  // ---- clock and dial
  const phClock = Math.max(k("phoneclock", 10), k("phonewait", 10));
  const stamp = k("stamp", 10);
  const tags = Math.max(k("tags", 16), k("open", 16));
  const align = k("align", 16);
  const gapK = k("gap", 16);
  const aSent = 0.6, aArr = 0.6 + 0.9 * align + (has("gap") ? 0.9 * (1 - align) * 0 : 0);
  // ---- the ruler and the bubble
  const mult = k("multiply", 20);
  const rulerK = Math.max(k("ruler", 24), has("swing") || has("arc") || has("ring") ? 1 : 0, has("errbar") || has("extra") ? 1 : 0, mult * 0.25);
  const lockK = Math.max(k("lock", 10), k("lockbar", 10));
  const swing = k("swing", 22);
  const th = -1.25 * swing;
  const tip: V3 = [SAT[0] + Math.sin(th) * L, ANT[1] - Math.cos(th) * L, 0];
  const arcK = k("arc", 30), ringK = k("ring", 18);
  const bubK = Math.max(k("bubble", 20), has("ghosts") || has("earth") || has("others") ? 1 : 0);
  const grow = has("grow") ? 0.75 + 0.25 * k("grow", 20) : 1;
  const turn = has("turn") && on("turn") ? (f - at("turn")) * 0.01 : 0;
  const ghosts = k("ghosts", 20);
  const shrinkN = has("shrink") && on("shrink") ? Math.floor((f - at("shrink")) / 3) : 0;
  const earthK = k("earth", 30);
  const others = k("others", 16);
  const longK = k("longruler", 20);
  const errbar = k("errbar", 14), extra = k("extra", 24), errphone = k("errphone", 16);
  const pulsebar = has("pulsebar") && on("pulsebar") ? Math.max(0, 1 - since("pulsebar") / 14) : 0;
  const haze = has("skyopen") ? 1 - k("skyopen", 30) : 0.6;
  const anchors: Record<string, Anchor> = {
    top: { look: [0, 36.5, 0], dir: [0.5, 0.1, 1], d: 11 },
    mid: { look: [0, 21, 0], dir: [0.55, 0.12, 1], d: 40 },
    bottom: { look: [0.8, 3.6, 0], dir: [0.3, 0.18, 1], d: 9 },
    whole: { look: [0, 21, 0], dir: [0.6, 0.08, 1], d: 30 },
    tags: { look: [1.8, 5.4, 0.4], dir: [0.12, 0.05, 1], d: 7.5 },
    sphere: { look: [0, 36, 0], dir: [0.4, 0.15, 1], d: 48 },
    skinpt: { look: [0, 9, 0], dir: [0.45, 0.25, 1], d: 18 },
    earthcmp: { look: [24, 30, -10], dir: [0.1, 0.1, 1], d: 56 },
    errbar: { look: [0, 33, 0], dir: [0.45, 0.1, 1], d: 10 },
    air: { look: [0, 15, 0], dir: [0.55, 0.1, 1], d: 22 },
    iono: { look: [0, 19, 0], dir: [0.5, 0.1, 1], d: 36 },
  };
  const pos = (n: string): V3 => n === "errbar" ? [1.8, 35.5, 0.6] : n === "errphone" ? [2.6, 2.4, 1.8] : anchors[n]?.look ?? [0, 0, 0];
  const signP: V3 = [-4.6, 39.2, 1.6];
  const ghostPts: V3[] = Array.from({ length: 16 }, (_, i): V3 => {
    const a = (i / 16) * Math.PI * 2 + turn, e = (rnd("gp", i) - 0.5) * 2.2;
    const r = L * grow;
    return [SAT[0] + r * Math.cos(e) * Math.sin(a), SAT[1] - r * Math.cos(e) * Math.cos(a) * 0.95, r * Math.sin(e) * 0.8];
  }).filter((_, i) => i >= shrinkN);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="race" backdrop={NIGHT} floor="reflect" bloom={1.2} light={0.85} fov={40}
      dust={{ c: [0, 20, 0], r0: 6, r1: 40, size: 0.1, color: "#a9c8ff" }}>
      <Stars f={f} n={120} r={110} bright={0.55} seed="racesky" />
      {/* the street at the bottom: pavement, table, phone */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0]} material={mat("clay", "#20242d", { roughness: 0.8 })}><circleGeometry args={[14, 48]} /></mesh>
      <mesh position={[0, 1.2, 0]} material={mat("brushed", "#3b3f48")}><cylinderGeometry args={[2.0, 2.0, 0.1, 40]} /></mesh>
      <mesh position={[0, 0.6, 0]} material={mat("brushed", "#2b2f37")}><cylinderGeometry args={[0.12, 0.16, 1.2, 10]} /></mesh>
      <Block size={[0.9, 0.12, 0.7]} radius={0.04} material={mat("brushed", "#30343c")} position={[0, 1.31, 0.1]} />
      <Hit f={f} hit={hitFrames(b)} position={[0, 2.85, 0]}><group rotation-x={-0.14}>
        <Phone screen={0.6 + 0.4 * Math.max(phClock, flash)} dotOn={k("dotphone", 10)} acc={0.3} send={0} bars={0.4 + 0.6 * flash} />
      </group></Hit>
      {flash > 0.02 && <mesh position={PH} material={glow("#ffffff", q(flash))}><sphereGeometry args={[0.9, 14, 10]} /></mesh>}
      {arrived && <Ripples f={f} start={at("arrive")} n={3} reach={2} period={24} color={TECH.cyan} upright position={PH} />}
      {/* the phone's clock readout and the arrival stamp */}
      {phClock > 0.02 && <ClockFace r={0.55} position={[-1.9, 4.2, 0.5]} a={f * 0.12} lit={phClock} rim={TECH.cyan} scale={q(phClock)} />}
      {stamp > 0.02 && <mesh position={[0.55, 4.6, 0.3]} rotation-z={0.2} material={glow(TECH.cyan, q(0.9 * stamp))}><boxGeometry args={[0.7 * stamp, 0.28, 0.04]} /></mesh>}
      {/* the dial that compares sent and arrival times */}
      {tags > 0.02 && (
        <group position={DIAL} scale={q(tags)}>
          <ClockFace r={1.05} a={aArr} a2={aSent} wedge={gapK * 0.9 * align} rim={TECH.lime} />
          <mesh position={[-1.45, 0.85, 0]} material={glow(TECH.amber, 0.9)}><boxGeometry args={[0.5, 0.16, 0.03]} /></mesh>
          <mesh position={[1.45, 0.85, 0]} material={glow(TECH.cyan, 0.9)}><boxGeometry args={[0.5, 0.16, 0.03]} /></mesh>
          {has("measure") && Array.from({ length: Math.floor(6 * k("measure", 24)) }, (_, i) => <mesh key={i} position={[Math.sin(aSent + 0.15 * (i + 1)) * 1.2, Math.cos(aSent + 0.15 * (i + 1)) * 1.2, 0.05]} material={glow(TECH.lime, 0.95)}><sphereGeometry args={[0.06, 8, 6]} /></mesh>)}
        </group>
      )}
      {mult > 0.02 && mult < 1 && <mesh position={lerpV(DIAL, PH, mult)} material={glow("#ffffff", 1)}><sphereGeometry args={[0.3, 10, 8]} /></mesh>}
      {/* the two bands of air */}
      <mesh position={[0, (IONO[0] + IONO[1]) / 2, 0]} material={mat("white", "#9a7bff", { emissive: "#9a7bff", emissiveIntensity: 0.6, transparent: true, opacity: q(0.2 * air + (iono >= 0 ? 0.06 * (0.5 + 0.5 * Math.sin(iono * 0.7)) : 0), 50), depthWrite: false })}><cylinderGeometry args={[16, 16, IONO[1] - IONO[0], 48, 1, true]} /></mesh>
      {iono >= 0 && Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[(rnd("sp", i + (Math.floor(iono / 4) % 5) * 10) - 0.5) * 14, IONO[0] + rnd("sp", i + 50) * 5, (rnd("sp", i + 90) - 0.5) * 6]} material={glow("#d6c8ff", 0.9)}><sphereGeometry args={[0.12, 8, 6]} /></mesh>)}
      <mesh position={[0, (TROPO[0] + TROPO[1]) / 2, 0]} material={mat("white", "#bfe0ff", { emissive: "#bfe0ff", emissiveIntensity: 0.4, transparent: true, opacity: q(0.14 * air + 0.12 * tropo, 50), depthWrite: false })}><cylinderGeometry args={[16, 16, TROPO[1] - TROPO[0], 48, 1, true]} /></mesh>
      {tropo > 0.02 && Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[(rnd("mi", i) - 0.5) * 16 + Math.sin(f * 0.01 + i) * 0.6, TROPO[0] + rnd("mi", i + 20) * 5, (rnd("mi", i + 40) - 0.5) * 8]} material={mat("white", "#dfeeff", { transparent: true, opacity: q(0.18 * tropo), depthWrite: false })}><sphereGeometry args={[1.2 + rnd("mi", i + 60), 12, 8]} /></mesh>)}
      {haze > 0.02 && <mesh position={[0, 44, -10]} material={mat("white", "#5c6a8a", { transparent: true, opacity: q(0.25 * haze), depthWrite: false })}><planeGeometry args={[80, 20]} /></mesh>}
      {/* height ticks up the column */}
      {Array.from({ length: 9 }, (_, i) => {
        const y = PH[1] + ((i + 1) / 10) * L;
        const lit = scaleK && on("scale") ? (pkt && pkt[1] <= y ? 1 : f - at("scale") > (i + 1) * 4 ? 0.8 : 0.15) : 0.15;
        return <mesh key={i} position={[-2.6, y, 0]} material={glow(TECH.white, q(lit))}><boxGeometry args={[3.2, 0.25, 0.25]} /></mesh>;
      })}
      {/* the satellite and the others */}
      <group position={SAT}>
        <GpsSat scale={3} antenna={0.5 + 0.5 * k("launch", 8)} rotation-y={0.4} />
        <mesh material={glow(TECH.amber, q(0.4 * k("pick", 10)))}><sphereGeometry args={[2.4, 16, 12]} /></mesh>
      </group>
      {others > 0.02 && [[-26, 34, -12], [24, 36, -18], [-12, 46, -26]].map((o, i) => (
        <group key={i} position={o as V3} scale={q(others)}><GpsSat scale={1.3} rotation-y={i} /><mesh material={glow("#dfeaff", 0.35)}><sphereGeometry args={[1.8, 12, 8]} /></mesh></group>
      ))}
      {/* the packet and its trail; the ghost packet that never slowed */}
      {pkt && <Packet position={pkt} scale={2.4} rotation-y={0.4} />}
      {pkt && <mesh position={pkt} material={glow("#ffffff", 0.5)}><sphereGeometry args={[1.6, 14, 10]} /></mesh>}
      {pkt && trail > 0.02 && <Beam a={ANT} b={pkt} r={0.22} color={TECH.cyan} o={q(0.7 * trail)} />}
      {has("trail") && !pkt && on("trail") && <Beam a={ANT} b={PH} r={0.22} color={TECH.cyan} o={q(0.7 * Math.max(0, 1 - since("trail") / 40))} />}
      {lagU >= 0 && lagU < 1 && <mesh position={lerpV(ANT, PH, lagU)} material={glow("#ffffff", 0.45)}><boxGeometry args={[2.6, 1.5, 0.3]} /></mesh>}
      {lagU >= 1 && <Ripples f={f} start={start + 30} n={2} reach={1.4} period={24} color={TECH.white} upright position={PH} />}
      {/* the delay bracket at the phone (stretched by the slow air) */}
      {has("gap") && (has("slowpass") || has("lag")) && <Beam a={[1.4, PH[1], 0.6]} b={[1.4, PH[1] + 0.8 + 2.6 * gapK, 0.6]} r={0.09} color={TECH.lime} o={q(gapK)} />}
      {/* the distance ruler, swinging round the satellite, the circle and the bubble */}
      {rulerK > 0.02 && !has("longruler") && <Ruler a={ANT} b={swing > 0 ? tip : PH} k={rulerK} color={TECH.amber} r={0.3} ticks={has("ticks") || has("measure") ? Math.round(14 * Math.max(k("ticks", 20), k("measure", 20))) + 1 : 10} />}
      {lockK > 0.02 && [ANT, PH].map((e, i) => <mesh key={i} position={e} rotation-x={Math.PI / 2} material={glow(TECH.lime, q(lockK))}><torusGeometry args={[0.7, 0.07, 8, 28]} /></mesh>)}
      {arcK > 0.02 && <Dots pts={Array.from({ length: 40 }, (_, i) => { const a = -1.25 - (i / 39) * (Math.PI * 2 - 1.25) * arcK; return [Math.sin(a) * L, ANT[1] - Math.cos(a) * L, 0] as V3; })} color={TECH.amber} size={0.45} o={0.9} />}
      {ringK > 0.02 && <mesh position={ANT} material={glow(TECH.amber, q(0.85 * ringK))}><torusGeometry args={[L, 0.12, 8, 160]} /></mesh>}
      {bubK > 0.02 && <Bubble r={L * grow} position={ANT} rotation-y={turn} o={bubK} color={TECH.cyan} thick={6} />}
      {ghosts > 0.02 && ghostPts.map((g, i) => <group key={i} position={g} scale={q(ghosts) * 1.2}><Block size={[0.9, 1.7, 0.1]} radius={0.08} material={mat("glossy", "#1b1f28")} /><mesh position={[0, 0, 0.06]} material={glow(BLUE, 0.5)}><planeGeometry args={[0.75, 1.5]} /></mesh></group>)}
      {has("skin") && <mesh position={[PH[0], PH[1] - 0.3, PH[2]]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, q(0.8 * k("skin", 14)))}><ringGeometry args={[1.8, 2.4, 40]} /></mesh>}
      {earthK > 0.02 && <Earth R={L * 6371 / 20200} position={[30 + 70 * (1 - earthK), 30, -14]} spin={f * 0.002} lights={0.3} />}
      {/* the error: the satellite's small share, the phone's wider circle, the extra added near the ground */}
      {errbar > 0.02 && <Beam a={ANT} b={[ANT[0], ANT[1] - 2.2 * errbar, ANT[2]]} r={0.28 + 0.1 * pulsebar} color={TECH.lime} o={0.95} />}
      {errphone > 0.02 && <mesh position={[PH[0], 1.3, PH[2]]} rotation-x={-Math.PI / 2} material={glow(RED, q(0.75 * errphone))}><ringGeometry args={[3.0 * errphone, 3.2 * errphone, 48]} /></mesh>}
      {extra > 0.02 && <Beam a={[PH[0], PH[1] + 0.2, PH[2]]} b={[PH[0], PH[1] + 0.2 + 8 * extra, PH[2]]} r={0.3} color={RED} o={q(0.85 + 0.15 * k("low", 10))} />}
      {has("low") && on("low") && <Ripples f={f} start={at("low")} n={2} reach={2.6} period={26} color={RED} position={[0, 1.4, 0]} />}
      {longK > 0.02 && <Ruler a={ANT} b={[0, PH[1] - 5.5, 0.1]} k={longK} color={TECH.amber} r={0.3} ticks={12} />}
      {longK > 0.6 && <mesh position={[0, PH[1] - 5.5 * longK, 0.1]} material={glow(RED, q(longK))}><sphereGeometry args={[0.5, 12, 8]} /></mesh>}
      {has("small") && <Beam a={[0.9, ANT[1], 0]} b={[0.9, PH[1], 0]} r={0.05} color={TECH.cyan} o={q(0.7 * k("small", 20))} />}
      {has("compare") && <Beam a={[3.6, 1.35, 1.6]} b={[3.6 + 2.2 * k("compare", 16), 1.35, 1.6]} r={0.22} color={TECH.lime} o={q(k("compare", 16))} />}
      {has("earthcmp") && earthK > 0.02 && <mesh position={[30, 30, -14]} material={glow(TECH.amber, q(0.35 * k("earthcmp", 14)))}><torusGeometry args={[L * 6371 / 20200 * 1.15, 0.25, 8, 64]} /></mesh>}
      {(has("air") || has("iono") || has("tropo") || has("slowpass")) && <Label3D at={[9, (IONO[0] + IONO[1]) / 2, 2]} offset={[0, 0, 0]} text="CHARGED UPPER AIR" start={0} px={40} color="#d6c8ff" align="left" />}
      {(has("air") || has("iono") || has("tropo") || has("slowpass")) && <Label3D at={[9, (TROPO[0] + TROPO[1]) / 2, 2]} offset={[0, 0, 0]} text="DAMP LOWER AIR" start={0} px={40} color="#dfeeff" align="left" />}
      <SignBoard b={b} at={signP} w={3.4} h={0.9} />
      <Words b={b} pos={pos} px={44} figH={(n) => (n === "errbar" ? 0.9 : 0.8)} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} />
    </Shot>
  );
};
export default Race;
