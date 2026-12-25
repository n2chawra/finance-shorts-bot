// Hook: the shared hill (props.tsx RaceScene); what it shows and on which word is in the beat's params.race.
// A referee stands at the side of the hill in a striped shirt and throws up an arm on "down".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { RaceScene } from "./props";
import Bottom from "./Bottom";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("down", 20);
  const raise = m.lerp([w - 2, w + 10], [0, 1]);
  const ref = (
    <Alive x={905} y={1330} k={m.pop(0, 6)} hit={w} seed="hook" shadow={60}>
      <Char x={905} y={1330 + m.wave(64, 3)} s={120} outfit="shirt" face={m.t >= w ? "shock" : "neutral"}
        armR={[150 * (0.3 + 0.7 * raise), 100]} look={m.t >= w ? [-1, -0.4] : [-1, 0]} />
    </Alive>
  );
  // frame 0 flashes forward (story.json first_ten.flash_from: "bottom"): for the first ~0.7 s China rolls on alone
  // past the finish banner while the scoreboard waits under its "?", then a white flash cuts to the start gate.
  const FLASH = 20;
  const bottom = p.tl.beats.find((b) => b.id === "bottom");
  if (bottom && m.t < FLASH) {
    const bp = { ...p, beat: bottom, frame: (bottom.events["turning"] ?? 90) + 12 + m.t };
    return (
      <>
        <Bottom {...bp} />
        <svg width={p.tl.width} height={p.tl.height} style={{ position: "absolute", inset: 0 }}>
          <rect width={p.tl.width} height={p.tl.height} fill="#fffbe8" opacity={m.pulse(FLASH, 6) * 0.85} />
        </svg>
      </>
    );
  }
  return <RaceScene p={p} extra={ref} />;
};
export default Hook;
