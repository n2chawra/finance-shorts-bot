// Hook: "हुगली के नीचे कोलकाता मेट्रो, फिर भी सुरंग सूखी?"
// Frame 0: the Hooghly cut open, the ferry whole on the brown water, the lit metro already running in the tunnel deep
// under the bed (the subject named in the first frame); "नीचे": red weight arrows press down from the river onto the
// tunnel's crown; "मेट्रो": one push down to the train racing past, its passengers in the windows; "सूखी": the camera
// slides to the cab, its headlights on the dry track ahead.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { MetroTrain, MT as MTK, TunnelHalf } from "../../three/daylight/metro";
import { ForceArrows } from "../../three/Studied4";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, Diorama, FIRST, ferryAt, k01 } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const neeche = m.at("नीचे", 29);
  const metro = m.at("मेट्रो", 63);
  const sookhi = m.at("सूखी", 100);
  // the train is in the tunnel from frame 0 and keeps running
  const nose = -2 + f * 0.42;
  const pose = camAt(f, [
    FIRST,
    // a slow settle while the line names the river (same size)
    { at: 2, pos: [5, -6, 48], look: [3, -14.5, 0], fov: 44 },
    { at: metro, pos: [nose - 6, -23.2, 15], look: [nose - 7, -24.6, -1], fov: 46 },
    { at: sookhi, pos: [nose + 2.5, -23.6, 14], look: [nose + 0.5, -25.2, -1], fov: 46 },
  ], 26);
  const crown = MTK.axis + MTK.Ro + 0.4;
  return (
    <Diorama f={f} look={pose.look} dark={0.45 * k01(f, neeche, 20)} ferryX={ferryAt(f)}>
      <Cam pose={pose} />
      <TunnelHalf />
      <ForceArrows f={f} at={neeche} end={metro + 10} grow={16} color="#e8432f" width={0.45}
        forces={[-6, 0, 6, 12].map((x, i) => ({ from: [x, -1.2, 1] as [number, number, number], dir: [0, -1, 0] as [number, number, number], len: -1.2 - crown, delay: i * 3 }))} />
      <Punch f={f} hit={metro} at={[nose, MTK.axis, 0]} amt={0.025}><MetroTrain x={nose} cars={4} people /></Punch>
    </Diorama>
  );
};
export default Hook;
