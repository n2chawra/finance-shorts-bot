// Clocks: a workbench under a lamp. The phone, opened up (its back lifts off, its board and the tiny quartz clock
// crystal show); a satellite's clock cabinet (atomic clock cores, a rate dial on its front) with a small ground dish
// keeping it in step; a clock readout over each; a strip of street map along the bench where a ruler overshoots when
// the phone's clock slips; a row of four token slots (clock error, east-west, north-south, height) and a model of a
// fourth satellite; a ground clock and a satellite clock over a curved grid. Actions (params.moments `do`): atomic,
// ok, phone, phoneclock, drift, redclock, open, board, crystal, xray, vibrate, tick, beam, beamB, sliver, ruler,
// stretch, streets, towns, rulers, coreglow, sync, nocab, shrug, dish, tokens, qclock, glowq, qxyz, pin, xyz,
// tokensAll, three, satD, satglow, rulerD, dialon, tickfast, turnrate, twoclocks, diverge, lift, relgrid.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, Label3D, mat, TECH, type V3 } from "../../three/index";
import { Beam, Dots, Hit, hitFrames, lerpV, q, Ripples, Shot, SignBoard, useBeat, Words, WARM, type Anchor } from "./kit";
import { ClockFace, GpsSat, mapTexture, Phone, RED, Ruler } from "./gps";

const PHONE: V3 = [-3, 2.85, 0];
const CAB: V3 = [3, 2.05, 0];
const STRIP_Y = 1.08;
const TOK = (i: number): V3 => [-3 + i * 2, 6.2, 0.2];

