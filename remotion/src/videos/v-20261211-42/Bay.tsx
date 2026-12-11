// Bay (3D, portrait, a dawn squall over Tampa Bay): the Sunshine Skyway's steel truss spans on their piers, the rain,
// the bay. Spans 2 and 3 sit either side of the struck pier (x = 0). Modes (params.mode):
//   hook   a car's headlights on the wet deck heading for the dark gap, close on the broken edge, pull out wide;
//   drop   the two spans over the struck pier tilt, break and fall into the bay with a wall of spray; the length plate;
//   strike the empty freighter, riding high, comes out of the rain and its bow drives into the pier (sparks, the pier red);
//   deck   on the deck in the rain: a bus's and a pickup's lights climbing toward the gap's amber edge;
//   after  first light: the gap, the broken pier, rescue boats' lights on the water, the memorial plate with the toll;
//   loop   headlights in the rain heading for the gap again, ending on the hook's first framing.
// The vehicles are only lights and small bodies on the deck; the picture never shows one going over.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, Debris, DisasterStage, Focus, glow, Ocean, Rain, Ship, TrussBridge, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, INK, moments, Over, Readout, RED } from "./ui";

type Params = { mode?: string };
const SPANS = 6, SL = 4, HT = 3, WD = 1.4;
const X0 = -(SPANS * SL) / 2; // -12
const EDGE = X0 + 2 * SL; // -4: where the deck now ends
const k = (pos: V3, look: V3, f: number, fov = 46): CamKey => ({ f, pos, look, fov });

/** A small vehicle on the deck: a body, headlights and their beam on the wet road (`bus` longer and taller). */
const Vehicle: React.FC<{ x: number; z: number; bus?: boolean; color?: string; t: number }> = ({ x, z, bus = false, color = "#3a4252", t }) => {
  const L = bus ? 0.8 : 0.32, Hh = bus ? 0.26 : 0.12;
  return (
    <group position={[x, HT + 0.08 + Hh / 2, z]}>
      <mesh castShadow material={glow(color, 1)}><boxGeometry args={[L, Hh, bus ? 0.2 : 0.16]} /></mesh>
      {!bus && <mesh position={[-0.02, Hh * 0.7, 0]} material={glow("#1b2230", 1)}><boxGeometry args={[L * 0.55, Hh * 0.5, 0.14]} /></mesh>}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[L / 2 + 0.005, -Hh * 0.15, s * (bus ? 0.07 : 0.05)]} material={glow("#fff6cf", 1)}><sphereGeometry args={[0.025, 8, 6]} /></mesh>
      ))}
      <mesh position={[L / 2 + 0.6, -Hh / 2 + 0.005, 0]} rotation-x={-Math.PI / 2} material={glow("#fff3c0", 0.16 + 0.03 * Math.sin(t / 3))}><planeGeometry args={[1.2, 0.3]} /></mesh>
    </group>
  );
};

/** The torn end of the deck where the span used to go on: a hot strip, bent rebar and torn chord ends (amber → red). */
const BrokenEdge: React.FC<{ x: number; hot: number; t: number; side?: 1 | -1 }> = ({ x, hot, t, side = 1 }) => {
  if (hot <= 0) return null;
  const fl = 0.85 + 0.15 * Math.sin(t / 3);
  return (
    <group position={[x, HT, 0]}>
      <mesh position={[side * 0.03, 0.02, 0]} material={glow(RED, Math.min(1, 0.95 * hot * fl))}><boxGeometry args={[0.07, 0.12, WD - 0.08]} /></mesh>
      <mesh position={[side * 0.09, -0.03, 0]} material={glow(AMBER, Math.min(1, 0.8 * hot))}><boxGeometry args={[0.05, 0.05, WD - 0.2]} /></mesh>
      {[-0.5, -0.3, -0.1, 0.12, 0.34, 0.52].map((z, i) => (
        <mesh key={i} position={[side * (0.14 + 0.05 * (i % 2)), -0.02 - 0.04 * (i % 3), z]} rotation-z={side * (-0.5 - 0.25 * (i % 3))} material={glow(i % 2 ? AMBER : "#d9d2c8", 1)}>
          <boxGeometry args={[0.24, 0.015, 0.015]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[side * 0.1, 0.05, s * (WD / 2)]} rotation-z={side * 0.35} material={glow(AMBER, 0.9 * hot * fl)}><boxGeometry args={[0.22, 0.07, 0.07]} /></mesh>
      ))}
    </group>
  );
};

