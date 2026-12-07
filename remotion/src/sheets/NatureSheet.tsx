/**
 * A test sheet for the flat kit's nature and weather pieces (src/flat/nature.tsx), 1080×1920 over 120 frames: a new
 * island under a storm, gulls flying in and landing, plants and grass growing on the rock, a wave breaking on its
 * shore and a cliff falling into the sea. For checking the pieces in stills; not part of any video.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { INK } from "../flat/kit";
import { Breaker, Debris, Flock, Rain, Seabird, Sprout, StormCloud, Tuft } from "../flat/nature";

const lerp = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));

export const NatureSheet: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#5f8fa0" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect x={0} y={0} width={1080} height={900} fill="#7fa9b8" />
        <rect x={0} y={900} width={1080} height={1020} fill="#3f7f96" />
        <StormCloud x={540} y={420} w={900} t={t} rain={lerp(t, 10, 40)} bolt={t >= 60 && t < 70 ? 1 - (t - 60) / 10 : 0} boltTo={480} />
        <path d="M180,1000 C260,820 420,760 560,780 C720,800 860,880 920,1000 Z" fill="#2e2a30" stroke={INK} strokeWidth={8} />
        <path d="M300,1000 C360,900 460,860 560,866 C660,872 760,920 800,1000 Z" fill="#4a4248" />
        <Sprout x={420} y={880} h={160} k={lerp(t, 0, 50)} t={t} seed={1} />
        <Sprout x={640} y={872} h={130} k={lerp(t, 15, 65)} t={t} seed={3} flower="#f4f1e8" />
        <Tuft x={520} y={866} w={120} h={70} k={lerp(t, 20, 60)} t={t} />
        <Tuft x={760} y={900} w={100} h={60} k={lerp(t, 30, 70)} t={t} seed={4} />
        <Seabird x={330} y={840} s={70} t={t} land={1} />
        <Flock x0={1100} y0={500} x1={700} y1={760} k={lerp(t, 0, 100)} t={t} n={4} s={56} land={lerp(t, 85, 115)} />
        <Seabird x={200} y={620} s={90} t={t} dir={-1} />
        <Debris x={880} y={930} drop={120} k={lerp(t, 20, 110)} />
        <Breaker x={300} y={1180} s={260} t={t} crash={(t % 120) / 120} />
        <Breaker x={820} y={1420} s={200} t={t} crash={((t + 50) % 120) / 120} dir={-1} />
        <Rain t={t} k={lerp(t, 30, 60) * 0.6} />
      </svg>
    </AbsoluteFill>
  );
};
