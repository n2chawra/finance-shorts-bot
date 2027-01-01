// Who: "पर {fact3} का ये स्टील उठाता कौन है? वो टावर में छिपा है।"
// Cut to the lift span itself, alongside its south truss at deck level, the camera riding up with it as it rises. From
// the first frame the camera runs along the truss, rivets and girders sliding past, and a painted plate on the girder
// carries the span's weight (params.fig.weight) as it is spoken; "का": the span kicks up a notch as its ropes take up
// (a Jolt on the lift; the camera rides on without it, so the truss jumps in the frame); "स्टील": the run goes on along
// the steel. "उठाता": wide
// from the south-east: the whole span rising slowly between the towers. "कौन": up the wire ropes from the span's east
// corner toward the machine room on top. "टावर": close over the tower top: the ropes run over the sheave and down
// inside the column, the whole tower top in frame. "छिपा": a slow push as they vanish down into the closed column.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import { CamNow, camPath, Jolt, k01, KS, motion, PambanWorld, PB, SourceLine, spanY, Tag } from "./props";
import { Bridge, faceCam, seaT, type View } from "./shots";

type Params = { fig?: { weight?: string } };

// span-relative views (y from the lowered span; the camera rides up with it), alongside the south truss at deck level
const ALONG_A: View = { pos: [-19, 8.3, 8.6], look: [-8, 8.7, 3.4], fov: 44 };
const ALONG_B: View = { pos: [-9, 8.3, 8.2], look: [2, 8.7, 3.4], fov: 44 };
const ALONG_C: View = { pos: [1, 8.4, 8.2], look: [12, 8.9, 3.4], fov: 44 };
// world views
/** the whole span between the towers from the south-east, looking down so the sea fills the rest */
const WIDE: View = { pos: [78, 52, 112], look: [0, 19, 0], fov: 44 };
/** up the ropes from the span's east corner to the tower top */
const ROPES_UP: View = { pos: [58, 22, 28], look: [37, 30, 5], fov: 42 };
/** over the east tower's near column top: sheave, ropes over it and down inside */
const TOP: View = { pos: [62, 43, 36], look: [39.5, 32, 5], fov: 42 };
/** a slow push on the whole tower top: the ropes drop over the sheave into the closed column */
const INTO: View = { pos: [57, 40.5, 29], look: [39.5, 30, 5.5], fov: 42 };

/** the plate on the south truss, a little east of the camera's start, at eye height */
const PLATE_REL: V3 = [-7.5, 8.6, PB.span.trussZ + 0.5];

const Who: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const end = p.beat.frames;
  const fig = (p.beat.params as Params).fig ?? {};
  const steel = m.at("स्टील", 40);
  // the ropes take up between the figure and "स्टील" (on "का" once the script names it as an event)
  const ka = Math.min(steel - 4, m.at("का", Math.round(steel * 0.55)));
  const uthata = Math.max(m.at("उठाता", 52), steel + 8);
  const kaun = Math.max(m.at("कौन", 64), uthata + 10);
  const tower = Math.max(m.at("टावर", 88), kaun + 12);
  const chhipa = Math.max(m.at("छिपा", 104), tower + 10);

  // the span rises on through the beat (from part way up) and is fully up a second before the end
  const lift = 0.6 + 0.4 * k01(f, 0, Math.max(30, end - 30));
  const L = spanY(lift);
  const raw = camPath(f, [
    KS(0, ALONG_A.pos, ALONG_A.look, ALONG_A.fov),
    KS(2, ALONG_B.pos, ALONG_B.look, ALONG_B.fov, Math.max(16, steel - 2)),
    KS(steel, ALONG_C.pos, ALONG_C.look, ALONG_C.fov, Math.max(12, uthata - steel + 6)),
    KS(uthata, WIDE.pos, WIDE.look, WIDE.fov, 20),
    KS(kaun, ROPES_UP.pos, ROPES_UP.look, ROPES_UP.fov, 22),
    KS(tower, TOP.pos, TOP.look, TOP.fov, 20),
    KS(chhipa, INTO.pos, INTO.look, INTO.fov, 22),
  ], 22, 0, end);
  // the along-the-truss keys ride up with the span (a little slower, so the rise shows against the towers and sea)
  const ride = (1 - k01(f, uthata, 20)) * 0.9 * L;
  const pose = { pos: [raw.pos[0], raw.pos[1] + ride, raw.pos[2]] as V3, look: [raw.look[0], raw.look[1] + ride, raw.look[2]] as V3, fov: raw.fov };
  return (
    <>
      <PambanWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 45 ? 110 : 40}>
        <CamNow pose={pose} />
        {/* the span kicks up on "का" as the ropes take up (the plate on its truss with it) */}
        <Jolt f={f} hit={ka} amp={0.008}>
          {(j) => {
            const plate: V3 = [PLATE_REL[0], PLATE_REL[1] + spanY(lift + j), PLATE_REL[2]];
            return (
              <Bridge lift={lift + j} t={t} approach={6}>
                <Tag at={plate} w={1.6} ry={faceCam(plate, pose.pos)} text={fig.weight ?? ""} bg="#c83a26" f={f} hit={4} />
              </Bridge>
            );
          }}
        </Jolt>
      </PambanWorld>
      <SourceLine p={p} />
    </>
  );
};
export default Who;
