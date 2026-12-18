// Street: a city street corner at night. A café table on the pavement with the phone propped on it, its map open and
// the blue dot; a road behind it, the building across the road, glass towers on both sides, a café with a wifi box,
// a mobile mast on a tower roof, and GPS satellites high in the sky. Actions (params.moments `do`):
// open, close, streets, drop, ring, shrink, stride, zoomdot, names, wobble, slide, jump, pull, solve, redbub, lanes,
// up, hit, back, cross, mute, sats, drift, clocks, height, rays, raysB, msg, msgB, msgC, listen, packet, twin, waves,
// glow, cheap, tickfast, fourth, lineD, phonepulse, lit, towers, taller, slice, direct, block, echo, glint, arrive,
// pathlen, ruler, over, bubble, toobig, wifi, mast, hide. Figures from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { Beam, Dots, lerpV, NIGHT, q, Ripples, Shot, useBeat, Words, type Anchor, Hit, hitFrames, Cone } from "./kit";
import { BLUE, Bubble, ClockFace, Cross, GpsSat, groundTex, MAP, Packet, Phone, RED, Ruler, Tower, wavePts } from "./gps";

const P: V3 = [0, 4.35, 0.1];         // the phone's top, where signals land
const PHONE_AT: V3 = [0, 2.85, 0];
const SATS: V3[] = [[-14, 38, -40], [10, 42, -50], [24, 36, -30], [-28, 30, -26], [2, 44, -36]];
const B: V3 = [14, 22.8, -17.5];      // where satellite 2's direct line meets the right tower
const G: V3 = [-8, 16, -10];          // where its echo bounces off the left tower's glass
const ROUTER: V3 = [-4.85, 4, 1];
const MAST: V3 = [11, 30.5, -17.5];

