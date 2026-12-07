// Ride (3D): Dreamworld's Thunder River Rapids, 25 Oct 2016. Modes (params.mode):
//   hook   a round raft drifting up the calm channel toward the conveyor; the pump lights amber; pull back over the
//          whole ride; push in on the conveyor's foot as the RIDERS KILLED plate lands;
//   twice  at the pump beside the channel: it stops, its lamp flashes, the FAILURES plate counts; it restarts, the
//          water surges and the rafts move off again;
//   how    rafts riding the pumped water along the channel, flow arrows, the water line on the wall; the conveyor's
//          slats lift the first raft up toward the station;
//   stuck  the channel drained low, the bare rails showing; an empty raft jams on them and stops, rails red;
//   next   the next raft, seats full, drifts down the low channel toward the stuck raft;
//   tip    silence, the gap closing; dip to black on the hit; then far back over the stopped ride, lamps flashing;
//   loop   the question tags over the calm ride, ending on the hook's framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, Focus, Label3D, type CamKey, type V3 } from "../../three/index";
import {
  AMBER, BLUE, Channel, Chip, CONV_A, CONV_X0, convY, Conveyor, figOf, floatAt, INK, LOW, moments, NORMAL, orbit,
  PumpHouse, Raft, Readout, RED, RideStage, Station, STUCK, Water, YEL,
} from "./world";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const UP: Pose = { pos: [-14.5, 2.3, 3.4], look: [-6, 0.1, -0.4], fov: 48 };
const OVER: Pose = { pos: [-19, 9.5, 11], look: [-2.5, 0, -1.2], fov: 50 };
const FOOT: Pose = { pos: [-4.6, 1.4, 2.8], look: [-0.4, -0.3, 0], fov: 46 };
const FOOTW: Pose = { pos: [-6.5, 2.2, 4.2], look: [-0.6, -0.4, 0], fov: 48 };
const PUMP_M: Pose = { pos: [-5.6, 2.7, 1.2], look: [-9, 1.0, -5.2], fov: 50 };
const PUMP_C: Pose = { pos: [-7.0, 1.7, -2.0], look: [-8.6, 0.9, -5.0], fov: 46 };
const SIDE: Pose = { pos: [-10, 3.4, 6.4], look: [-1, 0.2, 0], fov: 50 };
const CONV: Pose = { pos: [-1.6, 2.4, 4.0], look: [1.6, 0.3, 0], fov: 48 };
const NEAR: Pose = { pos: [-8.8, 2.8, 3.6], look: [-1.6, -0.4, 0], fov: 46 };
const FAR: Pose = { pos: [-22, 13, 15], look: [0, 0, -1], fov: 50 };

