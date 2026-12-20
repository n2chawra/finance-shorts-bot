// SelfSeal: "यानी पानी जहाँ घुसे, वहीं अपना रास्ता बंद कर देता है।"
// Still looking down into the joint: "यानी": blue arrows push more water in from the clay; "घुसे": the yellow strip
// swells harder where it comes in, flashing; "रास्ता": the camera pulls back along the joint, green arrows pushing the
// water back out; "बंद": a cut on the word to the tunnel from inside, every joint lit green, the tunnel dry.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { JointBlocks, RingsInside } from "../../three/daylight/metro";
import { ForceArrows } from "../../three/Studied4";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, CutFlash, k01, MT, STRIP, Under } from "./props";

const SelfSeal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const yaani = m.at("यानी", 9);
  const ghuse = m.at("घुसे", 47);
  const raasta = m.at("रास्ता", 80);
  const band = m.at("बंद", 92);
  if (f >= band) {
    const g = f - band;
    const pose = camAt(g, [
      { at: 0, pos: [-9, MT.axis + 0.1, 0.9], look: [5, MT.axis + 0.7, -0.6], fov: 58 },
      { at: 1, pos: [-6.5, MT.axis + 0.1, 0.8], look: [7, MT.axis + 0.75, -0.7], fov: 58 },
    ], 50);
    return (
      <>
        <Under f={f} look={pose.look}>
          <Cam pose={pose} />
          <RingsInside x0={-24} x1={30} f={f} seams={k01(f, band, 14)} seamColor="#3ddc84" />
        </Under>
        <CutFlash f={f} at={band} />
      </>
    );
  }
  const pose = camAt(f, [
    { at: 0, pos: [0.08, 1.95, 0.42], look: [0, 1.08, -0.2], fov: 38 },
    { at: raasta, pos: [0.7, 2.3, 1.3], look: [0, 0.95, -0.4], fov: 42 },
  ], 14);
  const back = k01(f, raasta, 14);
  return (
    <>
      <Under f={f} look={pose.look}>
        <Cam pose={pose} />
        <pointLight position={[0.3, 2.5, 1.0]} intensity={13} distance={10} color="#ffe6c0" />
        <Punch f={f} hit={ghuse} at={[0, 1, -0.1]} amt={0.04}>
          <JointBlocks f={f} gap={0.07} swell={1} swellFill={1} bolt={1} wet={1} through={1 - back} beadsBack={0.25 + 1.2 * back}
            litStrip={0.3 + 0.7 * k01(f, ghuse, 6) * (1 - k01(f, ghuse + 16, 12))} stripColor={STRIP} beadScale={1.5} beadColor="#3fb2ff" clayAlpha={0.55} litGasket={0.15} />
        </Punch>
        <ForceArrows f={f} at={yaani + 2} end={raasta - 4} grow={10} color="#3fb2ff" width={0.012} forces={[-0.06, 0.06].map((x, i) => ({ from: [x, 1.12, -0.5] as [number, number, number], dir: [-x, 0, 1] as [number, number, number], len: 0.24, delay: i * 3 }))} />
        <ForceArrows f={f} at={raasta + 2} grow={10} color="#3ddc84" width={0.02} forces={[-0.12, 0, 0.12].map((x, i) => ({ from: [x * 0.3, 1.14, -0.2] as [number, number, number], dir: [x * 2, 0, -1] as [number, number, number], len: 0.45, delay: i * 2 }))} />
      </Under>
      <CutFlash f={f} at={band} />
    </>
  );
};
export default SelfSeal;