const Street: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  // ---- the phone and its map
  const screen = has("close") ? (on("open") && at("open") > at("close") ? k("open", 10) : 1 - k("close", 10)) : has("open") ? Math.max(0.15, k("open", 10)) : 1;
  const mask = has("streets") ? 0.55 * (1 - k("streets", 18)) : 0;
  const dropK = has("drop") ? k("drop", 10) : has("close") ? 1 - k("close", 8) : 1;
  const fallY = has("drop") && on("drop") ? Math.max(0, 1 - since("drop") / 8) : 0;
  let dot = MAP.corner as [number, number];
  const slideK = k("slide", 18), jumpK = k("jump", 10), pullK = k("pull", 18);
  dot = [dot[0] + (MAP.across[0] - dot[0]) * slideK, dot[1] + (MAP.across[1] - dot[1]) * slideK];
  dot = [dot[0] + (MAP.opposite[0] - dot[0]) * jumpK, dot[1] + (MAP.opposite[1] - dot[1]) * jumpK];
  dot = [dot[0] + (MAP.corner[0] - dot[0]) * pullK, dot[1] + (MAP.corner[1] - dot[1]) * pullK];
  let acc = has("ring") ? 0.5 * k("ring", 14) : has("drop") ? 0 : 0.45;
  if (has("shrink")) acc = acc - (acc - (has("zoomdot") ? 0.02 : 0.12)) * k("shrink", 20);
  const shake = has("wobble") && on("wobble") ? Math.min(1, since("wobble") / 20) * (1 - slideK) : 0;
  const send = has("mute") ? 1 - k("mute", 8) : has("cross") ? 1 - k("cross", 8) : 0;
  const bars = 0.25 + 0.75 * Math.max(k("listen", 16), k("raysB", 16) * 0.6);
  const xray = Math.max(k("glow", 14), 0);
  const crystal = Math.max(k("cheap", 10), k("lineD", 10));
  const solve = since("solve");
  // ---- the sky
  const satsOn = has("sats") ? Math.max(0.25, k("sats", 14)) : 1;
  const drift = has("drift") && on("drift") ? (f - at("drift")) * 0.03 : 0;
  const sats = SATS.map((s, i): V3 => [s[0] + drift * (i % 2 ? 1 : -0.6), s[1], s[2]]);
  const slice = k("slice", 16);
  const satLit = (i: number) => satsOn * (slice > 0 && i !== 2 && i !== 4 ? 1 - 0.75 * slice : 1);
  const rays = Math.max(k("rays", 14), k("raysB", 14), has("msg") || has("listen") ? 0.6 : 0);
  const twin = k("twin", 14), waves = has("waves") && on("waves") ? since("waves") : 0;
  const pulsesAt = ["msg", "msgB", "msgC"].filter(has).map((n) => at(n));
  const repeat = has("msgC") && on("msgC");
  const pulses: V3[] = [];
  for (const s0 of pulsesAt) for (let j = 0; j < (repeat ? 4 : 1); j++) {
    const u = (f - s0 - j * 14) / 22;
    const uu = repeat && s0 === at("msgC") ? (((f - s0) / 22 + j / 4) % 1) : u;
    if (uu >= 0 && uu < 1) sats.forEach((s, i) => { if (satLit(i) > 0.3) pulses.push(lerpV(s, P, uu)); });
  }
  // the myth: a beam up from the phone, struck out
  const S0 = sats[1]!;
  const up = k("up", 18), crossK = k("cross", 10);
  const upEnd = lerpV(P, S0, up);
  const back = k("back", 14);
  // the city
  const towersLit = has("towers") ? 0.15 + 0.85 * k("towers", 30) : 0.55;
  const taller = 1 + 0.25 * k("taller", 30);
  const opp = Math.max(0.35, k("lit", 14));
  const directK = k("direct", 16), blockK = k("block", 8), echoK = k("echo", 24);
  const directEnd = lerpV(sats[2]!, P, Math.min(directK, has("block") ? 0.4167 + (directK - 0.4167) * (1 - blockK) : directK));
  const echoA = Math.min(1, echoK * 2), echoB = Math.max(0, echoK * 2 - 1);
  const glint = has("glint") && on("glint") ? Math.max(0, 1 - since("glint") / 18) : 0;
  const pathlen = k("pathlen", 16);
  const echoLen = Math.hypot(...(G.map((g, i) => g - sats[2]![i]!) as [number, number, number])) + Math.hypot(...(P.map((x, i) => x - G[i]!) as [number, number, number]));
  const dirV = P.map((x, i) => x - sats[2]![i]!) as V3;
  const dirL = Math.hypot(...dirV);
  const overEnd: V3 = [sats[2]![0] + (dirV[0] / dirL) * echoLen, sats[2]![1] + (dirV[1] / dirL) * echoLen, sats[2]![2] + (dirV[2] / dirL) * echoLen];
  const rulerK = k("ruler", 22), overK = k("over", 12);
  const bubK = k("bubble", 20), tooBig = k("toobig", 24);
  const bubR = dirL + (echoLen - dirL) * tooBig;
  const wifi = k("wifi", 10), mast = k("mast", 10), hide = k("hide", 40);
  const lanes = has("lanes") && on("lanes") ? Math.max(0, 1 - since("lanes") / 24) : 0;
  const tick = has("tickfast") && on("tickfast") ? since("tickfast") : 0;
  const steady = k("lineD", 12);
  const anchors: Record<string, Anchor> = {
    table: { look: [0, 2.4, 0], dir: [0.28, 0.22, 1], d: 8 },
    screen: { look: [0, 2.85, 0.1], dir: [0.1, 0.05, 1], d: 4.4 },
    sky: { look: [0, 30, -36], dir: [0.12, -0.6, 1], d: 46 },
    road: { look: [0, 1.5, -7], dir: [0.3, 0.55, 1], d: 15 },
    opp: { look: [-1, 7, -20], dir: [0.25, 0.15, 1], d: 24 },
    towers: { look: [0, 12, -14], dir: [0.12, 0.12, 1], d: 30 },
    glass: { look: [-4, 14, -8], dir: [0.7, 0.05, 1], d: 22 },
    street: { look: [0, 6, -10], dir: [0.45, 0.3, 1], d: 24 },
    cafe: { look: [-3, 3, 0], dir: [0.45, 0.18, 1], d: 11 },
    router: { look: [-4.6, 3.6, 1], dir: [0.7, 0.1, 1], d: 5 },
  };
  const pos = (n: string): V3 => n === "height" ? [10, 22, -50] : n === "sky" ? [-8, 36, -36] : anchors[n]?.look ?? [0, 3, 0];
  const figH = (n: string) => (n === "height" || n === "sky" ? 3.2 : 0.35);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="street" backdrop={NIGHT} floor="reflect" bloom={1.2} light={0.8}
      dust={{ c: [0, 8, -14], r0: 6, r1: 40, size: 0.08, color: "#9fc6ff" }} fog={{ color: "#04060e", near: 70, far: 220 }}>
      {/* pavement, road, lane marks */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0]}><planeGeometry args={[120, 120]} /><meshStandardMaterial map={groundTex("pave", "#262a33")} roughness={0.8} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, -8]} material={mat("clay", "#121520", { roughness: 0.6 })}><planeGeometry args={[120, 8]} /></mesh>
      {Array.from({ length: 14 }, (_, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[-39 + i * 6, 0.03, -8]} material={glow("#ffd27a", q(0.35 + 0.65 * lanes))}><planeGeometry args={[2.6, 0.22]} /></mesh>)}
      {/* street lamps */}
      {[-6, 6].map((x, i) => (
        <group key={i} position={[x, 0, -3.6]}>
          <mesh position={[0, 3.2, 0]} material={mat("brushed", "#2e333d")}><cylinderGeometry args={[0.08, 0.1, 6.4, 8]} /></mesh>
          <mesh position={[0, 6.4, 0]} material={glow("#ffd9a0", 0.95)}><sphereGeometry args={[0.32, 14, 10]} /></mesh>
          <pointLight position={[0, 6.2, 0.5]} intensity={2.2} distance={14} color="#ffcf90" />
        </group>
      ))}
      {/* the café, its awning and its wifi box */}
      <group position={[-8, 0, 0]}>
        <Block size={[6, 8, 6]} radius={0.1} material={mat("clay", "#3a2d26")} position={[0, 4, 0]} />
        <mesh position={[3.02, 2.2, 0]} rotation-y={Math.PI / 2} material={glow("#ffcf8a", 0.5)}><planeGeometry args={[4.4, 2.6]} /></mesh>
        <mesh position={[3.6, 4.0, 0]} rotation-z={-0.35} material={mat("clay", "#7a2a24")}><boxGeometry args={[1.6, 0.08, 5]} /></mesh>
      </group>
      <Block size={[0.3, 0.5, 0.7]} radius={0.04} material={mat("white", "#dfe3ea")} position={ROUTER} />
      <mesh position={[ROUTER[0] + 0.2, ROUTER[1] + 0.1, ROUTER[2]]} material={glow(TECH.lime, q(0.3 + 0.7 * wifi))}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
      {wifi > 0.02 && <Ripples f={f} start={at("wifi")} n={4} reach={4.2} period={26} color={TECH.lime} upright position={[ROUTER[0] + 0.3, ROUTER[1], ROUTER[2]]} rotation-y={Math.PI / 2} />}
      {/* the table and the phone on its stand */}
      <group>
        <mesh position={[0, 1.2, 0]} material={mat("brushed", "#3b3f48")}><cylinderGeometry args={[2.2, 2.2, 0.1, 40]} /></mesh>
        <mesh position={[0, 0.6, 0]} material={mat("brushed", "#2b2f37")}><cylinderGeometry args={[0.12, 0.16, 1.2, 10]} /></mesh>
        <mesh position={[0, 0.02, 0]} material={mat("brushed", "#2b2f37")}><cylinderGeometry args={[0.8, 0.8, 0.04, 24]} /></mesh>
        <mesh position={[-1.4, 1.42, 0.6]} material={mat("clay", "#e9e2d6")}><cylinderGeometry args={[0.28, 0.22, 0.42, 20]} /></mesh>
        <Block size={[0.9, 0.12, 0.7]} radius={0.04} material={mat("brushed", "#30343c")} position={[0, 1.31, 0.1]} />
      </group>
      <Hit f={f} hit={hitFrames(b)} position={PHONE_AT}>
        <group rotation-x={-0.14}>
          <Phone screen={screen} dot={dot} dotOn={dropK} acc={acc} send={send} bars={bars} xray={xray} crystal={crystal} shake={shake}
            names={k("names", 14)} zoom={1 + k("zoomdot", 16)} position={[0, 0, 0]} />
          {/* the map drawing itself on */}
          {mask > 0.02 && <mesh position={[0, 1.475 - 1.475 * mask, 0.08]} material={mat("glossy", "#10131c")}><planeGeometry args={[1.4, 2.95 * mask]} /></mesh>}
          {/* the dot falling onto the map */}
          {fallY > 0.02 && <mesh position={[dot[0] * 1.4, dot[1] * 2.95 + 1.2 * fallY, 0.3]} material={glow(BLUE, 1)}><sphereGeometry args={[0.1, 14, 10]} /></mesh>}
          {has("drop") && on("drop") && <Ripples f={f} start={at("drop") + 8} n={2} reach={0.5} period={30} color={BLUE} upright position={[dot[0] * 1.4, dot[1] * 2.95, 0.09]} />}
          {/* bubbles closing on the dot as the phone solves */}
          {solve >= 0 && solve < 36 && [0, 1, 2].map((i) => {
            const u = Math.min(1, solve / 30);
            return <mesh key={i} position={[dot[0] * 1.4 + (i - 1) * 0.25 * (1 - u), dot[1] * 2.95 + (i === 1 ? 0.2 : -0.1) * (1 - u), 0.09]} material={glow(TECH.cyan, q(0.8 * (1 - u * 0.6)))}><ringGeometry args={[0.6 - 0.45 * u, 0.62 - 0.45 * u, 40]} /></mesh>;
          })}
          {has("redbub") && <mesh position={[MAP.across[0] * 1.4 + 0.2, MAP.across[1] * 2.95, 0.09]} material={glow(RED, q(0.85 * k("redbub", 12)))}><ringGeometry args={[0.42, 0.46, 40]} /></mesh>}
          {has("stride") && [0, 1].map((i) => <mesh key={i} position={[dot[0] * 1.4 + (i ? 0.05 : -0.05), dot[1] * 2.95 + (i ? 0.05 : -0.04), 0.09]} rotation-z={0.3} material={glow("#ffffff", q(0.8 * k("stride", 10)))}><circleGeometry args={[0.018, 12]} /></mesh>)}
          {has("phonepulse") && on("phonepulse") && since("phonepulse") < 20 && <mesh position={[0, 1.6, 0.1]} material={glow("#bfe0ff", q(0.8 * (1 - since("phonepulse") / 20)))}><ringGeometry args={[0.85, 0.95, 4, 1, Math.PI / 4]} /></mesh>}
        </group>
      </Hit>
      {/* the tiny clock in the phone, steadied by the fourth satellite */}
      {(has("tickfast") || has("cheap")) && (
        <ClockFace r={0.45} position={[1.45, 3.6, 0.4]} a={tick * 0.3 + (1 - steady) * Math.sin(tick * 0.9) * 0.6} color={TECH.amber} rim={steady > 0.5 ? TECH.lime : TECH.amber} lit={0.5 + 0.5 * crystal} />
      )}
      {has("lineD") && <Beam a={sats[3]!} b={[1.45, 3.6, 0.4]} r={0.08} color={TECH.lime} o={q(0.85 * steady)} />}
      {/* the packet arriving */}
      {has("packet") && on("packet") && since("packet") < 26 && <Packet position={lerpV([0, 7, 0.6], [0, 4.2, 0.3], Math.min(1, since("packet") / 18))} scale={q(1 - 0.8 * Math.min(1, since("packet") / 22)) * 1.1} />}
      {/* the towers */}
      <Tower position={[-11, 0, -10]} w={6} h={30 * taller} d={6} lit={towersLit} seed="tl" flash={glint} />
      <Tower position={[-12, 0, -24]} w={7} h={34 * taller} d={7} lit={towersLit * 0.8} seed="tl2" />
      <Tower position={[11, 0, -17.5]} w={6} h={30 * taller} d={6} lit={towersLit} seed="tr" />
      <Tower position={[12, 0, -4]} w={5} h={18 * taller} d={5} lit={towersLit * 0.9} seed="tr2" />
      <Tower position={[-1, 0, -21]} w={8} h={16} d={5} lit={opp} seed="opp" tint="#5a6b88" />
      {/* the mobile mast on the right tower's roof */}
      <group position={[MAST[0], 30 * taller, MAST[2]]}>
        <mesh position={[0, 1.2, 0]} material={mat("brushed", "#6b7280")}><cylinderGeometry args={[0.1, 0.16, 2.4, 8]} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[Math.cos(i * 2.1) * 0.3, 2.2, Math.sin(i * 2.1) * 0.3]} material={glow(mast > 0.3 ? TECH.lime : "#9aa3b2", q(0.4 + 0.6 * mast))}><boxGeometry args={[0.18, 0.7, 0.08]} /></mesh>)}
        {mast > 0.02 && <Ripples f={f} start={at("mast")} n={4} reach={6} period={28} color={TECH.lime} upright position={[0, 2.2, 0]} />}
      </group>
      {/* the slice of sky left between the towers */}
      {slice > 0.02 && <Cone a={P} b={[6, 40, -34]} r={9} color={TECH.cyan} o={q(0.12 * slice)} />}
      {/* the satellites, their clocks, their lines down to the phone */}
      {sats.map((s, i) => (
        <group key={i} position={s}>
          <GpsSat scale={1.3} antenna={0.4 + 0.6 * rays} wings={1} rotation={[0, 0.4 + i, 0.1]} />
          <mesh material={glow(i === 3 && has("fourth") ? TECH.amber : "#dfeaff", q(0.35 * satLit(i) + (i === 1 ? 0.5 * k("hit", 10) : 0) + (i === 3 ? 0.6 * k("fourth", 10) : 0)))}><sphereGeometry args={[1.6, 14, 10]} /></mesh>
          {has("clocks") && <ClockFace r={1.6} position={[2.8, 1.6, 0]} a={f * 0.05 + i} lit={k("clocks", 12)} scale={q(k("clocks", 12))} />}
        </group>
      ))}
      {rays > 0.02 && sats.map((s, i) => satLit(i) > 0.3 && (twin > 0.02 ? (
        <group key={i}>
          <Dots pts={wavePts(s, P, 60, waves * 0.3, 0.5 * twin, 9)} color={BLUE} size={0.28} o={q(0.9 * twin)} />
          <Dots pts={wavePts(s, P, 60, waves * 0.22, 0.5 * twin, 6, [0, 0, 1])} color={TECH.amber} size={0.28} o={q(0.9 * twin)} />
        </group>
      ) : <Beam key={i} a={s} b={P} r={0.07} color={TECH.cyan} o={q(0.45 * rays * satLit(i))} />))}
      <Dots pts={pulses} color="#ffffff" size={0.6} o={1} />
      {has("listen") && on("listen") && <Ripples f={f} start={at("listen")} n={3} reach={1.6} period={22} color={TECH.cyan} upright position={P} />}
      {has("arrive") && on("arrive") && <Ripples f={f} start={at("arrive")} n={3} reach={1.6} period={22} color={TECH.amber} upright position={P} />}
      {/* the myth: a beam up, struck out */}
      {up > 0.02 && <Beam a={P} b={upEnd} r={0.12} color={TECH.amber} o={q(0.9 * (1 - crossK))} />}
      <Cross k={crossK} s={1.1} position={[0, 5.4, 0.6]} />
      {back > 0.02 && crossK < 0.5 && <Beam a={S0} b={lerpV(S0, P, back)} r={0.08} color={TECH.cyan} o={0.8} />}
      {/* the height of an orbit */}
      {has("height") && <Ruler a={[10, 0.1, -50]} b={sats[1]!} k={k("height", 24)} color={TECH.amber} r={0.18} ticks={10} />}
      {/* the blocked line and the echo */}
      {directK > 0.02 && <Beam a={sats[2]!} b={directEnd} r={0.12} color={blockK > 0.2 ? RED : TECH.cyan} o={0.85} />}
      {blockK > 0.02 && <mesh position={B} material={glow(RED, q(0.9 * (1 - 0.6 * blockK)))}><sphereGeometry args={[1.1 * blockK, 14, 10]} /></mesh>}
      {echoK > 0.02 && <Beam a={sats[2]!} b={lerpV(sats[2]!, G, echoA)} r={0.1 + 0.08 * pathlen} color={TECH.amber} o={0.9} />}
      {echoB > 0.02 && <Beam a={G} b={lerpV(G, P, echoB)} r={0.1 + 0.08 * pathlen} color={TECH.amber} o={0.9} />}
      {glint > 0.02 && <mesh position={G} material={glow("#ffffff", q(glint))}><sphereGeometry args={[1.4, 14, 10]} /></mesh>}
      {pathlen > 0.02 && <Beam a={sats[2]!} b={P} r={0.05} color="#ffffff" o={q(0.5 * pathlen)} />}
      {rulerK > 0.02 && <Ruler a={sats[2]!} b={overEnd} k={rulerK} color={TECH.amber} r={0.14} ticks={14} />}
      {overK > 0.02 && <mesh position={overEnd} material={glow(RED, q(overK))}><sphereGeometry args={[0.9, 14, 10]} /></mesh>}
      {bubK > 0.02 && <Bubble r={bubR} position={sats[2]!} o={0.9 * bubK} color={tooBig > 0.3 ? RED : TECH.cyan} thick={8} />}
      {/* clouds rolling over the slice of sky */}
      {hide > 0.02 && Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-40 + 60 * hide + i * 7, 33 + 3 * rnd("cld", i), -32 - 6 * rnd("cld", i + 4)]} material={mat("white", "#5b6478", { transparent: true, opacity: q(0.7 * hide), depthWrite: false })}><sphereGeometry args={[5 + 2 * rnd("cld", i + 8), 16, 12]} /></mesh>
      ))}
      <Words b={b} pos={pos} px={44} figH={figH} />
    </Shot>
  );
};
export default Street;
