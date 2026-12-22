// Heights: "सिलेंडर की गैस सबसे ऊपर, पेट्रोल नीचे, डीज़ल और नीचे।"
// At the top of the column: on "गैस" pale gas rushes out of the very top into the overhead line and its "LPG गैस" sign
// drops in; the camera tilts down the tower: on "पेट्रोल" gold petrol runs out of the high side pipe under its sign;
// "डीज़ल": lower again, brown diesel runs out of its pipe under its sign; the camera eases back so the three signs
// stand one above the other on the tower, the order you can read.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, CrudeColumn, FlowLine, k01, motion, Tag, World } from "./props";
import { PET_TAG } from "./shots";

const Heights: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gas = m.at("गैस", 26);
  const pet = m.at("पेट्रोल", 55);
  const dsl = m.at("डीज़ल", 79);
  const pose = camPath(f, [
    { at: 0, pos: [12.5, 52.5, 16], look: [2.2, 49.8, -0.4], fov: 42 },
    { at: pet - 12, pos: [13, 44.5, 14], look: [4.2, 42.6, 0], fov: 42, glide: 22 },
    { at: dsl - 14, pos: [13, 33.5, 14], look: [4.2, 31.2, 0], fov: 42, glide: 22 },
    { at: dsl + 4, pos: [16.0, 41.6, 26.5], look: [4.5, 41.4, 0], fov: 52, glide: 26 },
  ], 22, 0.02, 112);
  return (
    <World f={f} look={pose.look} shadowBox={40}>
      <CamNow pose={pose} />
      <Punch f={f} hit={gas} at={[0, 50, 0]} amt={0.01}>
        <CrudeColumn t={f + 1200} cut={0} inside={false} flows={{ gas: 0.012, naphtha: 0.012, kero: 0.012, diesel: 0.012 }} />
      </Punch>
      <FlowLine run="gas" fluid="gas" t={f} k={k01(f, gas - 6, 30)} />
      <FlowLine run="naphtha" fluid="naphtha" t={f} k={k01(f, pet - 6, 26)} />
      <FlowLine run="kero" fluid="kero" t={f} k={k01(f, pet + 10, 26)} />
      <FlowLine run="diesel" fluid="diesel" t={f} k={k01(f, dsl - 6, 26)} />
      <Tag at={[5.4, 52.2, 1.4]} w={3.2} ry={0.6} text="LPG गैस" bg="#2f86c8" f={f} hit={gas} />
      <Tag {...PET_TAG} w={3.2} text="पेट्रोल" bg="#e0a10a" f={f} hit={pet} />
      <Tag at={[6.6, 30.0, 1.6]} w={3.2} ry={0.6} text="डीज़ल" bg="#8a4510" f={f} hit={dsl} />
    </World>
  );
};
export default Heights;
