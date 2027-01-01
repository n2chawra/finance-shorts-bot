// Sheave: "इसलिए हर रस्सी, टावर की चोटी पर एक बड़े पहिए से मुड़कर,"
// The same lift tower, its near column's front face cut away (red section faces on every cut member), the span starting
// to rise slowly so the sheaves turn. "इसलिए": the camera, outside the column, the whole cut-open column from its middle up
// in frame, pushes in a little. "रस्सी": it cranes up beside the span's rope bundle as it climbs from the span's corner
// bracket up the tower. "चोटी": wide on the tower top: the machine room, both column tops and the giant grooved sheave.
// "पहिए": close on the near sheave, its eight ropes running over the grooves as it turns; the ropes take up the load
// and the wheel jolts round and back (a Jolt on the span's lift). "मुड़कर": the camera eases back and tips a little down,
// the wheel whole, the ropes bending over it and dropping inside the column toward the counterweight.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import { CamNow, camPath, Jolt, KS, motion, PambanWorld } from "./props";
import { seaT, TowerSea } from "./shots";

/** the span's rise over this beat (Weight carries on from it, Balance from there) */
const SHEAVE_LIFT = 0.055;

/** the cut-open column whole from its middle up, the span's rope bundle climbing beside its cut face */
const OUTSIDE = { pos: [24, 23, 40] as V3, look: [0, 22, 6] as V3, fov: 46 };
const INTO = { pos: [21, 24, 35] as V3, look: [0, 23, 6.5] as V3, fov: 46 };
/** craning up beside the rope bundle toward the tower top */
const ROPES = { pos: [16, 30, 29] as V3, look: [1.5, 29, 7.5] as V3, fov: 46 };
const TOPW = { pos: [15, 45, 30] as V3, look: [-1, 33.5, 4] as V3, fov: 44 };
const WHEEL = { pos: [3.4, 38, 12.2] as V3, look: [0.4, 35.4, 7.5] as V3, fov: 38 };
/** pulled back a little over the wheel: the ropes bend over it and drop down inside the column */
const SHEAVE_END = { pos: [5.5, 37.2, 17.5] as V3, look: [-0.8, 32.2, 7.5] as V3, fov: 42 };
const DOWN = SHEAVE_END;

const Sheave: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const N = p.beat.frames;
  const t = seaT(p.beat.from, f, p.fps);
  const isliye = m.at("इसलिए", 1);
  const rassi = Math.max(m.at("रस्सी", Math.round(N * 0.2)), isliye + 12);
  const choti = Math.max(m.at("चोटी", Math.round(N * 0.42)), rassi + 12);
  const pahiye = Math.max(m.at("पहिए", Math.round(N * 0.64)), choti + 12);
  const mudkar = Math.max(m.at("मुड़कर", Math.round(N * 0.8)), pahiye + 10);
  // a slow, steady rise so the sheave turns (ends where Weight starts)
  const lift = SHEAVE_LIFT * Math.min(1, f / Math.max(1, N));
  const pose = camPath(f, [
    KS(0, OUTSIDE.pos, OUTSIDE.look, OUTSIDE.fov),
    KS(isliye, INTO.pos, INTO.look, INTO.fov, 24),
    KS(rassi, ROPES.pos, ROPES.look, ROPES.fov, 24),
    KS(choti, TOPW.pos, TOPW.look, TOPW.fov, 22),
    KS(pahiye, WHEEL.pos, WHEEL.look, WHEEL.fov, 18),
    KS(mudkar, DOWN.pos, DOWN.look, DOWN.fov, 20),
  ], 22, 0.03, N);
  return (
    <PambanWorld f={f} look={pose.look} shadowBox={f >= choti && f < pahiye + 10 ? 24 : 14}>
      <CamNow pose={pose} />
      {/* the ropes take up on "पहिए": the sheave jolts round and back */}
      <Jolt f={f} hit={pahiye} amp={0.006}>
        {(j) => <TowerSea lift={Math.max(0, lift + j)} t={t} lock={0} brake={1} cut />}
      </Jolt>
    </PambanWorld>
  );
};
export default Sheave;
