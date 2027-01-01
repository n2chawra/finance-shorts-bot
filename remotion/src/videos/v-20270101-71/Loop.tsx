// Loop: "जो अब ट्रेन से रामेश्वरम जाता है, उसके बगल में ऊपर यही वज़न लटके होते हैं।"
// Cut to the waiting train at the start of the bridge, the span down. Medium from just outside its cab, the home signal
// green ahead. "ट्रेन": the brakes come off, the engine rocks on its springs as it takes up, and the train rolls (the camera riding with the cab) past the signal onto the
// bridge. "रामेश्वरम": cut wide from above the strait, a little later: the train crossing onto the lowered span between the
// two towers over the sea. "बगल": down beside the mainland tower at track level: the coaches run past its column. "वज़न":
// up the column, which turns glass-like for a moment: inside it the counterweight hangs high at the top, under its sheave, out of the way (the
// train has run on below, out of the frame). "लटके": the camera settles back into the driver's view from the approach,
// the rails running ahead to the towers, the span down: exactly the hook's first view after the flash (shots.tsx DRIVER).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import { BridgeSignal, CamNow, camPath, k01, KS, motion, PambanTrain, PambanWorld, SIGNAL_AT, useGlassTowers, useSetRef } from "./props";
import { Bridge, DRIVER, seaT, type View } from "./shots";

/** where the train waited (its nose short of the signal, as in the signal beat) */
const STOP = SIGNAL_AT[0] - 3.5;
const CAB = (nose: number): View => ({ pos: [nose - 7, 15, 6.5], look: [nose + 6, 10, -3.6], fov: 44 });
const WIDE_V: View = { pos: [40, 34, 62], look: [-16, 10, 0], fov: 44 };
const SIDE_V: View = { pos: [-56, 17, 16], look: [-40, 11, 2], fov: 44 };
/** the near column of the mainland tower, its counterweight high at the top (span down) */
const WEIGHT_V: View = { pos: [-19, 31, 36], look: [-39.5, 27, 5], fov: 44 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const fps = p.fps;
  const t = seaT(p.beat.from, f, fps);
  const train = m.at("ट्रेन", 8);
  const ram = Math.max(m.at("रामेश्वरम", 36), train + 14);
  const bagal = Math.max(m.at("बगल", 74), ram + 16);
  const wazan = Math.max(m.at("वज़न", 98), bagal + 14);
  // the driver's view lands a second before the end at the latest, and holds exactly there
  const latke = Math.min(Math.max(m.at("लटके", 120), wazan + 6), end - 34);
  const settle = Math.min(end - 12, latke + 28);

  let pose: { pos: V3; look: V3; fov: number };
  let nose: number | null;
  let brake = 0;
  if (f < ram) {
    // riding with the cab: away from the signal on "ट्रेन", up to about 5 m/s by the cut
    const s = Math.max(0, (f - train) / fps);
    nose = STOP + 0.5 * 2.4 * s * s;
    brake = f < train ? 1 : 1 - k01(f, train, 6);
    const c = CAB(STOP);
    const base = camPath(f, [KS(0, c.pos, c.look, c.fov), KS(train, [c.pos[0] + 0.6, c.pos[1] - 0.4, c.pos[2] - 0.3], c.look, c.fov, 20)], 22, 0.0, end);
    const dx = nose - STOP;
    pose = { pos: [base.pos[0] + dx, base.pos[1], base.pos[2]], look: [base.look[0] + dx, base.look[1], base.look[2]], fov: base.fov };
  } else {
    // later: the train crossing at 12 m/s, its nose onto the span's start at the cut
    const s = (f - ram) / fps;
    nose = f < Math.min(wazan + 16, latke) ? -30 + 12 * s : null;
    pose = camPath(f, [
      KS(ram, WIDE_V.pos, WIDE_V.look, WIDE_V.fov),
      KS(ram + 1, [WIDE_V.pos[0] - 6, WIDE_V.pos[1] - 2, WIDE_V.pos[2] - 6], [WIDE_V.look[0] + 4, WIDE_V.look[1], WIDE_V.look[2]], WIDE_V.fov, Math.max(12, bagal - ram - 2)),
      KS(bagal, SIDE_V.pos, SIDE_V.look, SIDE_V.fov, 18),
      // up to the tower a little before "वज़न" (on "यही"), so the weight is on screen as it is named
      KS(wazan - 8, WEIGHT_V.pos, WEIGHT_V.look, WEIGHT_V.fov, 12),
      KS(latke, DRIVER.pos, DRIVER.look, DRIVER.fov, settle - latke),
    ], 22, 0.0, end);
    // the last frames: exactly the driver's view (no sway)
    if (f >= settle) pose = { pos: DRIVER.pos, look: DRIVER.look, fov: DRIVER.fov };
  }

  // "वज़न": the tower turns glass-like for a moment so the weight high inside it shows, solid again as the camera
  // settles into the driver's view
  const ref = useSetRef();
  useGlassTowers(ref, k01(f, wazan - 8, 8) * (1 - k01(f, latke + 4, 10)));
  const far = f >= ram && f < bagal;
  return (
    <PambanWorld f={f} look={pose.look} shadowBox={far ? 110 : 70}>
      <CamNow pose={pose} />
      <group ref={ref}>
        <Bridge lift={0} t={t}>
          <BridgeSignal aspect="green" />
          {nose !== null && <PambanTrain nose={nose} coaches={2} roll={nose} brake={brake} t={f} hit={train} />}
        </Bridge>
      </group>
    </PambanWorld>
  );
};
export default Loop;
