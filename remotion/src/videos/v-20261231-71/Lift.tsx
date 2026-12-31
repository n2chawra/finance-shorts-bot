// Lift: "और वही हटा पानी, उसे नीचे से ऊपर धकेलता है।"
// From the push beat's view of the balance, the steel and the water on its pans. "हटा": the block of water slides off its
// pan and drops back into the river with a splash; the beam tips back to the steel; the drum's open shell closes. The
// camera glides round to the cut face beside the drum, low at the water. "नीचे": the river works in under the hull's
// black belly, silty water running in from both ends and up against it, foam climbing the hull's sides. "धकेलता": the
// river heaves up round the drum in a brown swell and shoves it, the span and its crowd bodily back up (about a third of
// a metre), the waterline mark dropping down the hull, splashes thrown up both sides.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Balance, balancePanTop, CamNow, camPath, END, endPose, HullWash, k01, KP, motion, SangamWorld, WaterBlock, WaterBurst } from "./props";
import { BAL_AT, BAL_H, BAL_YAW, cubes, drumWeight, mix, PUSH_DEPTH, Sangam, storyT, WL, type View } from "./shots";
import type { V3 } from "../../three/daylight/stage";

/** the push beat's last view */
const FROM: View = { pos: [56.4, 3.4, 21.6], look: [53.5, 1.6, 8.7], fov: 46 };
/** side-on to the cut face, low, the hull's bottom and the water under it filling the middle */
const UNDER: View = { pos: [61.2, 0.35, 5.2], look: [54.2, -0.35, 0.4], fov: 44 };
/** a little back and up as the drum rises: the span and its crowd come into the top of the frame */
const MED: View = { pos: [62.6, 1.6, 7.2], look: [54.2, 0.15, 0.2], fov: 44 };

const Lift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = storyT(p, f);
  const hata = m.at("हटा", 12);
  const neeche = Math.max(m.at("नीचे", 45), hata + 18);
  const dhakelta = Math.max(m.at("धकेलता", 57), neeche + 8);
  const pose = camPath(f, [
    KP(0, FROM.pos, FROM.look, FROM.fov),
    KP(hata + 8, UNDER.pos, UNDER.look, UNDER.fov, Math.max(22, neeche - hata - 6)),
    KP(dhakelta, MED.pos, MED.look, MED.fov, Math.max(22, p.beat.frames - dhakelta)),
  ], 22, 0.0, p.beat.frames);
  const { steel, water } = cubes(drumWeight(p));
  // "हटा": off the pan and down into the river beside it, with a splash where it goes in
  const off = k01(f, hata - 4, 14);
  const tilt = 0.2 * k01(f, hata, 14);
  const pan = balancePanTop(BAL_AT, BAL_YAW, 0, BAL_H, 1, water);
  const into: V3 = [pan[0], -water / 2 - 0.3, pan[2]];
  const gone = k01(f, hata + 8, 8);
  const splashAt = f - (hata + 8);
  // the river pushes up: the drum sits deep (the push beat's settling), the water works in under it from "नीचे", and on
  // "धकेलता" it shoves the drum, the span and its crowd bodily back up, the waterline mark dropping down the hull
  const rise = k01(f, dhakelta - 4, 24);
  const over = f > dhakelta + 16 ? 0.06 * Math.exp(-(f - dhakelta - 16) / 12) * Math.sin((f - dhakelta - 16) * 0.35) : 0;
  const heave = -PUSH_DEPTH * (1 - rise) + over;
  const extra = 0.55 * (1 - rise);
  const load = 0.9 - 0.1 * rise;
  // the push's open shell closes while the camera is on the balance, so the river's face can run whole past the drum
  const cut = 0.8 * (1 - k01(f, 0, 12));
  const e = endPose(t, load, 0, extra, heave);
  const axis = e.near.cy - WL;
  const swell = k01(f, neeche - 6, 12);
  const surge = 0.35 * swell + 0.65 * k01(f, dhakelta - 6, 14) * (1 - 0.5 * k01(f, dhakelta + 26, 20));
  return (
    <SangamWorld f={f} look={pose.look} shadowBox={pose.pos[2] > 15 ? 9 : 6}>
      <CamNow pose={pose} />
      <Sangam t={t} mode="section" load={load} cut={cut} ownBlock={cut < 0.02} extra={extra} heave={heave} hit={dhakelta} f={f}>
        <Balance at={BAL_AT} yaw={BAL_YAW} H={BAL_H} tilt={tilt} steelS={steel} waterS={water} steelK={1} waterK={0} f={f} hit={hata + 2} t={t} />
        <WaterBlock at={mix(pan, into, off)} s={water} k={1 - gone} wob={0.05 * Math.sin(f * 0.45) * off} />
        <WaterBurst at={[pan[0], 0.02, pan[2]]} t={splashAt / p.fps} size={0.7} dir={[0, 1, 0]} seed={41} count={240} murk={0.8} mist={0.3} />
        {/* "नीचे": the river itself works in under the belly and climbs the hull's sides; "धकेलता": it heaves up round
            the drum and shoves it up */}
        <HullWash x={END.near} axisY={axis} t={t} push={0.35 * swell + 0.65 * rise} surge={surge} f={f} hit={dhakelta} />
        <HullWash x={END.far} axisY={axis} t={t + 3} push={0.3 * swell + 0.5 * rise} surge={0.8 * surge} f={f} under={false} />
        {/* "धकेलता": the river surges up round the hull's sides as it pushes */}
        <WaterBurst at={[END.near - 0.1, 0.02, -3.0]} t={(f - dhakelta) / p.fps} size={0.8} dir={[0, 1, -0.3]} seed={43} count={200} murk={0.8} mist={0.25} />
        <WaterBurst at={[END.near - 0.1, 0.02, 3.0]} t={(f - dhakelta - 3) / p.fps} size={0.8} dir={[0, 1, 0.3]} seed={44} count={200} murk={0.8} mist={0.25} />
      </Sangam>
    </SangamWorld>
  );
};
export default Lift;
