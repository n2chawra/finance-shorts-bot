// Stop: "stopping short of the cars, and all {fact1} passengers and {fact2} crew live."
// The end of the slide: on "stopping" (wide) the jet grinds to a stop on its nose, dust rolling ahead; on "cars"
// (medium) the drag strip's cars and people stand a little way beyond its nose; on "passengers" the doors open, slides
// spill out and people slide down, the count writing on by the door; on "crew" (close on the door) a crew member stands
// in it helping, the crew count beside; on "live" people gather on the grass beside the jet.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, type CamAnchor } from "../../three/index";
import { B767 } from "../../three/daylight/b767";
import { Visitor } from "../../three/daylight/blackbirdramp";
import { A, aim, camKeys, IllTag, Jet, k01, lerp, PrairieStage, RUNWAY_X } from "./props";

type P = { fig?: { passengers?: string; crew?: string } };

/** the jet stops here (world x of its origin); the cars start about 150 m beyond its nose */
const STOP = RUNWAY_X + 1125 - 150 - 26;
/** the forward left door (the jet frame, -z side) and the slide's foot on the grass */
const DOOR: [number, number, number] = [18.5, 4.2, -2.6];

const S: Record<string, CamAnchor> = {
  ...A,
  // high behind the stopped jet: it fills the lower frame, the drag strip's cars and people just beyond its nose
  cars: aim([-44, 28, -2], [110, -25, 0], 1),
  slides: { look: [16, 2, -8], dir: [0.35, 0.22, -0.91], d: 30 },
  door: { look: [DOOR[0], DOOR[1] - 0.5, DOOR[2] - 1], dir: [0.3, 0.1, -0.95], d: 12 },
};

const Stop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const stopping = m.at("stopping", 4);
  const passengers = m.at("passengers", 40);
  const crew = m.at("crew", 62);
  const live = m.at("live", 76);
  const fig = (p.beat.params as P).fig ?? {};
  const roll = lerp(30, 0, k01(f, stopping - 4, 24, (x) => 1 - Math.pow(1 - x, 2)));
  const slide = k01(f, passengers, 14);
  const out = k01(f, passengers + 6, 60, (x) => x);
  return (
    <PrairieStage f={f} alt={0} slide={STOP - roll} overlay={<><IllTag /><SourceLine p={p} y={250} /></>}>
      <Camera3D keys={camKeys(p, S)} seed="v102-stop" />
      <Focus at={[DOOR[0], 2, DOOR[2]]} range={40} />
      <Jet f={f + 1000} slip={0} noseGear={0} rat={1} hit={[stopping, crew]}>
        {/* the inflated slide from the forward door down to the grass */}
        <group position={DOOR} rotation-x={-0.75 * slide}>
          <mesh position={[0, -2.6 * slide, -2.6 * slide]} rotation-x={0.78} scale={[1, Math.max(0.01, slide), 1]}>
            <boxGeometry args={[1.8, 0.4, 7.4]} />
            <meshStandardMaterial color="#f0c419" roughness={0.6} />
          </mesh>
        </group>
        {/* a crew member in the doorway */}
        {f >= crew - 4 && <group position={[DOOR[0], DOOR[1] - 1.6, DOOR[2] + 0.3]} rotation-y={Math.PI}><Visitor coat="#1f3a66" point={k01(f, crew, 10)} /></group>}
      </Jet>
      {/* people off the slide, walking out onto the grass and gathering */}
      {Array.from({ length: 12 }, (_, i) => {
        const k = Math.min(1, Math.max(0, out * 12 - i));
        if (k <= 0) return null;
        const g = k01(f, live, 40);
        return (
          <group key={i} position={[16 + (i % 4) * 1.6 - 6 * g, 0, -9 - k * 6 - Math.floor(i / 4) * 2 - 8 * g]} rotation-y={Math.PI * 0.9}>
            <Visitor coat={["#365f8c", "#b8483a", "#e2c25a", "#3f7a52", "#efefe8", "#2b3c5a"][i % 6]} kid={i % 5 === 4} walk={k < 1 || g < 1 ? f * 0.3 + i : 0} />
          </group>
        );
      })}
      <FigLabel3D fig={fig.passengers ?? ""} caption="passengers" at={[DOOR[0] - 3, DOOR[1] + 3.2, DOOR[2] - 1]} start={passengers - 4} count={18} px={80} />
      <FigLabel3D fig={fig.crew ?? ""} caption="crew" at={[DOOR[0] + 3, DOOR[1] + 3.2, DOOR[2] - 1]} start={crew - 4} count={14} px={80} />
    </PrairieStage>
  );
};
export default Stop;
