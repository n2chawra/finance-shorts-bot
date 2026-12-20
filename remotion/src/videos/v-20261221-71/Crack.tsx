// Crack: "सुरंग में एक छोटा-सा छेद, और नदी यात्रियों पर भर आए।" (the what-if)
// The same cut, a train standing in the tunnel with its passengers at the windows; "छेद": one push in as a red crack
// splits the crown just ahead of the cab (a drip first, then the split); "नदी": brown river water jets in and splashes;
// "भर": pull back as it floods along the tunnel up the train's windows, the surface churning.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Jet, MetroTrain, TunnelHalf } from "../../three/daylight/metro";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, Diorama, k01, MT } from "./props";

const CX = 5; // the crack, just ahead of the cab

const Crack: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const chhed = m.at("छेद", 38);
  const nadi = m.at("नदी", 63);
  const bhar = m.at("भर", 85);
  // the train rolls to a stop under the crack's ring on "सुरंग" and stands
  const nose = 2 - 6 * (1 - k01(f, 0, 30));
  const pose = camAt(f, [
    { at: 0, pos: [-1, -23.4, 17], look: [1, -24.4, -1], fov: 46 },
    { at: chhed - 6, pos: [CX - 0.5, -24.2, 9], look: [CX, -23.2, -1], fov: 46 },
    { at: bhar, pos: [-2, -21.5, 25], look: [-1, -24.6, -1], fov: 46 },
  ], 22);
  const crack = k01(f, chhed, 10);
  const jet = k01(f, nadi - 2, 8);
  const flood = 0.62 * k01(f, nadi + 4, Math.max(24, bhar - nadi + 24));
  return (
    <Diorama f={f + 300} look={pose.look} dark={0.45}>
      <Cam pose={pose} />
      <Punch f={f} hit={chhed} at={[CX, MT.axis + MT.Ri, 0]} amt={0.035}>
        <TunnelHalf crackX={CX} crack={crack} flood={flood} spread={30} crackScale={2.2} f={f} floodFront={1.6} />
      </Punch>
      {/* a first drip from the crown before it splits (anticipation) */}
      {f > chhed - 14 && f < nadi && <mesh position={[CX, MT.axis + MT.Ri - 0.3 - ((f - (chhed - 14)) % 12) * 0.35, -0.6]} scale={0.13}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#b9a86e" toneMapped={false} /></mesh>}
      <Jet x={CX} f={f} k={jet} />
      <Punch f={f} hit={nadi + 2} at={[nose, MT.axis, 0]} amt={0.02}><MetroTrain x={nose} cars={3} people /></Punch>
    </Diorama>
  );
};
export default Crack;
