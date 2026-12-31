// Stand: "पर इतना भारी शहर, {fact2} गहरे पानी में टिका किस पर है?"
// Cut to the platform with the near sea cut away down to the seabed. "भारी": from the heavy decks (the quarters, the
// cranes, the separators) the camera tilts down the legs into the water while red and white bands paint down the
// south-east leg from the surface. "गहरे": wide, the camera sinks along the leg through darkening blue water, the bands
// running all the way down, and a plate at their foot carries the depth (params.fig.d). "टिका": close on the feet: the
// legs reach the seabed mud in the gloom.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import { CamNow, camPath, DepthStaff, k01, KS, legAt, motion, SeaWorld, SourceLine, Tag } from "./props";
import { Platform, add, faceCam, seaT, type View } from "./shots";

type Params = { fig?: { d?: string } };

const DECKS: View = { pos: [50, 37, 70], look: [6, 25, 4], fov: 44 };
const TILT: View = { pos: [48, 22, 70], look: [12, 2, 8], fov: 44 };
const DEEP: View = { pos: [46, -30, 130], look: [10, -40, 0], fov: 48 };
/** the south-east leg's foot on the mud, the plate above it whole in frame */
const FEET: View = { pos: [46, -60, 58], look: [26, -67.5, 18], fov: 44 };

const Stand: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const fig = (p.beat.params as Params).fig ?? {};
  const bhari = m.at("भारी", 12);
  const gehre = Math.max(m.at("गहरे", 54), bhari + 14);
  const tika = Math.max(m.at("टिका", 84), gehre + 14);
  const pose = camPath(f, [
    KS(0, DECKS.pos, DECKS.look, DECKS.fov),
    KS(bhari, TILT.pos, TILT.look, TILT.fov, 26),
    KS(gehre, DEEP.pos, DEEP.look, DEEP.fov, 30),
    KS(tika, FEET.pos, FEET.look, FEET.fov, 22),
  ], 22, 0.0, p.beat.frames);
  // the plate at the staff's foot, turned to the camera
  const plate: V3 = add(legAt(7, -62), [2.4, 0, 2.6]);
  return (
    <>
    <SeaWorld f={f} look={pose.look} shadowBox={60}>
      <CamNow pose={pose} />
      <Platform f={f} t={t} cutSea={1} wave={0.75}>
        <DepthStaff leg={7} k={k01(f, bhari, Math.max(16, gehre + 10 - bhari))} />
        <Tag at={plate} w={9} ry={faceCam(plate, pose.pos)} text={fig.d ?? ""} bg="#c83a26" f={f} hit={gehre + 8} />
      </Platform>
    </SeaWorld>
    <SourceLine p={p} />
    </>
  );
};
export default Stand;
