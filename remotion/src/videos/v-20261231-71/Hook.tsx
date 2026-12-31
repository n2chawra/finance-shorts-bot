// Hook: "गंगा पर लोहे की सड़क तैर रही है, ऊपर हज़ारों लोग।"
// Frame 0 is the hole beat's moment (story.json first_ten): the river cut open beside the far end's last drum, the drum
// itself cut open, brown Ganga water jetting in through a hole in its far side and its downstream half filling, the
// corner of the deck over it tipping toward the river, the crowd's feet on the plates above; on "गंगा" the span jolts
// as it settles. "लोहे": cut to the hook's own shot, the whole steel road lying on the brown river from the sandy near
// bank, packed with pilgrims, no pillar under it. "तैर": the camera glides down along the bridge, the drums riding in a
// line on the current, and lands on "हज़ारों" at the deck edge near the far end, pilgrims packed on the plates, the drums sinking a
// little as more of them come on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, k01, KP, motion, SangamWorld } from "./props";
import { EDGE_MED, FLASH, Sangam, storyT } from "./shots";

const WIDE = { pos: [-30, 9.5, 19] as [number, number, number], look: [8, 0.4, -3] as [number, number, number], fov: 46 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = storyT(p, f);
  const ganga = m.at("गंगा", 12);
  const lohe = Math.max(m.at("लोहे", 32), ganga + 8);
  const tair = Math.max(m.at("तैर", 61), lohe + 12);
  const hazaron = Math.max(m.at("हज़ारों", 100), tair + 14);

  if (f < lohe) {
    // frame 0: the flooding drum, already filling; it settles on "गंगा"
    const flood = 0.34 + 0.4 * k01(f, 0, lohe + 4);
    const pose = camPath(f, [KP(0, FLASH.pos, FLASH.look, FLASH.fov)], 22, 0.06, lohe);
    return (
      <SangamWorld f={f} look={pose.look} shadowBox={6}>
        <CamNow pose={pose} />
        <Sangam t={t} mode="section" load={0.8} cut={0.8} flood={flood} hit={ganga} f={f} />
      </SangamWorld>
    );
  }

  // the hook's own shot: the bridge whole on the river, then along it to the far end's deck edge
  const pose = camPath(f, [
    KP(lohe, WIDE.pos, WIDE.look, WIDE.fov),
    KP(tair - 4, EDGE_MED.pos, EDGE_MED.look, EDGE_MED.fov, Math.max(36, hazaron + 12 - tair)),
  ], 22, 0.02, p.beat.frames);
  const blink = f < lohe + 6 ? Math.sin(((f - lohe) / 6) * Math.PI) : 0;
  const load = 0.3 + 0.06 * k01(f, hazaron - 4, 26);
  const far = pose.pos[1] > 8;
  return (
    <SangamWorld f={f} look={pose.look} shadowBox={far ? 40 : 14} exposure={1.3 + 0.8 * blink}>
      <CamNow pose={pose} />
      <Sangam t={t} mode="river" load={load} hit={hazaron} f={f} />
    </SangamWorld>
  );
};
export default Hook;
