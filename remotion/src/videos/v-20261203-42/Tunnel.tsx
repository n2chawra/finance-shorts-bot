// Tunnel (3D): Boston's Big Dig, I-90 connector tunnel, 10 Jul 2006. Modes (params.mode):
//   hook    night traffic under the long suspended ceiling; pull back down the tunnel; push up to a glued bolt, GLUED;
//           the KILLED plate;
//   panel   rise toward the ceiling over the traffic; one panel outlined; the WEIGHT plate counts its pounds;
//   hang    up past the panels into the gap under the roof: rods, the row of bolts, close on one glued bolt;
//   pull    close on the bolts, one lower; the ANCHORS plate; bolt after bolt slides out, the panels tilt;
//   fall    silence, the panels hang tilted, a car's lights approaching; dip to black as they drop; wide: slabs across
//           the lanes, dust, traffic stopped with hazards;
//   payoff  over the fallen slabs, emergency lights, the TONS plate; up to the empty holes, CREPT, THEN CRACKED;
//   loop    the question tags over the night traffic, ending on the hook's framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, Focus, Label3D, type CamKey, type V3 } from "../../three/index";
import { AMBER, Bore, Chip, figOf, INK, moments, orbit, Readout, RED, ROOF, Slabs, STEP, Traffic, TunnelStage, YEL, Car } from "./world";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const DOWN: Pose = { pos: [-16, 2.1, 1.8], look: [2, 3.4, -0.2], fov: 52 };
const LONG: Pose = { pos: [-26, 3.2, 0.6], look: [6, 3.2, 0], fov: 44 };
const BOLT: Pose = { pos: [0.4, 5.25, 1.5], look: [2.4, 6.05, -1.0], fov: 52 };
const LANE: Pose = { pos: [-6.5, 1.3, -3.0], look: [2.5, 4.4, 0.6], fov: 52 };
const UNDER: Pose = { pos: [-3.8, 2.6, 2.4], look: [2.4, 4.6, -0.2], fov: 50 };
const PLENUM: Pose = { pos: [-3.6, 5.35, 2.8], look: [4, 5.7, -0.6], fov: 52 };
const ROW: Pose = { pos: [-1.2, 5.2, 2.6], look: [4.8, 5.9, -1.0], fov: 50 };
const SECTION: Pose = { pos: [-7.5, 2.6, 3.0], look: [3, 3.2, -0.4], fov: 50 };
const FARW: Pose = { pos: [-20, 4.6, 2.4], look: [4, 1.0, 0], fov: 46 };
const OVER: Pose = { pos: [-7.5, 4.2, 2.8], look: [2.6, 0.4, 0], fov: 50 };
const HOLES: Pose = { pos: [0.6, 4.6, 2.2], look: [2.6, 6.1, -0.6], fov: 50 };