const Ride: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const w = (n: string) => m.at(n, ev[n] ?? 1e9);
  const end = Math.max(m.end, 30);
  const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });
  const fig = (n: string) => figOf(p, n);
  const cnt = (name: string, from: number, by: number) => countText(fig(name), cue(t, from, Math.max(4, by - from)));

  // water, conveyor and pump state
  let level = NORMAL, flow = 1, run = t, hot = 0, failed = 0, surge = 0, alarm = 0, dark = 0;
  if (mode === "twice") {
    failed = t >= e("failed") && t < e("each") ? 1 : 0;
    flow = failed ? 0.15 : 1;
    surge = t >= e("each") ? cue(t, e("each"), 10) : t < e("failed") ? 1 : 0;
  }
  if (mode === "stuck" || mode === "next" || mode === "tip") { level = LOW; flow = 0.1; failed = 1; }
  if (mode === "stuck") hot = cue(t, e("steel"), 10);
  if (mode === "next") hot = 0.5;
  if (mode === "tip") {
    hot = 0.6;
    dark = cue(t, e("hit") - 6, 8) * (1 - cue(t, e("wide") - 2, 2));
    alarm = t >= e("wide") ? 1 : 0;
    run = Math.min(t, e("hit"));
  }

  // the rafts
  type R = { p: V3; tilt: number; pitch: number; riders?: boolean; spin?: number };
  const rafts: R[] = [];
  const stuckPose = (): R => ({ p: [STUCK[0], convY(STUCK[0]) + 0.34, 0.1], tilt: CONV_A * 0.8, pitch: 0.12, spin: 0.4 });
  if (mode === "hook" || mode === "loop") {
    rafts.push({ ...floatAt(-9.2 + 0.018 * t, level, t, -0.2), spin: t * 0.004 });
    rafts.push({ ...floatAt(-16 + 0.018 * t, level, t, 0.4, 2), spin: 1 + t * 0.003 });
    rafts.push({ ...floatAt(-2.6, level, t, 0, 4), spin: 2 });
  }
  if (mode === "twice") {
    const go = t >= e("started") ? (t - e("started")) * 0.03 : 0;
    rafts.push({ ...floatAt(-7.5 + go, level, t, 0.6), spin: 0.5 });
    rafts.push({ ...floatAt(-12.5 + go, level, t, -0.3, 3), spin: 1.4 });
  }
  if (mode === "how") {
    const xr = -6 + (CONV_X0 + 0.4 + 6) * cue(t, 0, Math.max(10, e("moving") - 2));
    const up = cue(t, e("conveyor") - 4, Math.max(10, end - e("conveyor")));
    const x = xr + 3.6 * up;
    const onConv = up > 0.02;
    rafts.push(onConv ? { p: [x, convY(x) + 0.36, 0], tilt: CONV_A * up, pitch: 0 } : { ...floatAt(x, level, t, 0), spin: 0.3 });
    if (t > e("rafts") - 10) rafts.push({ ...floatAt(-11 + 0.035 * (t - e("rafts")), level, t, 0.3, 2), spin: 1.1 });
  }
  if (mode === "stuck") {
    const arrive = cue(t, 0, Math.max(10, e("caught") - 2));
    const jam = cue(t, e("caught") - 2, 10);
    const x = -4.2 + (STUCK[0] + 4.2) * arrive;
    const floatP = floatAt(x, level, t * (1 - jam), 0.1);
    const s = stuckPose();
    rafts.push({ p: [x, floatP.p[1] + (s.p[1] - floatP.p[1]) * jam, 0.1], tilt: s.tilt * jam, pitch: s.pitch * jam, spin: 0.4 });
  }
  if (mode === "next" || mode === "tip") {
    rafts.push(stuckPose());
    const x = mode === "next" ? -12 + 7.8 * cue(t, 0, end, (v) => v) : -4.2 + 1.5 * cue(t, 0, e("hit"), (v) => v);
    const hide = mode === "tip" && t >= e("wide");
    rafts.push({ ...floatAt(x, level, t, 0.15, 5), spin: 0.9, riders: !hide });
  }

  const keys: CamKey[] =
    mode === "hook" ? [k(UP, 0), k(UP, e("Dreamworld") - 4), k(OVER, e("Dreamworld") + 14), k(OVER, e("riders") - 4), k(FOOT, e("riders") + 12), k(FOOT, end + 10)] :
    mode === "twice" ? [k(PUMP_M, 0), k(PUMP_M, e("failed") - 4), k(PUMP_C, e("failed") + 12), k(PUMP_C, e("started") - 6), k(PUMP_M, e("started") + 12), k(PUMP_M, end + 10)] :
    mode === "how" ? [k(SIDE, 0), k(SIDE, e("pumped") - 4), k(FOOTW, e("pumped") + 12), k(FOOTW, e("conveyor") - 4), k(CONV, e("conveyor") + 12), k(CONV, end + 10)] :
    mode === "stuck" ? [k(FOOTW, 0), k(FOOTW, e("caught") - 4), k(FOOT, e("caught") + 12), k(FOOT, e("stopped") - 4), k(FOOTW, e("stopped") + 14), k(FOOTW, end + 10)] :
    mode === "next" ? Array.from({ length: Math.ceil((end + 10) / 10) + 1 }, (_, i) => {
      const f = i * 10, x = -12 + 7.8 * Math.min(1, f / end);
      const close = cue(f, e("straight") - 4, 16);
      return { f, pos: [x - 4.2 + 1.4 * close, 2.9 - 0.6 * close, 3.4 - 0.6 * close] as V3, look: [x + 1.2 + 1.2 * close, -0.3, 0] as V3, fov: 50 };
    }) :
    mode === "tip" ? [k(NEAR, 0), k(NEAR, e("wide") - 1), k(FAR, e("wide")), k(FAR, end + 10)] :
    [k(OVER, 0), k(OVER, e("began") - 4), k(UP, e("began") + 18), k(UP, end + 10)];

  const focus: V3 = mode === "twice" ? [-8.4, 1, -5] : mode === "hook" || mode === "loop" ? [-8, 0, 0] : [-1.5, -0.4, 0];

  return (
    <RideStage t={t} dark={dark}
      overlay={
        <>
          {mode === "hook" && <Chip t={t} at={-60} text="25 OCT 2016 · GOLD COAST" top={300} size={46} color={YEL} border="rgba(255,216,74,0.6)" />}
          {mode === "hook" && <Chip t={t} at={e("Dreamworld")} text="THUNDER RIVER RAPIDS" top={390} size={50} />}
          {mode === "hook" && <Readout x={60} y={500} label="RIDERS KILLED" value={cnt("killed", w("riders") - 10, w("riders"))} k={cue(t, e("riders") - 10, 8)} color={RED} />}
          {mode === "twice" && <Readout x={60} y={330} label="PUMP FAILURES · THAT DAY" value={cnt("fails", w("failed"), w("times"))} k={cue(t, e("failed") - 6, 8)} color={RED} />}
          {mode === "twice" && <Chip t={t} at={e("started")} text="RIDE RESTARTED" top={620} size={50} border={BLUE} />}
          {mode === "how" && <Chip t={t} at={e("pumped")} text="PUMPED WATER" top={330} size={52} border={BLUE} />}
          {mode === "how" && <Chip t={t} at={e("conveyor")} text="CONVEYOR" top={440} size={52} border={YEL} />}
          {mode === "stuck" && <Chip t={t} at={e("rails")} text="RAILS EXPOSED" top={330} size={56} color={RED} border={RED} />}
          {mode === "next" && <Chip t={t} at={e("riders")} text="RIDERS ON BOARD" top={330} size={54} border={AMBER} />}
          {mode === "loop" && <Chip t={t} at={e("pump")} text="THE PUMP?" top={330} size={58} border={AMBER} />}
          {mode === "loop" && <Chip t={t} at={e("checks")} text="OR THE CHECKS?" top={440} size={58} border={BLUE} />}
        </>
      }>
      <Camera3D keys={orbit(keys, mode === "tip" ? 0.0012 : mode === "next" ? 0.0006 : 0.002, mode === "how" || mode === "next" ? -1 : 1)} frame={t} drift={0.035} />
      <Focus at={focus} range={14} />
      <Channel t={t} />
      <Water level={level} t={t} flow={flow} />
      <Conveyor run={run} hot={hot} />
      <Station t={t} alarm={alarm} />
      <PumpHouse failed={failed} t={t} surge={surge} />
      {rafts.map((r, i) => <Raft key={i} p={r.p} tilt={r.tilt} pitch={r.pitch} spin={r.spin ?? 0} riders={r.riders} band={i === 0 ? "#e0a21a" : "#d24c2f"} />)}
      {mode === "how" && t >= e("pumped") ? Array.from({ length: 6 }, (_, i) => {
        const x = -8 + ((i * 1.4 + (t - e("pumped")) * 0.05) % 8.4);
        return (
          <mesh key={`a${i}`} position={[x, level + 0.08, -1.4]} rotation-z={-Math.PI / 2}>
            <coneGeometry args={[0.16, 0.45, 10]} />
            <meshStandardMaterial color="#6fd0ff" emissive="#3fb6ff" emissiveIntensity={1.4} />
          </mesh>
        );
      }) : null}
      {mode === "how" && t >= e("water") ? (
        <mesh position={[-8, NORMAL + 0.02, -2.18]}><boxGeometry args={[14 * cue(t, e("water"), 14) + 0.01, 0.06, 0.02]} /><meshStandardMaterial color={BLUE} emissive={BLUE} emissiveIntensity={1.2} /></mesh>
      ) : null}
      {(mode === "hook" && t >= e("pump")) || mode === "twice" ? <Label3D at={[-7.85, 1.6, -5.2]} offset={[0.8, 1.1, 0.4]} text="PUMP" start={0} color={mode === "twice" && failed ? RED : AMBER} px={54} /> : null}
      {mode === "stuck" && t >= e("caught") ? <Label3D at={[STUCK[0], convY(STUCK[0]) + 0.6, 0]} offset={[-1.4, 1.2, 0.6]} text="STUCK" start={0} color={RED} px={54} /> : null}
      {mode === "tip" && t >= e("wide") ? <Label3D at={[CONV_X0 + 0.5, 0.2, 0]} offset={[-2, 2.6, 1]} text="RIDE STOPPED" start={0} color={INK} px={54} /> : null}
    </RideStage>
  );
};

export default Ride;
