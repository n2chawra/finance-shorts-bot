// Joint: "पर हर रिंग में जोड़ हैं, तो पानी वहाँ से क्यों नहीं आता?"
// Inside the finished tunnel looking along it, rings of concrete segments; "जोड़": every joint lights orange, the glow
// running ring by ring down the tunnel (a joint at every ring); "पानी": a cut on the word to one joint seen from above,
// the wet clay behind it see-through, big blue water beads creeping out of the clay toward the gap; "क्यों": the beads
// crowd at the mouth of the gap, pressing in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { JointBlocks, RingsInside } from "../../three/daylight/metro";
import { ForceArrows } from "../../three/Studied4";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, CutFlash, k01, MT, Under } from "./props";

const Joint: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const jod = m.at("जोड़", 29);
  const pani = m.at("पानी", 53);
  const kyon = m.at("क्यों", 72);
  if (f < pani) {
    // the tunnel from inside: a slow walk along it, then the seams light on "जोड़"
    const pose = camAt(f, [
      { at: 0, pos: [-10, MT.axis + 0.1, 1.0], look: [4, MT.axis + 0.6, -0.6], fov: 58 },
      { at: 1, pos: [-7.5, MT.axis + 0.1, 0.9], look: [6, MT.axis + 0.7, -0.7], fov: 58 },
    ], Math.max(30, pani));
    return (
      <>
        <Under f={f} look={pose.look}>
          <Cam pose={pose} />
          <Punch f={f} hit={jod} at={[0, MT.axis, 0]} amt={0.015}><RingsInside x0={-24} x1={30} f={f} seams={k01(f, jod - 2, 16)} /></Punch>
        </Under>
        <CutFlash f={f} at={pani} />
      </>
    );
  }
  // one joint from above: the lining's two edges, the gap, the clay behind
  const g = f - pani;
  const pose = camAt(g, [
    { at: 0, pos: [0.55, 2.5, 1.3], look: [0, 1.0, -0.55], fov: 44 },
    { at: 1, pos: [0.45, 2.35, 1.1], look: [0, 1.0, -0.5], fov: 42 },
  ], 60);
  return (
    <>
    <Under f={f} look={pose.look}>
      <Cam pose={pose} />
      <pointLight position={[0.6, 2.8, 1.6]} intensity={16} distance={12} color="#ffe6c0" />
      <Punch f={f} hit={pani} at={[0, 0, -0.15]} amt={0.02}>
        <JointBlocks f={f} gap={0.16} swell={0} bolt={0} wet={k01(f, pani, 10)} through={0.3 * k01(f, kyon, 14)} beadScale={2.2} beadColor="#3fb2ff" clayAlpha={0.55} />
      </Punch>
      <ForceArrows f={f} at={kyon} grow={12} color="#3fb2ff" width={0.025} forces={[-0.3, 0, 0.3].map((x, i) => ({ from: [x, 1.15, -0.95] as [number, number, number], dir: [-x * 0.9, 0, 1] as [number, number, number], len: 0.5, delay: i * 3 }))} />
    </Under>
    <CutFlash f={f} at={pani} />
    </>
  );
};
export default Joint;
