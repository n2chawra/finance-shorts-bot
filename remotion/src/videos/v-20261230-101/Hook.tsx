// Hook: "The Blackbird spy plane leaked fuel just sitting on the ramp."
// Frame 0 flashes forward (first_ten.flash_from = climb) for about half a second: the jet lifting off over the desert
// trailing fuel mist. Then the dawn ramp low beside the nose gear: the whole black jet on its gear, drops falling from
// its belly seams into a puddle that spreads. "Blackbird": the name tag writes on by the nose; "leaked": a run of drops
// breaks from the forward seam (close, low in front of the near intake, the drop's whole fall in frame); "sitting": the
// puddle widens as the camera glides back out to the whole jet on its ramp (animator, round 1).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { WordCam } from "../../three/index";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { BBR } from "../../three/daylight/blackbirdramp";
import { camKeys, inAir, Jet, k01, onRamp, RAMP, RampStage, SkyStage, slow } from "./props";

/** the animator's camera (round 1), the same as params.camera */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "ramp" }, { at: "leaked", size: "close", on: "belly2" }, { at: "sitting", size: "medium", on: "ramp" }];

const FLASH = 16;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const name = m.at("blackbird", 8);
  const leaked = m.at("leaked", 30);
  const sitting = m.at("sitting", 48);
  if (f < FLASH) {
    return (
      <SkyStage f={f} speed={1.6} deck={-34}>
        <Camera3D keys={[{ f: 0, pos: [30, -12, 40], look: [-14, 1, 0], fov: 38 }]} seed="v101-flash" />
        <Jet f={f + 300} pitch={0.32} burn={1} trail={0.85} trailLen={30} trailDot={6} streaks={0.4} />
      </SkyStage>
    );
  }
  const puddle = 0.45 + 0.25 * k01(f, sitting, 40) + 0.002 * f;
  return (
    <RampStage f={f}>
      <Camera3D keys={slow(camKeys(p, RAMP, CAMS), 34)} seed="v101-hook" />
      <Focus at={onRamp([BBR.seams[0]![0], -0.6, BBR.seams[0]![2]])} range={14} />
      <Jet f={f} at={[0, onRamp([0, 0, 0])[1], 0]} gear drips={0.6 + 0.4 * k01(f, leaked, 8)} rate={2.2} puddle={puddle} hit={[leaked]} />
      <Label3D at={onRamp([-0.6, 0.42, 0.4])} offset={[0.4, 1.6, 0]} text="BLACKBIRD" sub="Lockheed spy plane" start={name} px={60} dot={0.1} />
      {/* the dawn rim along the chine as the name lands */}
      <pointLight position={[24, 6, 10]} intensity={30 * k01(f, name, 14)} distance={40} color="#ffcf9a" />
    </RampStage>
  );
};
export default Hook;
