/**
 * S-20261229-abs-1 (post, part_for quiz): a brass padlock locked on a wet gate, seen from below: the keyhole, and beside
 * it a tiny round hole with a ring round it. A hand brings the key. The picture never says what the hole does.
 * Model: art-20261229-abs-1.tsx.
 */
import React from "react";
import { DayStage } from "../../three/daylight/stage";
import { BRANDS, Foot, Headline, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261225-abs-1";
import { PadlockScene, TINY } from "./art-20261229-abs-1";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.post;
const POSE: Pose = { pos: [1.6, -10.2, 13.2], look: [0.1, 2.5, -0.4], fov: 38 };

const Scene: React.FC = () => (
  <DayStage sun={[-13, 3, 18]} shadowAt={[0, 4, 0]} shadowBox={14} softShadows={14} fog={{ near: 900, far: 4000 }} fogColor="#7d8a90" ao={0.6} toneMap="aces" exposure={0.8}
    grade={{ base: "day", warmth: -0.02, saturation: 1.02 }}>
    <StillCam pose={POSE} far={1200} />
    <PadlockScene pose={POSE} tip={[0.1, -2.35, 2.4]} roll={-0.72} size={0.6} />
  </DayStage>
);

const Picture: React.FC = () => {
  const [x, y] = toScreen(TINY, POSE, W, H), R = 62, a = [x + 150, y + 190] as const;
  return (
    <Slide kind="post" art={<Scene />}>
      <Scrim top={330} bottom={170} color="8,18,24" />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {[[brand.ink, 22, 0.55], [brand.accent, 12, 1]].map(([c, w, o]) => (
          <g key={String(c)} fill="none" stroke={String(c)} strokeWidth={Number(w)} opacity={Number(o)} strokeLinecap="round" strokeLinejoin="round">
            <circle cx={x} cy={y} r={R} />
            <path d={`M${a[0] + 20} ${a[1] + 60} Q ${a[0] + 10} ${a[1] - 50} ${x + 62} ${y + 82} M${x + 72} ${y + 134} L${x + 58} ${y + 78} L${x + 114} ${y + 88}`} />
          </g>
        ))}
      </svg>
      <Headline kind="post" size={82} accent={brand.accent}>What is this <b>tiny hole</b> in a padlock for?</Headline>
      <Foot kind="post" brand={brand} source="Source: ASSA ABLOY" />
    </Slide>
  );
};

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "post", slides: [Picture] };
export default item;
