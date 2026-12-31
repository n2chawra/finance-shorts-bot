// Turntable: an ONGC Mumbai High production platform in a monsoon swell, a breaking crest running through its jacket.
// Close-ups: the splash zone from low over the water (a wave bursting on the legs and through the X-braces, rust and
// growth on the steel, the boat landing with its fenders and ladder, the riser bundle in its guard); then the topsides
// from the south-west (pedestal crane and lattice boom, lifeboats in their davits, the living quarters and helideck,
// separators and pipe rack, the flare boom and its flame).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { MumbaiHigh, MH } from "../../three/daylight/offshore";

const ModelPlatform: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <ModelTurntable size={MH.size} at={MH.centre} ground="#0f3541"
      close={[{ look: [-9, 2, 12.5], from: [16, 7, 54] }, { look: [6, 38, -8], from: [-62, 56, -78] }]}>
      <MumbaiHigh t={1.5 + f / fps} wave={0.75} breakAt={-3.4} />
    </ModelTurntable>
  );
};
export default ModelPlatform;
