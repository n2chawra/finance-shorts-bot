// Why: "तो {fact3} का ये लोहा, टिका क्यों है?"
// From the hole beat's medium view, the what-if runs back in plain sight: the water drains out of the drum, it rises level
// and its shell closes, dry and whole again. A pilgrims' handcart of sacks rolls onto the end span and the drums take
// it. "लोहा": close on the riveted steel side of the near drum, its weight stencilled on a plate on the hull (from
// params.fig), the plate brightening as it is said. "टिका": back to medium: the hull still riding high, the waterline
// steady on it while the cart and the crowd's weight pass over.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, END, endPose, HandCart, HullStencil, k01, KP, motion, PEEPA, SangamWorld, SourceLine } from "./props";
import { deckY, SEC_MED, Sangam, storyT, WL, type View } from "./shots";
import type { V3 } from "../../three/daylight/stage";

type Params = { fig?: { w?: string } };

const CLOSE: View = { pos: [58.4, 1.3, -0.5], look: [55.1, 0.5, -1.55], fov: 42 };
const MED: View = { pos: [62.5, 3.4, 7.5], look: [54.3, 0.3, -0.5], fov: 44 };
/** where on the near drum's flank the plate sits: an angle down from its top toward the camera side, and along it */
const TH = 0.95, ALONG = -1.55;

const Why: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = storyT(p, f);
  const fig = (p.beat.params as Params).fig ?? {};
  const loha = m.at("लोहा", 43);
  const tika = Math.max(m.at("टिका", 51), loha + 6);
  const pose = camPath(f, [
    KP(0, SEC_MED.pos, SEC_MED.look, SEC_MED.fov),
    KP(Math.max(14, loha - 18), CLOSE.pos, CLOSE.look, CLOSE.fov, 18),
    KP(tika + 4, MED.pos, MED.look, MED.fov, 22),
  ], 22, 0.02, p.beat.frames);
  // the what-if runs back: drained, level, shut
  const flood = 1 - k01(f, 0, 20);
  const cut = 0.8 * (1 - k01(f, 8, 18));
  const load = 0.9;
  // the cart rolls on along a clear lane, its weight settling the drums a little
  const cartX = 50.7 + 4.2 * k01(f, 0, p.beat.frames + 20);
  const extra = 0.1 * k01(f, 6, 40);
  const e = endPose(t, load, flood, extra);
  const axis = e.near.cy - WL;
  const plateAt: V3 = [END.near + PEEPA.radius * Math.sin(TH) + 0.012, axis + PEEPA.radius * Math.cos(TH), ALONG];
  const cartAt: V3 = [cartX, deckY(cartX, 1.2, t, load, flood, extra), 1.2];
  return (
    <SangamWorld f={f} look={pose.look} shadowBox={6} overlay={<SourceLine p={p} />}>
      <CamNow pose={pose} />
      <Sangam t={t} mode="section" load={load} cut={cut} flood={flood} extra={extra} gap={[0.35, 2.05]} hit={tika} f={f}>
        <HandCart at={cartAt} tilt={e.tilt} />
        <HullStencil at={plateAt} n={[Math.sin(TH), Math.cos(TH), 0]} text={String(fig.w ?? "").replace(/\s*tonnes?$/i, " टन")} w={0.9} k={k01(f, loha - 8, 8)} f={f} hit={loha} />
      </Sangam>
    </SangamWorld>
  );
};
export default Why;