const Tunnel: React.FC<SceneProps> = (p) => {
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

  let pull = 0, tilt = 0, fall = 0, fallen = false, glue = 0, mark = 0, dark = 0, alarm = 0, dust = 0;
  if (mode === "hook") glue = cue(t, e("glue"), 10);
  if (mode === "panel") mark = cue(t, e("panels"), 8);
  if (mode === "hang") glue = cue(t, e("glued"), 10);
  if (mode === "pull") { glue = 1; pull = 0.12 + 0.88 * cue(t, e("pulled"), Math.max(12, e("roof") - e("pulled") + 10)); tilt = 0.4 * cue(t, e("roof"), 14); }
  if (mode === "fall") {
    pull = 1; tilt = 0.4; glue = 1;
    fall = cue(t, e("drop"), 10);
    dark = cue(t, e("drop") - 4, 5) * (1 - cue(t, e("wide") - 2, 2));
    fallen = t >= e("wide");
    dust = fallen ? 1 : 0;
    alarm = fallen ? 1 : 0;
  }
  if (mode === "payoff") { pull = 1; fallen = true; dust = 1 - 0.6 * cue(t, 0, end); alarm = 1; glue = 1; }
  const traffic = mode === "payoff" || (mode === "fall" && fallen) ? "stopped" : "moving";

  const keys: CamKey[] =
    mode === "hook" ? [k(DOWN, 0), k(DOWN, e("ceiling") - 4), k(LONG, e("ceiling") + 12), k(LONG, e("glue") - 4), k(BOLT, e("glue") + 14), k(BOLT, end + 10)] :
    mode === "panel" ? [k(LANE, 0), k(LANE, e("each") - 6), k(UNDER, e("each") + 12), k(UNDER, end + 10)] :
    mode === "hang" ? [k(UNDER, 0), k(PLENUM, e("rods") + 6), k(PLENUM, e("glued") - 4), k(BOLT, e("glued") + 12), k(BOLT, e("roof") - 4), k(ROW, e("roof") + 12), k(ROW, end + 10)] :
    mode === "pull" ? [k(ROW, 0), k(ROW, e("pulled") - 4), k(SECTION, e("pulled") + 14), k(SECTION, end + 10)] :
    mode === "fall" ? [k(SECTION, 0), k(SECTION, e("wide") - 1), k(FARW, e("wide")), k(FARW, end + 10)] :
    mode === "payoff" ? [k(OVER, 0), k(OVER, e("years") - 4), k(HOLES, e("years") + 14), k(HOLES, end + 10)] :
    [k(LONG, 0), k(LONG, e("Dig") - 4), k(UNDER, e("Dig") + 16), k(UNDER, end + 10)];

  const focus: V3 = mode === "hang" || mode === "pull" ? [2.4, 5.8, -1] : mode === "payoff" ? [2.4, 1.5, 0] : [2, 3.5, 0];
  const holes = mode === "payoff" && t >= e("glue");

  return (
    <TunnelStage t={t} dark={dark} alarm={alarm}
      overlay={
        <>
          {mode === "hook" && <Chip t={t} at={-60} text="10 JUL 2006 · BOSTON" top={300} size={48} color={YEL} border="rgba(255,216,74,0.6)" />}
          {mode === "hook" && <Chip t={t} at={e("Dig's")} text="BIG DIG · I-NINETY" top={390} size={52} />}
          {mode === "hook" && <Readout x={60} y={500} label="KILLED" value={cnt("killed", w("person") - 10, w("person"))} k={cue(t, e("person") - 10, 8)} color={RED} />}
          {mode === "panel" && <Readout x={60} y={330} label="EACH PANEL · POUNDS" value={cnt("lb", w("each"), w("weighing") + 6)} k={cue(t, e("each") - 4, 8)} color={AMBER} />}
          {mode === "hang" && <Chip t={t} at={e("holes")} text="GLUED IN" top={330} size={56} border={AMBER} />}
          {mode === "pull" && <Readout x={60} y={330} label="ANCHORS PULLED OUT" value={cnt("anchors", w("anchors"), w("pulled") + 10)} k={cue(t, e("anchors") - 4, 8)} color={RED} />}
          {mode === "payoff" && <Readout x={60} y={330} label="FELL · TONS" value={cnt("tons", w("came") - 6, w("down") + 6)} k={cue(t, 0, 6) * (1 - cue(t, w("years") - 4, 8))} color={RED} />}
          {mode === "payoff" && <Chip t={t} at={e("went")} text="CREPT, THEN CRACKED" top={330} size={54} color={RED} border={RED} />}
          {mode === "loop" && <Chip t={t} at={e("glue")} text="THE GLUE?" top={330} size={58} border={AMBER} />}
          {mode === "loop" && <Chip t={t} at={e("weight")} text="OR THE WEIGHT?" top={440} size={58} border={RED} />}
        </>
      }>
      <Camera3D keys={orbit(keys, mode === "fall" ? 0.0002 : 0.0004, mode === "pull" || mode === "payoff" ? -1 : 1)} frame={t} drift={0.03} />
      <Focus at={focus} range={14} />
      <Bore pull={pull} tilt={tilt} fall={fall} fallen={fallen} glue={glue} mark={mark} t={t} />
      {fallen ? <Slabs dust={dust} t={t} /> : null}
      {traffic === "moving" ? <Traffic t={t} skipNear={mode === "fall"} /> : <Traffic t={t} stopAt={0} />}
      {mode === "fall" && !fallen ? <Car p={[9 - 3.5 * Math.min(1, t / Math.max(1, e("drop"))), 0, -2]} color="#3d4f6b" t={t} /> : null}
      {mode === "hook" && t >= e("glue") ? <Label3D at={[2.4, ROOF - 0.1, -1]} offset={[-1.0, -0.8, 0.4]} text="GLUED" start={0} color={AMBER} px={54} /> : null}
      {mode === "hang" && t >= e("bolts") ? <Label3D at={[2.4, ROOF - 0.1, 1]} offset={[0.6, -0.7, 0.5]} text="BOLT" start={0} color={INK} px={52} /> : null}
      {mode === "panel" && t >= e("panels") ? <Label3D at={[STEP, 4.5, 0]} offset={[-1.0, -1.2, 0.8]} text="CONCRETE PANEL" start={0} color={AMBER} px={50} /> : null}
      {holes ? <Label3D at={[2.4, ROOF - 0.05, -1]} offset={[-1.2, -1.0, 0.6]} text="EMPTY HOLES" start={0} color={RED} px={52} /> : null}
    </TunnelStage>
  );
};

export default Tunnel;
