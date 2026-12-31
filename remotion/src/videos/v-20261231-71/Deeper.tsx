// Deeper: "पीपा जितना धँसे, धक्का उतना बड़ा।"
// Its own shot, on the whole river (no cut-away): from the end span's downstream edge, looking down along the row of
// drums' ends back toward the bridge, the crowd above. A knot of pilgrims, bundles on some heads, walks off the bridge's
// last span onto the end span. "धँसे": low on the water beside the near drum's end: under them the drum and its span
// sink bodily, the brown water climbing its black side and foam churning up round it. "धक्का": wide, the river heaves up
// round both drums in a brown swell and shoves them back up harder, splashes thrown up their sides and ends; the drum
// rides up past where it was, bobs, and holds while the people walk on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, END, endPose, HullWash, k01, KP, motion, PUL, SangamWorld, WaterBurst } from "./props";
import { deckY, Sangam, storyT, useGroup, Walk, WL, type View } from "./shots";
import type { V3 } from "../../three/daylight/stage";

/** from the end span's downstream edge, looking down along the row of drums' ends toward the bridge */
const EDGE: View = { pos: [58.2, 3.9, 10.4], look: [52.2, -0.2, 3.4], fov: 48 };
/** low on the water beside the near drum's downstream end, its waterline big in the frame */
const LOW: View = { pos: [55.6, 1.05, 7.9], look: [54.35, 0.3, 4.6], fov: 42 };
/** back and up: both drums, the span and the knot on it, the river heaving round them */
const WIDE: View = { pos: [61.5, 4.8, 12.5], look: [52.5, 0.4, 2.0], fov: 46 };
/** the knot's places: lanes across the upstream half of the road, rows a little apart */
const KNOT = Array.from({ length: 10 }, (_, i) => ({ z: -2.1 + (i % 4) * 0.55, x0: 46.6 + Math.floor(i / 4) * 0.8 - (i % 2) * 0.3 }));
/** how deep (metres) the knot presses the drums at most, and how far past level the river throws them back */
const DEEP = 0.4, OVER = 0.12;

const Deeper: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = storyT(p, f);
  const dhanse = m.at("धँसे", 25);
  const dhakka = Math.max(m.at("धक्का", 33), dhanse + 6);
  const pose = camPath(f, [
    KP(0, EDGE.pos, EDGE.look, EDGE.fov),
    KP(Math.max(2, dhanse - 12), LOW.pos, LOW.look, LOW.fov, 14),
    KP(dhakka + 2, WIDE.pos, WIDE.look, WIDE.fov, Math.max(20, p.beat.frames - dhakka - 2)),
  ], 22, 0.02, p.beat.frames);
  const load = 0.8;
  // the knot walks on and the drums sink bodily under it; on "धक्का" the river shoves them back up, past level, and they bob
  const walked = 1.45 * (f / p.fps);
  const on = k01(f, 2, Math.max(14, dhanse + 2));
  const shove = k01(f, dhakka - 2, 9);
  const bob = f > dhakka + 7 ? OVER * Math.exp(-(f - dhakka - 7) / 11) * Math.cos((f - dhakka - 7) * 0.38) : OVER * shove;
  const heave = -DEEP * on * (1 - shove) + bob;
  const e = endPose(t, load, 0, 0, heave);
  const axis = e.near.cy - WL;
  const group = useGroup("knot", KNOT.length);
  const at: V3[] = KNOT.map((k) => { const x = Math.min(END.x1 - 0.6, k.x0 + walked); return [x, deckY(x, k.z, t, load, 0, 0, heave), k.z]; });
  const kick = f >= dhakka ? Math.exp(-(f - dhakka) / 16) : 0;
  const surge = 0.25 * on + 0.75 * kick + 0.2 * shove;
  const tail = PUL.pontoon.length / 2;
  return (
    <SangamWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 3 ? 9 : 6}>
      <CamNow pose={pose} />
      <Sangam t={t} mode="river" load={load} heave={heave} gap={[-2.4, -0.2]} hit={dhanse} f={f}>
        <Walk list={group} at={at} t={t} stride={KNOT.map((k) => Math.min(walked, END.x1 - 0.6 - k.x0))} />
        {/* the water at work on both drums: foam climbing their sides as they sink, the swell heaving up on "धक्का" */}
        <HullWash x={END.near} axisY={axis} t={t} push={0.4 * on + 0.6 * kick} surge={surge} f={f} hit={dhakka} under={false} />
        <HullWash x={END.far} axisY={axis} t={t + 2} push={0.35 * on + 0.5 * kick} surge={0.85 * surge} f={f} hit={dhakka + 2} under={false} />
        {/* "धक्का": the shove throws water up their sides and off their ends */}
        {[[END.near + 0.95, 2.6], [END.near + 0.95, -1.4], [END.near, tail + 0.2], [END.far, tail + 0.2]].map(([x, z], i) => (
          <WaterBurst key={i} at={[x!, 0.03, z!]} t={(f - dhakka - i * 2) / p.fps} size={0.9 - 0.12 * i} dir={[i < 2 ? 0.4 : 0, 1, i < 2 ? 0 : 0.4]} seed={60 + i} count={260} murk={0.8} mist={0.35} />
        ))}
      </Sangam>
    </SangamWorld>
  );
};
export default Deeper;