const Clocks: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  const mapTex = React.useMemo(() => mapTexture("strip", 1), []);
  // the phone and its insides
  const open = k("open", 20);
  const xray = Math.max(open, k("xray", 14), k("board", 14) * 0.8, has("crystal") || has("vibrate") || has("nocab") ? 1 : 0, has("cheap") ? 1 : 0);
  const crystal = Math.max(k("crystal", 10), has("vibrate") ? 1 : 0, k("phone", 10) * 0.4);
  const vib = has("vibrate") && on("vibrate") ? Math.sin(f * 2.2) * 0.04 : 0;
  const phoneOn = Math.max(0.75, k("phone", 10));
  // the two clock readouts: the satellite's steady, the phone's drifting ahead
  const clocksOn = has("phoneclock") || has("drift") || has("redclock") || has("sliver") || has("atomic") || has("tick") || has("tickfast");
  const tSat = f * 0.05;
  const driftK = k("drift", 30);
  const tPhone = tSat + 0.7 * driftK + (has("drift") && on("drift") ? (f - at("drift")) * 0.004 : 0);
  const red = Math.max(k("redclock", 10), k("sliver", 10));
  const tickJ = has("tick") && on("tick") ? Math.floor((f - at("tick")) / 15) * 0.52 : 0;
  // the cabinet
  const atomic = Math.max(k("atomic", 12), has("coreglow") || has("dialon") || has("turnrate") || has("ok") || has("sync") ? 1 : 0, 0.3);
  const core = has("coreglow") && on("coreglow") ? 0.6 + 0.4 * Math.sin((f - at("coreglow")) * 0.35) : 0.5;
  const okK = k("ok", 12);
  const dialOn = k("dialon", 10), rate = k("turnrate", 16);
  const syncK = k("sync", 16), dishK = Math.max(k("dish", 16), syncK);
  const nocab = k("nocab", 24), shrug = k("shrug", 20);
  // the street strip and the ruler that overshoots
  const beamF = since("beam"), beamBF = since("beamB");
  const rulerK = Math.max(k("ruler", 16), k("stretch", 16) * 0.6);
  const streets = k("streets", 20), towns = k("towns", 24);
  const rulerEnd = -4 + 6 * rulerK + 2.5 * streets + 3.5 * towns;
  const fan = k("rulers", 20);
  // the tokens
  const tokens = Math.max(k("tokens", 14), has("tokensAll") || has("qclock") || has("three") || has("rulerD") ? 1 : 0);
  const qclock = Math.max(k("qclock", 12), has("tokensAll") || has("three") || has("rulerD") ? 1 : 0);
  const qxyz = Math.max(k("qxyz", 16), has("tokensAll") || has("three") || has("rulerD") ? 1 : 0);
  const glowQ = Math.max(k("glowq", 10), k("tokensAll", 10));
  const dropR = (i: number) => (has("rulers") ? k("rulers", 12, 0) * 0 + Math.max(0, Math.min(1, (f - at("rulers") - i * 8) / 10)) : 0);
  const three = k("three", 12), satD = k("satD", 24), rulerD = k("rulerD", 16), satglow = k("satglow", 10);
  const pinK = k("pin", 12), xyz = k("xyz", 16);
  // Einstein
  const two = k("twoclocks", 14), div = has("diverge") && on("diverge") ? (f - at("diverge")) * 0.01 : 0, lift = k("lift", 24), grid = k("relgrid", 24);
  const anchors: Record<string, Anchor> = {
    bench: { look: [0, 3.2, 0], dir: [0.15, 0.32, 1], d: 13.5 },
    phone: { look: [-3, 2.9, 0], dir: [0.22, 0.12, 1], d: 6.5 },
    crystal: { look: [-2.7, 2.35, 0.2], dir: [0.12, 0.08, 1], d: 3.2 },
    atomic: { look: [3, 2.6, 0], dir: [-0.18, 0.15, 1], d: 6.5 },
    road: { look: [1.2, 1.2, 1.7], dir: [0.12, 0.75, 1], d: 10 },
    tokens: { look: [0, 6.3, 0], dir: [0.05, 0.05, 1], d: 9.5 },
    sat4: { look: [4.6, 8.4, 0], dir: [0.3, 0.1, 1], d: 6.5 },
    dial: { look: [3, 2.2, 0.8], dir: [0.05, 0.05, 1], d: 4 },
    einstein: { look: [0, 6.2, 1.2], dir: [0.05, 0.12, 1], d: 9 },
  };
  const pos = (n: string): V3 => n === "tok0" ? [TOK(0)[0] - 0.2, TOK(0)[1] + 1.1, TOK(0)[2]] : anchors[n]?.look ?? [0, 3, 0];
  const signP: V3 = [-1.6, 4.0, 1.6];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="clocks" backdrop={WARM} floor="reflect" bloom={1.15} light={0.9}
      dust={{ c: [0, 3, 0], r0: 3, r1: 18, size: 0.05, color: "#ffd9a0" }}>
      {/* the bench and the lamp */}
      <Block size={[14, 0.3, 5]} radius={0.06} material={mat("clay", "#3a2a1e", { roughness: 0.65 })} position={[0, 0.85, 0]} />
      {[-6.6, 6.6].map((x) => <mesh key={x} position={[x, 0.35, 0]} material={mat("brushed", "#2b2f37")}><boxGeometry args={[0.2, 0.7, 4.6]} /></mesh>)}
      <pointLight position={[0, 7.5, 2]} intensity={3} distance={18} color="#ffd9a8" />
      <mesh position={[0, 7.8, 1]} material={glow("#ffe2b0", 0.9)}><sphereGeometry args={[0.3, 14, 10]} /></mesh>
      {/* the street strip */}
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[1, STRIP_Y, 1.7]}><planeGeometry args={[1.2, 10]} /><meshBasicMaterial map={mapTex} toneMapped={false} /></mesh>
      {beamF >= 0 && beamF < 30 && <mesh position={[-4 + 10 * Math.min(1, beamF / 8), STRIP_Y + 0.15, 1.7]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.16, 10, 8]} /></mesh>}
      {beamBF >= 0 && <Beam a={[-4, STRIP_Y + 0.12, 1.7]} b={[6, STRIP_Y + 0.12, 1.7]} r={0.04} color="#ffffff" o={q(Math.max(0, 1 - beamBF / 20))} />}
      {rulerK > 0.02 && <Ruler a={[-4, STRIP_Y + 0.2, 1.7]} b={[Math.min(9, rulerEnd), STRIP_Y + 0.2, 1.7]} k={1} color={streets > 0.3 ? RED : TECH.amber} r={0.06} ticks={10} />}
      {rulerK > 0.02 && <mesh position={[2, STRIP_Y + 0.05, 1.7]} material={glow(TECH.lime, 0.9)}><boxGeometry args={[0.08, 0.1, 1.2]} /></mesh>}
      {streets > 0.02 && [0, 1, 2].map((i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[2.6 + i * 0.8, STRIP_Y + 0.03, 1.7]} material={glow(RED, q(0.5 * streets))}><planeGeometry args={[0.6, 1.1]} /></mesh>)}
      {towns > 0.02 && [0, 1].map((i) => <mesh key={i} position={[6.8 + i * 1.3, STRIP_Y + 0.4, 1.7]} material={glow(RED, q(0.8 * towns))}><boxGeometry args={[0.7, 0.8 * towns, 0.7]} /></mesh>)}
      {fan > 0.02 && [-0.5, 0, 0.5].map((a, i) => <Beam key={i} a={[-3, 1.4, 0.8]} b={[-3 + Math.cos(a) * 7 * fan, 1.25, 0.8 + Math.sin(a) * 2 * fan]} r={0.04} color={RED} o={0.8} />)}
      {/* the phone, its back lifting off, its board and the crystal */}
      <Hit f={f} hit={hitFrames(b)} position={PHONE}><group rotation-x={-0.08}>
        <Phone screen={phoneOn} send={0} bars={0.4} dotOn={0} xray={xray} crystal={crystal} position={[vib, 0, 0]} />
        {has("open") && open < 0.98 && <group position={[-2.2 * open, 2.6 * open, 0.2 + 0.3 * open]} rotation-z={0.5 * open}>
          <Block size={[1.55, 3.15, 0.06]} radius={0.1} material={mat("brushed", "#7a8292", { transparent: true, opacity: q(1 - open) })} />
        </group>}
        {has("vibrate") && on("vibrate") && <Ripples f={f} start={at("vibrate")} n={2} reach={0.5} period={14} color={TECH.amber} upright position={[0.3, -0.5, 0.2]} />}
      </group></Hit>
      <Block size={[0.9, 0.12, 0.7]} radius={0.04} material={mat("brushed", "#30343c")} position={[PHONE[0], 1.06, 0.1]} />
      {/* the ghost cabinet that will not fit in the phone */}
      {nocab > 0.02 && <group position={lerpV(CAB, [PHONE[0], 2.6, 0.4], nocab * 0.8)}><mesh material={mat("white", RED, { emissive: RED, emissiveIntensity: 0.4, transparent: true, opacity: q(0.35 * (1 - shrug)), depthWrite: false })}><boxGeometry args={[2.2, 2.1, 1.5]} /></mesh></group>}
      {/* the satellite clock cabinet */}
      <group position={CAB}>
        <Block size={[2.2, 2.1, 1.4]} radius={0.06} material={mat("brushed", "#9aa3b2")} />
        {[-0.6, 0, 0.6].map((x, i) => <mesh key={i} position={[x, 0.35, 0.71]} rotation-x={Math.PI / 2} material={glow("#5fd0ff", q(atomic * core * (0.8 + 0.2 * Math.sin(f * 0.3 + i))))}><cylinderGeometry args={[0.22, 0.22, 0.04, 24]} /></mesh>)}
        <ClockFace r={0.38} position={[0, -0.45, 0.72]} a={0.2 + 0.08 * rate} lit={0.3 + 0.7 * dialOn} rim={dialOn > 0.5 ? TECH.lime : "#5a6070"} />
        {okK > 0.02 && <group position={[0.8, 0.9, 0.75]} scale={q(okK)}><mesh position={[-0.12, -0.05, 0]} rotation-z={0.8} material={glow(TECH.lime, 1)}><boxGeometry args={[0.28, 0.08, 0.04]} /></mesh><mesh position={[0.1, 0.05, 0]} rotation-z={-0.9} material={glow(TECH.lime, 1)}><boxGeometry args={[0.45, 0.08, 0.04]} /></mesh></group>}
      </group>
      {/* the little ground dish keeping it in step */}
      {dishK > 0.02 && (
        <group position={[6, 1, -0.6]} scale={q(dishK)}>
          <mesh position={[0, 0.3, 0]} material={mat("white", "#e7ebf2")}><cylinderGeometry args={[0.06, 0.1, 0.6, 8]} /></mesh>
          <mesh position={[0, 0.75, 0]} rotation={[0.2, 0, 0.9]} material={mat("white", "#e7ebf2", { side: 2 })}><sphereGeometry args={[0.45, 20, 10, 0, Math.PI * 2, 0, 1.1]} /></mesh>
        </group>
      )}
      {syncK > 0.02 && <Dots pts={Array.from({ length: 10 }, (_, i) => lerpV([5.7, 1.8, -0.6], [4.1, 2.6, 0], ((i / 10 + f * 0.03) % 1)))} color={TECH.lime} size={0.12} o={q(syncK)} />}
      {/* the clock readouts */}
      {clocksOn && (
        <group>
          <ClockFace r={0.75} position={[-3, 5.1, 0.3]} a={tPhone + tickJ} a2={red > 0.02 ? tSat : undefined} wedge={red > 0.02 ? (tPhone + tickJ - tSat) : 0} rim={red > 0.5 ? RED : TECH.amber} lit={0.4 + 0.6 * Math.max(k("phoneclock", 10), driftK)} />
          <ClockFace r={0.75} position={[3, 4.4, 0.3]} a={tSat} rim={TECH.cyan} lit={atomic} />
          {has("tickfast") && on("tickfast") && <Ripples f={f} start={at("tickfast")} n={2} reach={1} period={15} color={TECH.cyan} upright position={[3, 4.4, 0.35]} />}
        </group>
      )}
      {/* the four tokens */}
      {tokens > 0.02 && [0, 1, 2, 3].map((i) => (
        <group key={i} position={TOK(i)}>
          <mesh material={glow(TECH.white, q(0.5 * tokens))}><torusGeometry args={[0.7, 0.04, 6, 32]} /></mesh>
          {i === 0 && qclock > 0.02 && <group position={[0, 2 * (1 - qclock), 0.05]}><ClockFace r={0.55} a={f * 0.3} rim={TECH.amber} lit={0.4 + 0.6 * glowQ} />{glowQ > 0.02 && <mesh position={[0, 0, -0.05]} material={glow(TECH.amber, q(0.45 * glowQ))}><circleGeometry args={[0.68, 32]} /></mesh>}</group>}
          {i > 0 && qxyz > 0.02 && (
            <group position={[0, 2 * Math.max(0, 1 - qxyz * 3 + (i - 1) * 0.9), 0.05]} rotation-z={i === 1 ? Math.PI / 2 : i === 2 ? 0 : 0} rotation-x={i === 2 ? 0.9 : 0}>
              <Beam a={[0, -0.45, 0]} b={[0, 0.45, 0]} r={0.06} color={TECH.cyan} o={0.95} />
              <mesh position={[0, 0.5, 0]} material={glow(TECH.cyan, 0.95)}><coneGeometry args={[0.16, 0.3, 12]} /></mesh>
              {i !== 3 && <mesh position={[0, -0.5, 0]} rotation-z={Math.PI} material={glow(TECH.cyan, 0.95)}><coneGeometry args={[0.16, 0.3, 12]} /></mesh>}
            </group>
          )}
          {has("rulers") && dropR(i) > 0.02 && <Ruler a={[TOK(i)[0], 10, 0.2]} b={TOK(i)} k={dropR(i) * (i === 0 && !has("rulerD") ? 0.85 : 1)} color={i === 0 ? TECH.amber : TECH.cyan} r={0.05} ticks={4} />}
          {i > 0 && three > 0.02 && <Ripples f={f} start={at("three") + i * 3} n={1} reach={1.0} period={30} color={TECH.lime} upright />}
        </group>
      ))}
      {/* the fourth satellite and its ruler onto the clock token */}
      {satD > 0.02 && <group position={[4.6 + 4 * (1 - satD), 8.4, 0]} scale={q(satD)}><GpsSat scale={0.8} rotation={[0, 0.6, 0.15]} antenna={0.4 + 0.6 * satglow} /><mesh material={glow(TECH.amber, q(0.3 + 0.4 * satglow))}><sphereGeometry args={[1.1, 14, 10]} /></mesh></group>}
      {rulerD > 0.02 && <Ruler a={[4.6, 7.8, 0]} b={TOK(0)} k={rulerD} color={TECH.amber} r={0.06} ticks={6} />}
      {rulerD > 0.9 && <Ripples f={f} start={at("rulerD") + 16} n={2} reach={1.2} period={24} color={TECH.lime} upright position={TOK(0)} />}
      {/* the pin on the strip and the three direction arrows over it */}
      {pinK > 0.02 && <mesh position={[1, STRIP_Y + 0.35, 1.7]} material={glow("#3d8bff", q(pinK))}><sphereGeometry args={[0.22, 14, 10]} /></mesh>}
      {xyz > 0.02 && ([[1, 0, 0], [0, 0, 1], [0, 1, 0]] as V3[]).map((d, i) => <Beam key={i} a={[1, STRIP_Y + 0.35, 1.7]} b={[1 + d[0] * 1.4 * xyz, STRIP_Y + 0.35 + d[1] * 1.4 * xyz, 1.7 + d[2] * 1.0 * xyz]} r={0.05} color={TECH.cyan} o={0.95} />)}
      {/* Einstein: a ground clock and a raised satellite clock over a curved grid */}
      {two > 0.02 && (
        <group position={[0, 0, 1.2]}>
          <ClockFace r={0.9} position={[-1.6, 5.4, 0]} a={f * 0.05} rim={TECH.white} scale={q(two)} />
          <Label3D at={[-1.6, 4.2, 0]} offset={[-0.6, -0.2, 0]} text="ON THE GROUND" start={at("twoclocks")} px={38} color={TECH.white} align="left" />
          <Label3D at={[1.6, 6.6 + 2.4 * lift, 0]} offset={[-0.4, 0.3, 0]} text="IN ORBIT" start={at("twoclocks")} px={38} color={TECH.cyan} align="left" />
          <ClockFace r={0.9} position={[1.6, 5.4 + 2.4 * lift, 0]} a={f * 0.05 + div * 3} rim={TECH.cyan} scale={q(two)} />
          {grid > 0.02 && Array.from({ length: 9 }, (_, i) => (
            <Dots key={i} pts={Array.from({ length: 24 }, (_, j) => { const x = -4 + (j / 23) * 8, z = -2 + (i / 8) * 4; const r2 = (x + 1.6) ** 2 + z * z; return [x, 4.1 - 1.1 * grid * Math.exp(-r2 / 2.5), z] as V3; })} color={TECH.violet} size={0.08} o={q(0.8 * grid)} />
          ))}
        </group>
      )}
      <SignBoard b={b} at={signP} w={2.3} h={0.5} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.2} />
    </Shot>
  );
};
export default Clocks;
