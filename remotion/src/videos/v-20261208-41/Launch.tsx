// Launch (3D, high over the Atlantic in a dark blue sky): Columbia climbing on its tank and boosters.
//   hook    the stack climbs; a foam block tumbles off toward the left wing with its weight on a plate; FOAM BLOCK,
//           COLUMBIA and the date; push in on the left wing's grey edge; the panel the block will strike goes amber;
//   strike  beside the stack: the block tears off the tank's ramp, falls back along the fuselage and bursts on the
//           left wing's edge (a flash), LEFT WING · LEADING EDGE types on;
//   loop    close on the foam ramp still in place, pull back to the hook's framing; the block starts to lift.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, DisasterStage, Focus, type CamKey, type V3, AirStreaks, FoamBlock, FoamBurst, SHUTTLE_ET, ShuttleStack, shuttlePanelWorld } from "../../three/index";
import { AMBER, Chip, figOf, moments, Over, Readout, RED, orbit } from "./ui";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const MED: Pose = { pos: [-13, 12.5, 26], look: [-1.5, 11, 2], fov: 44 };
const WING_CLOSE: Pose = { pos: [-7.5, 10.5, 12.5], look: [-1.8, 9.6, 3.0], fov: 42 };
const WING_MED: Pose = { pos: [-10, 12, 17], look: [-1.4, 11, 2.6], fov: 44 };
const RAMP_MED: Pose = { pos: [-7, 15, 15], look: [-0.5, 13.5, 2.6], fov: 44 };
const RAMP_CLOSE: Pose = { pos: [-4.2, 17.6, 9.5], look: [0, 16.8, 2.4], fov: 40 };

const RAMP: V3 = [0, 17.0, SHUTTLE_ET.r + 0.3];
const P8 = shuttlePanelWorld(8);

/** The block's path from the ramp to the panel, k 0..1 (it falls back past the orbiter's nose). */
function blockAt(k: number): V3 {
  const c: V3 = [-1.6, 14.0, 3.0];
  const u = Math.min(1, Math.max(0, k)), a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u;
  return [RAMP[0] * a + c[0] * b + P8[0] * d, RAMP[1] * a + c[1] * b + P8[1] * d, RAMP[2] * a + c[2] * b + (P8[2] - 0.35) * d];
}

const Launch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const end = Math.max(m.end, 30);
  const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });
  const fig = (n: string) => figOf(p, n);

  let keys: CamKey[] = [];
  let blockK = -1, burst = -1, flash = 0, ramp = true, rampHot = 0, hot8 = 0;
  if (mode === "hook") {
    // the block is already off and tumbling down toward the wing, about halfway, drifting slowly (time slowed)
    blockK = 0.42 + 0.4 * cue(t, 0, end);
    ramp = false;
    hot8 = 0.55 * cue(t, e("break") - 4, 14);
    keys = [k(MED, 0), k(MED, e("Columbia") - 6), k(WING_CLOSE, e("Columbia") + 10), k(WING_CLOSE, e("wing") + 2), k(WING_MED, e("wing") + 18), k(WING_MED, end + 10)];
  } else if (mode === "strike") {
    const t0 = e("tore"), t1 = e("smashed");
    blockK = t < t0 ? -1 : t < t1 ? 0.95 * cue(t, t0, Math.max(6, t1 - t0)) : -1;
    ramp = t < t0;
    rampHot = t < t0 ? 0.6 : 0;
    burst = t >= t1 ? (t - t1) / 26 : -1;
    flash = t >= t1 && t < t1 + 8 ? 1 - (t - t1) / 8 : 0;
    hot8 = t >= t1 ? 0.6 + 0.3 * cue(t, t1, 10) : 0;
    keys = [k(RAMP_MED, 0), k(RAMP_MED, t0 + 4), k(WING_MED, Math.max(t0 + 20, t1 - 14)), k(WING_CLOSE, t1 + 8), k(WING_CLOSE, e("edge") - 4), k(WING_MED, e("edge") + 14), k(WING_MED, end + 10)];
  } else {
    ramp = t < e("foam") + 2;
    blockK = t >= e("foam") ? 0.2 * cue(t, e("foam"), 30) : -1;
    keys = [k(RAMP_CLOSE, 0), k(RAMP_CLOSE, e("block") - 4), k(MED, e("block") + 18), k(MED, end + 10)];
  }
  const panelHot = (i: number) => (i === 8 ? hot8 : 0);
  const b = blockK >= 0 ? blockAt(blockK) : null;
  const tumble: V3 = [t * 0.05, t * 0.08, t * 0.03];

  return (
    <DisasterStage look="nightGrid" floor={false} dof={1} shadowBox={30} light={0.9} fog={{ color: "#0a1626", near: 40, far: 160 }}
      backdrop={{ top: "#0a1a33", bottom: "#2a5a94", glow: "rgba(120,180,255,0.12)" }}
      overlay={
        <Over t={t} flash={flash}>
          <Chip t={t} at={-60} text="16 JAN 2003 · CLIMBING" top={310} size={44} />
          {mode === "strike" && <Readout x={60} y={600} label="FOAM BLOCK · POUNDS" value={countText(fig("weight"), cue(t, e("weighing") - 10, 10))} k={cue(t, e("weighing") - 12, 6)} color={AMBER} size={92} t={t} hit={e("weighing")} />}
          {mode === "hook" && <Chip t={t} at={e("foam")} text="FOAM BLOCK" top={410} size={50} color={AMBER} border={AMBER} hit={e("break")} />}
          {mode === "hook" && <Chip t={t} at={e("Columbia")} text="COLUMBIA" top={510} size={56} hit={e("wing")} />}
          {mode === "strike" && <Chip t={t} at={e("tank")} text="FUEL TANK FOAM" top={410} size={48} color={AMBER} border={AMBER} />}
          {mode === "strike" && <Chip t={t} at={e("edge")} text="LEFT WING · EDGE" top={510} size={52} color={RED} border={RED} />}
          {mode === "loop" && <Chip t={t} at={e("All")} text="FOAM RAMP" top={410} size={50} color={AMBER} border={AMBER} hit={e("foam")} />}
        </Over>
      }>
      <ambientLight intensity={0.45} color="#9fb6d6" />
      <directionalLight position={[-20, 30, 25]} intensity={2.1} color="#fff4e2" castShadow />
      <hemisphereLight args={["#6f9ad0", "#0a1420", 0.45]} />
      <Camera3D keys={orbit(keys, 0.0024, 1)} frame={t} drift={0.09} />
      <Focus at={mode === "loop" ? [0, 16.5, 2.4] : [-1.6, 10.5, 3]} range={14} />
      <ShuttleStack f={t} panelHot={panelHot} ramp={ramp} rampHot={rampHot} />
      <AirStreaks f={t} at={[-3, 10, 6]} size={[22, 34, 14]} seed={`air-${mode}`} />
      {b ? <FoamBlock at={b} rot={tumble} s={mode === "hook" ? 2.3 : 1.6} hot={mode === "hook" ? 0.7 : 0} /> : null}
      {burst >= 0 ? <FoamBurst at={[P8[0] - 0.2, P8[1], P8[2] - 0.2]} dir={[-0.4, -0.6, -0.3]} k={burst} seed="strike" reach={2.4} chips={false} /> : null}
    </DisasterStage>
  );
};
export default Launch;
