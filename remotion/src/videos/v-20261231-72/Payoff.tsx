// Payoff: "यानी {fact1} दूर ये लोहे का पेड़ है: शाखों से लहर निकलती, जड़ें चट्टान पीतीं।"
// Cut up into the open air over the sea. "दूर": the camera rises high over the swell: the platform alone with no land in
// sight, and the yellow marker buoy over its export line toward the shore bobbing in the foreground, its plate carrying
// the distance (params.fig.k). "पेड़": in to the platform as the near sea is cut away: its legs run down to the seabed like a
// trunk under the deck's crown. "शाखों": a breaking crest runs straight through the open legs. "जड़ें": cut down into the
// section: the bent wells spread out under the seabed to both sides like roots, oil beads running up them to the deck.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import { BedWorld, CamNow, camPath, k01, KB, KS, MarkerBuoy, motion, ReservoirGlow, SeaWorld, Tag, WaterBurst } from "./props";
import { Bed, Platform, faceCam, seaT, type View } from "./shots";

type Params = { fig?: { k?: string } };

// every sea camera stays well inside the sky dome (300 m round the platform)
const LOW: View = { pos: [120, 34, 170], look: [30, 4, 40], fov: 44 };
const HIGH: View = { pos: [130, 92, 172], look: [20, 0, 30], fov: 44 };
const TRUNK: View = { pos: [72, -6, 132], look: [2, -18, 0], fov: 46 };
/** the marker buoy, between the camera and the platform, so its plate sits mid-frame */
const BUOY: V3 = [50, 0, 40];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const fig = (p.beat.params as Params).fig ?? {};
  const door = m.at("दूर", 10);
  const ped = Math.max(m.at("पेड़", 44), door + 14);
  const shakhon = Math.max(m.at("शाखों", 64), ped + 10);
  const jaden = Math.max(m.at("जड़ें", 104), shakhon + 14);

  if (f < jaden) {
    const pose = camPath(f, [
      KS(0, LOW.pos, LOW.look, LOW.fov),
      KS(door, HIGH.pos, HIGH.look, HIGH.fov, 30),
      KS(ped, TRUNK.pos, TRUNK.look, TRUNK.fov, 30),
    ], 22, 0.0, jaden);
    // the buoy's plate rides with its bob
    const bob = 0.5 * Math.sin(t * 1.3);
    const plate: V3 = [BUOY[0], BUOY[1] + 8.5 + bob, BUOY[2]];
    return (
      <SeaWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 60 ? 120 : 60}>
        <CamNow pose={pose} />
        <Platform f={f} t={t} cutSea={k01(f, ped - 4, 18)} hit={shakhon} wave={0.8}>
          <MarkerBuoy at={BUOY} t={t} />
          {/* "शाखों": the crest bursts white off each column of legs as it runs straight through them */}
          {[-19.2, -6, 6, 19.2].map((x, i) => {
            const at = shakhon + Math.round(((x + 21) / 9) * p.fps);
            return f >= at && [11.4, -11.4].map((z, j) => (
              <WaterBurst key={`${i}${j}`} at={[x - 0.6, 1, z]} t={(f - at) / p.fps} size={10 - i} dir={[0.8, 1, 0.1 * Math.sign(z)]} seed={120 + i * 2 + j} count={280} mist={0.1} murk={0.12} />
            ));
          })}
          <Tag at={plate} w={16} ry={faceCam(plate, pose.pos)} text={fig.k ?? ""} bg="#d79a12" f={f} hit={door + 6} out={ped + 4} />
        </Platform>
      </SeaWorld>
    );
  }

  // "जड़ें": the roots, under the seabed
  const pose = camPath(f, [
    KB(jaden, [14, -74, 350], [0, -104, 0], 48),
    KB(jaden + 1, [0, -84, 330], [0, -110, 0], 48, Math.max(20, p.beat.frames - jaden)),
  ], 22, 0.0, p.beat.frames);
  return (
    <BedWorld f={f} look={pose.look}>
      <CamNow pose={pose} />
      <Bed t={t} flow={1} drill={1} wells={[1, 1, 1]} />
      <ReservoirGlow half={115} k={0.4} f={f} />
    </BedWorld>
  );
};
export default Payoff;