/** The struck pier: its two columns glow red in a band where the bow hit (sleeves on the columns, never a box round it). */
const PierHit: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  if (k <= 0) return null;
  return (
    <group position={[0, 0, 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0.75, s * WD * 0.32]} material={glow(RED, Math.min(1, k * (0.55 + 0.12 * Math.sin(t / 4))))}><cylinderGeometry args={[0.215, 0.23, 0.9, 16]} /></mesh>
      ))}
      {/* cracks running up from the band */}
      {[-1, 1].map((s) => [0, 1, 2].map((j) => (
        <mesh key={`${s}${j}`} position={[-0.2, 1.3 + j * 0.28, s * WD * 0.32 + (j - 1) * 0.05]} rotation-x={(j - 1) * 0.5} material={glow(RED, Math.min(1, k))}><boxGeometry args={[0.01, 0.3 * Math.min(1, k * 1.5), 0.02]} /></mesh>
      )))}
    </group>
  );
};

const easeOut = (x: number) => 1 - (1 - Math.max(0, Math.min(1, x))) ** 2;

const Bay: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);
  // framings: the hook's look from behind the cars at the torn edge, close on it, and the wide (along the bridge, so both
  // standing stretches and the gap between them fit the portrait frame)
  const HOOK_A: V3 = [-10.4, HT + 3.6, -6.6], HOOK_L: V3 = [-3.0, HT - 0.7, 0.2];
  const EDGE_CLOSE: V3 = [-6.3, HT + 2.0, -2.6], EDGE_LOOK: V3 = [-3.8, HT - 0.35, 0.1];
  const WIDE: V3 = [-15, HT + 5.5, -11], WIDE_LOOK: V3 = [0, HT - 0.8, 0];
  let keys: CamKey[];
  let tipCar: { x: number; tip: number } | null = null, ruleK = 0, dipK = 0;
  let fall = 0, gone = true, hit = 0, shipZ = 30, spray = -1, edgeHot = 0, cars: { x: number; z: number; bus?: boolean; color?: string }[] = [], boats = 0, dawn = 0;
  let fogFar = 48, fogNear = 10, rainOp = 0.32, breakHot = 0, pierK = 0;
  if (mode === "hook" || mode === "loop") {
    // the torn edge is already hot in the first frame (the failure is the hook); the lead car closes on it, slowing
    edgeHot = 0.7 + 0.3 * cue(t, e("cars"), 10);
    const lead = -9.0 + (EDGE - 0.55 + 9.0) * easeOut(t / (mode === "hook" ? Math.min(end, e("driving") + 20) : end + 20));
    cars = [{ x: lead, z: -0.32, color: "#6b2a2a" }, { x: lead - 1.6 + 0.2 * easeOut(t / end), z: -0.32, color: "#2a4a6b" }];
    if (mode === "loop") cars.push({ x: lead - 3.0, z: -0.32 });
    keys = mode === "hook"
      ? [k(HOOK_A, HOOK_L, 0, 44), k([-9.8, HT + 3.3, -6.0], HOOK_L, e("driving") - 10, 44), k(EDGE_CLOSE, EDGE_LOOK, e("driving") + 14, 44), k(EDGE_CLOSE, EDGE_LOOK, e("Sunshine") - 4, 44), k(WIDE, WIDE_LOOK, e("Sunshine") + 24, 48), k(WIDE, WIDE_LOOK, end + 10, 48)]
      : [k(WIDE, WIDE_LOOK, 0, 48), k(WIDE, WIDE_LOOK, e("cars") - 8, 48), k(HOOK_A, HOOK_L, e("coming"), 44), k(HOOK_A, HOOK_L, end + 10, 44)];
  } else if (mode === "drop") {
    gone = false;
    // the spans sag and crack from the first frame, break on "gone" and plunge to the water on "feet"
    const g = Math.min(e("gone"), 40), f = Math.min(e("feet"), end - 10);
    fall = 0.12 * cue(t, 0, g) + 0.88 * cue(t, g, Math.max(16, f - g), (x) => x * x);
    breakHot = cue(t, 2, 10);
    spray = f;
    pierK = 0.5;
    shipZ = 4.4;
    const DW: V3 = [-13, HT + 3.2, -12.5], DL: V3 = [0, HT - 1.0, 0];
    const DC: V3 = [-7.4, HT + 0.5, -4.4], DCL: V3 = [-2.6, HT - 1.2, 0];
    keys = [k(DW, DL, 0, 46), k([-12.2, HT + 3.0, -11.6], DL, g - 6, 46), k(DC, DCL, g + 16, 46), k(DC, DCL, e("Tampa") - 6, 46), k(WIDE, WIDE_LOOK, e("Tampa") + 22, 48), k(WIDE, WIDE_LOOK, end + 10, 48)];
  } else if (mode === "strike") {
    gone = false;
    const st = e("struck");
    shipZ = 4.4 + Math.max(0, (st - t) * 0.09);
    hit = cue(t, st, 6);
    pierK = hit;
    // wide on the bridge in the squall, the bow pushes out of the rain on "freighter" (the camera eases in with it), in
    // close on bow and pier as they meet on "struck" (a short shudder), pull back wide on "squall"
    const SW: V3 = [10, HT + 2, 18], SWL: V3 = [0, HT - 1, 4];
    const SM: V3 = [6.8, 2.6, 12], SML: V3 = [0, 1.5, 4.5];
    const SC: V3 = [3.8, 2.2, 6.4], SCL: V3 = [0, 1.1, 1.8];
    keys = [k(SW, SWL, 0), k([9.4, HT + 1.9, 17], SWL, e("freighter") - 10), k(SM, SML, e("freighter") + 14), k([6.2, 2.5, 11], SML, st - 12), k(SC, SCL, st + 12), k([3.5, 2.1, 6.0], SCL, e("squall") - 6), k(SW, SWL, Math.max(e("squall") + 20, end - 2)), k(SW, SWL, end + 10)];

  } else if (mode === "deck") {
    // behind a bus and a pickup climbing in the rain; on "see" the squall closes in (fog), on "gap" the torn edge glows through it
    edgeHot = 0.35 + 0.65 * cue(t, e("gap"), 10);
    const bus = -8.4 + 2.2 * easeOut(t / (end + 30));
    cars = [{ x: bus, z: 0.3, bus: true, color: "#c9ccd2" }, { x: bus - 1.5, z: 0.3, color: "#4a5a3a" }, { x: bus + 0.4, z: -0.32, color: "#6b2a2a" }];
    const sk = cue(t, e("see"), 22);
    fogFar = 48 - 36 * sk; fogNear = 10 - 7 * sk; rainOp = 0.32 + 0.22 * sk;
    keys = [k([-14.4, HT + 1.9, -2.7], [-8.4, HT + 0.2, 0.2], 0, 44), k([-14.0, HT + 1.8, -2.5], [-8.4, HT + 0.2, 0.2], e("drivers") - 6, 44), k([-12.9, HT + 1.25, -1.7], [-9.0, HT + 0.25, 0.25], e("drivers") + 14, 44), k([-12.9, HT + 1.25, -1.7], [-9.0, HT + 0.25, 0.25], e("gap") - 4, 44), k([-8.0, HT + 1.4, -2.3], [-4.6, HT - 0.1, 0], e("gap") + 22, 44), k([-8.0, HT + 1.4, -2.3], [-4.6, HT - 0.1, 0], end + 10, 44)];
  } else if (mode === "fall") {
    // the side of the gap: the lead car's lights reach the torn edge on "over" and tip; the picture dips to dark before it
    // lands; the height rule draws down to the water on "feet"; wide on "bay"
    edgeHot = 1;
    const ov = e("over");
    const lead = Math.min(EDGE - 0.05, EDGE - 2.2 + 2.15 * easeOut(Math.min(1, t / Math.max(10, ov))));
    cars = [{ x: lead - 1.4 + 0.6 * easeOut(Math.min(1, t / (end + 10))), z: -0.32, color: "#2a4a6b" }];
    tipCar = { x: lead, tip: cue(t, ov, 12) };
    ruleK = cue(t, e("feet") - 4, 14);
    dipK = cue(t, ov + 8, 6) * (1 - cue(t, ov + 22, 10));
    const FW: V3 = [EDGE - 2.4, HT + 1.1, -6.4], FWL: V3 = [EDGE + 0.2, HT - 1.0, 0];
    const FM: V3 = [EDGE - 1.2, HT + 0.55, -3.0], FML: V3 = [EDGE + 0.1, HT - 0.35, 0];
    keys = [k(FW, FWL, 0, 46), k(FW, FWL, e("edge") - 6, 46), k(FM, FML, e("edge") + 12, 46), k(FM, FML, e("bay") - 6, 46), k([EDGE + 1.0, HT + 1.6, -9.5], [EDGE + 1.0, 1.2, 0], e("bay") + 20, 48), k([EDGE + 1.0, HT + 1.6, -9.5], [EDGE + 1.0, 1.2, 0], end + 10, 48)];
  } else {
    // after: first light; rescue boats with crews under the gap, the freighter still at the pier; close on the struck
    // pier on "pier", wide on "rain"
    dawn = 1;
    boats = 1;
    pierK = 0.6;
    shipZ = 4.4;
    edgeHot = 0.5;
    rainOp = 0.32 * (1 - cue(t, e("rain"), 24));
    const AM: V3 = [-5.6, 3.4, -8.6], AML: V3 = [-0.6, 1.9, -0.4];
    keys = [k(AM, AML, 0, 46), k([-5.1, 3.2, -8.0], AML, e("pier") - 8, 46), k([-2.4, 1.3, -3.6], [0, 0.95, 0], e("pier") + 14, 46), k([-2.4, 1.3, -3.6], [0, 0.95, 0], e("rain") - 4, 46), k(WIDE, WIDE_LOOK, end + 6, 48)];
  }
  const fallen = (i: number) => (el: React.ReactNode) => {
    if (gone || fall >= 1) return null;
    const s = i === 2 ? -1 : 1;
    return (
      <group position={[i === 2 ? SL : 0, -fall * (HT + 0.6), 0]} rotation-z={s * 0.35 * fall}>
        <group position={[i === 2 ? -SL : 0, 0, 0]}>{el}</group>
      </group>
    );
  };
  // the bow riding up and settling after it hits the pier (a shudder that dies away)
  const kick = mode === "strike" && t > e("struck") && t < e("struck") + 30 ? Math.sin(((t - e("struck")) / 30) * Math.PI * 3) * (1 - (t - e("struck")) / 30) : 0;
  const sprayK = spray >= 0 && spray < 1e8 && t >= spray ? Math.min(1, (t - spray) / 45) : 0;
  const fellK = mode === "drop" ? cue(t, e("gone") - 6, 8) : 0;
  const fellV = mode === "drop" ? countText(fig("len"), cue(t, e("gone"), Math.max(8, e("dropped") - e("gone")), (x) => x)) : "";
  return (
    <DisasterStage look="nightGrid" floor={false} dof={0.4} shadowBox={14} light={0.9}
      backdrop={{ top: dawn ? "#3a4a5e" : "#1b2533", bottom: dawn ? "#8a9aac" : "#4a5868" }} fog={{ color: dawn ? "#7f8fa0" : "#3c4856", near: fogNear, far: fogFar }} vignette={0.5} bloom={0.45}
      overlay={
        <Over t={t}>
          {(mode === "hook" || mode === "strike" || mode === "loop") && <Chip t={t} at={-60} text="MAY 1980 · TAMPA BAY" top={300} size={44} />}
          {mode === "hook" && <Chip t={t} at={e("Sunshine")} text="SUNSHINE SKYWAY" top={385} size={54} color={AMBER} border={AMBER} />}
          {mode === "drop" && <Readout x={70} y={300} label="DECK FALLEN · FT" k={fellK} value={fellV} color={RED} t={t} hit={e("dropped")} />}
          {mode === "strike" && <Chip t={t} at={e("freighter")} text="EMPTY FREIGHTER" top={385} size={50} color={AMBER} border={AMBER} />}
          {mode === "strike" && <Chip t={t} at={e("struck")} text="PIER STRUCK" top={470} size={50} color={INK} border={RED} />}
          {mode === "fall" && <Readout x={70} y={300} label="VEHICLES LOST" k={1} value={countText(fig("n"), cue(t, 0, Math.max(8, e("vehicles")), (v) => v))} color={RED} t={t} hit={e("vehicles")} />}
          {mode === "fall" && <Chip t={t} at={e("feet")} text={`${fig("h")} FT DROP`} top={560} size={50} color={AMBER} border={AMBER} />}
          {mode === "fall" && dipK > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${0.9 * dipK})` }} />}
          {mode === "deck" && <Chip t={t} at={e("gap")} text="GAP AHEAD · UNSEEN" top={300} size={48} color={AMBER} border={AMBER} />}
          {mode === "after" && <Readout x={70} y={300} label="LIVES LOST" k={cue(t, 0, 6)} value={countText(fig("toll"), cue(t, 0, 14, (x) => x))} color={RED} t={t} hit={e("died")} />}
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.012} />
      <Focus at={mode === "strike" ? [0, 1.2, 1.5] : mode === "hook" || mode === "deck" || mode === "fall" ? [EDGE, HT, 0] : [0, HT - 1, 0]} range={10} />
      <directionalLight position={[-8, 12, -6]} intensity={dawn ? 0.9 : 0.55} color={dawn ? "#ffe2c0" : "#c8d6e6"} castShadow />
      <ambientLight intensity={dawn ? 0.55 : 0.4} color="#9fb2c6" />
      <TrussBridge spans={SPANS} spanLength={SL} height={HT} width={WD} piers="columns" panels={6} trussHeight={1.0}
        wrapSpan={{ 2: fallen(2), 3: fallen(3) }} />
      {/* the struck pier: a red band on its columns where the bow hit */}
      <PierHit k={pierK} t={t} />
      {/* the torn edges either side of the gap */}
      {(gone || fall > 0.6) && <BrokenEdge x={EDGE} hot={edgeHot} t={t} side={1} />}
      {(gone || fall > 0.6) && mode !== "hook" && mode !== "deck" && mode !== "loop" && <BrokenEdge x={-EDGE} hot={edgeHot || 0.6} t={t} side={-1} />}
      {/* the breaks glowing as the spans go */}
      {mode === "drop" && fall < 1 && [-1, 1].map((s) => (
        <mesh key={s} position={[s * 4, HT - fall * 0.4, 0]} material={glow(fall > 0.2 ? RED : AMBER, Math.min(1, 0.9 * breakHot))}><boxGeometry args={[0.12, 0.16, WD]} /></mesh>
      ))}
      {mode === "drop" && t >= e("gone") && [-1, 1].map((s) => <Debris key={s} at={[s * 4, HT, 0]} spread={0.5} dir={[0, -0.4, 0]} speed={1.6} size={0.05} count={18} progress={Math.min(1, (t - e("gone")) / 40)} seed={`brk${s}`} kind="metal" />)}
      {cars.map((c, i) => <Vehicle key={i} x={c.x} z={c.z} bus={c.bus} color={c.color} t={t} />)}
      {tipCar && (
        <group position={[EDGE, HT, 0]} rotation-z={-1.1 * tipCar.tip}>
          <group position={[-EDGE, -HT, 0]}><Vehicle x={tipCar.x} z={-0.32} color="#6b2a2a" t={t} /></group>
        </group>
      )}
      {ruleK > 0 && (
        <group position={[EDGE + 0.45, 0, -0.9]}>
          <mesh position={[0, HT - (HT * ruleK) / 2, 0]} material={glow(AMBER, 0.95)}><cylinderGeometry args={[0.025, 0.025, HT * ruleK, 8]} /></mesh>
          <mesh position={[0, HT, 0]} material={glow(AMBER, 1)}><boxGeometry args={[0.3, 0.03, 0.03]} /></mesh>
          {ruleK > 0.98 && <mesh position={[0, 0.02, 0]} material={glow(AMBER, 1)}><boxGeometry args={[0.3, 0.03, 0.03]} /></mesh>}
        </group>
      )}
      {/* the freighter, empty and riding high, its bow toward the bridge */}
      {shipZ < 29 && (
        <group position={[0.2, 0.35 - 0.05 * kick, shipZ]} rotation-x={-0.035 * kick} rotation-y={Math.PI / 2}>
          <Ship hull="cargo" length={7} decks={3} funnels={1} seed="summit" wrap={{ cargo: () => null }}
            livery={{ hull: "#2b2f36", bottom: "#7a2a22", super: "#e6e2d8", funnel: "#2b2f36" }} />
        </group>
      )}
      {mode === "strike" && t >= e("struck") && <Debris at={[0, 1.2, 0.8]} spread={0.3} dir={[0, 0.6, 1]} speed={2.2} size={0.06} count={26} progress={Math.min(1, (t - e("struck")) / 45)} seed="pier" kind="concrete" />}
      {sprayK > 0 && sprayK < 1 && <Debris at={[0, 0.2, 0]} spread={2.2} dir={[0, 1, 0]} speed={3.2} size={0.09} count={40} progress={sprayK} seed="spray" kind="concrete" color="#dfe8f2" sparks={false} />}
      {/* rescue boats' lights on the water under the gap */}
      {boats > 0 && [[-2.2, -1.0], [1.6, -2.3], [2.9, -0.3]].map(([x, z], i) => (
        <group key={i} position={[x! + 0.3 * Math.sin(t / 50 + i) + 0.25 * easeOut(t / end), 0.12, z!]} scale={1.9} rotation-y={0.4 * (i - 1)}>
          <mesh material={glow("#c4581e", 1)}><boxGeometry args={[0.5, 0.12, 0.2]} /></mesh>
          <mesh position={[0, 0.065, 0]} material={glow("#e8e2d0", 1)}><boxGeometry args={[0.52, 0.02, 0.22]} /></mesh>
          <mesh position={[0, 0.14, 0]} material={glow(i % 2 ? "#ff4a3a" : "#4aa8ff", 0.6 + 0.4 * Math.sin(t / 3 + i))}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
          {/* the crew: hi-vis figures, one leaning over the side with a lamp */}
          {[-0.14, 0.12].map((dx, j) => (
            <group key={j} position={[dx, 0.17, 0]} rotation-z={j === 1 ? -0.4 - 0.1 * Math.sin(t / 9 + i) : 0}>
              <mesh position={[0, 0.07, 0]} material={glow("#ff9a2e", 1)}><capsuleGeometry args={[0.035, 0.09, 4, 8]} /></mesh>
              <mesh position={[0, 0.16, 0]} material={glow("#d9b08c", 1)}><sphereGeometry args={[0.03, 10, 8]} /></mesh>
              {j === 1 && <mesh position={[0.06, 0.1, 0]} material={glow("#fff3c0", 1)}><sphereGeometry args={[0.022, 8, 6]} /></mesh>}
            </group>
          ))}
        </group>
      ))}
      <Ocean frame={t} size={80} color="#2c4a5c" waves={{ amp: 0.06 }} />
      <Rain frame={t} center={[0, 4, 0]} size={[30, 10, 30]} count={1400} opacity={rainOp} wind={[0.18, 0.04]} seed="squall" />
    </DisasterStage>
  );
};
export default Bay;
