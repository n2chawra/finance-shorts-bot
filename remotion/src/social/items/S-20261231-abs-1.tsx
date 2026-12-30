/**
 * S-20261231-abs-1 (post, part_for quiz): up at the wire beside a lattice tower, in early light over farmland: big in the
 * frame the small dumbbell clamped under the stranded conductor, behind it the wire's clamp, the brown discs, the arm and
 * the tower. The picture never says what the dumbbell does. Model: art-20261231-abs-1.tsx.
 */
import React from "react";
import { DayStage } from "../../three/daylight/stage";
import { BRANDS, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import type { Pose } from "./art-20261225-abs-1";
import { LineScene, LongCam } from "./art-20261231-abs-1";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const POSE: Pose = { pos: [5.4, -2.6, 6.1], look: [-7.2, -0.1, -2.9], fov: 54 };

const Scene: React.FC = () => (
  <DayStage sun={[-60, 52, 88]} shadowAt={[-8, 3, -8]} shadowBox={26} softShadows={6} fog={{ near: 1200, far: 13000 }} fogColor="#dcd9cd" ao={0.7} toneMap="aces" exposure={0.8}
    focus={[-2.2, -0.6, 0]} bokeh={1.2} grade={{ base: "day", warmth: 0.08, saturation: 1.08 }}>
    <LongCam pose={POSE} far={12500} />
    <LineScene />
  </DayStage>
);

const Picture: React.FC = () => (
  <Slide kind="post" art={<Scene />}>
    <Scrim bottom={380} color="8,20,28" />
    <Headline kind="post" bottom={112} size={74} accent={brand.accent}>What is this <b>dumbbell</b><br />under a power line for?</Headline>
    <Foot kind="post" brand={brand} source="Source: Hubbell Power Systems" />
  </Slide>
);

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "post", slides: [Picture] };
export default item;
