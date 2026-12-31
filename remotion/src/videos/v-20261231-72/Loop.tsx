// Loop: "पापा की गाड़ी का कुछ डीज़ल, ऐसी ही लहरों के नीचे से आता है।"
// Back at the platform with the near sea cut away (match), on the seabed by the south-east legs where the export line
// leaves the riser's foot. "गाड़ी": the camera runs along the line on the seabed toward the shore. "डीज़ल": close on a window
// cut in the pipe: dark oil beads running along inside it toward the shore. "लहरों": the camera rises up past the legs and
// breaks the surface as the sea closes over the cut, a breaking crest bursting white on the legs, the hook's opening view.
// "नीचे": the wave foams down the legs into the water; the last frame is frame 0's framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, ExportPipe, k01, KS, motion, PIPE, SeaWorld } from "./props";
import { FLASH, Platform, seaT } from "./shots";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const gaadi = m.at("गाड़ी", 10);
  const diesel = Math.max(m.at("डीज़ल", 30), gaadi + 8);
  const lahron = Math.max(m.at("लहरों", 70), diesel + 16);
  const neeche = Math.max(m.at("नीचे", 92), lahron + 10);
  const w = (PIPE.window[0] + PIPE.window[1]) / 2;
  const pose = camPath(f, [
    // on the seabed by the south-east legs: the riser's foot and the line leaving it in its trench
    KS(0, [70, -62, 42], [30, -72, 14], 46),
    // along the line toward the shore, looking back at the legs it came from
    KS(gaadi, [w + 14, -66, 36], [w - 8, -73.5, 16], 46, 30),
    // close on the window in the pipe, leg 7 beyond it
    KS(diesel, [w + 5, -70, 31], [w - 2, -74.4, 16], 44, 22),
    KS(lahron, FLASH.pos, FLASH.look, FLASH.fov, Math.max(20, neeche - lahron + 6)),
  ], 22, 0.0, p.beat.frames);
  // the sea closes over the cut as the camera comes up through it; the crest reaches the west legs just after "लहरों"
  const cut = 1 - k01(f, lahron + 6, 16);
  return (
    <SeaWorld f={f} look={pose.look} shadowBox={pose.pos[1] < -40 ? 30 : 60}>
      <CamNow pose={pose} />
      <Platform f={f} t={t} cutSea={cut} hit={lahron + 8}>
        {cut > 0.02 && <ExportPipe f={f} flow={k01(f, diesel - 4, 14)} />}
      </Platform>
    </SeaWorld>
  );
};
export default Loop;
