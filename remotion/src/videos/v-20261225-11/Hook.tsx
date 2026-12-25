// Brazil was only allowed a thin sliver: today's Brazil, the treaty line through it, Portugal's strip lit and named, a big ? on the pale rest; the map-reader off to the south-west points up at it on "South".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Tag, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS } from "./props";
import West from "./West";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("south", 20);
  const raise = m.lerp([w - 4, w + 8], [0, 1]);
  // the map-reader stands off the action, in the land west of Brazil, and points up at it on "south"
  const who = (
    <On ll={[-62, -24]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="hook" shadow={70}>
        <Char x={x} y={y + m.wave(64, 3)} s={125} outfit="shirt" face={m.t >= w ? "shock" : "neutral"} blink
          armR={[60 + 85 * raise, 40 + 60 * raise]} look={m.t >= w ? [1, -1] : [1, 0]} />
      </Alive>
    )} />
  );
  // frame 0 flashes forward (story.json first_ten.flash_from: "west"): for the first ~0.7 s the bandeirantes are already
  // crossing the gold line deep into Brazil's pale west, close, then a white flash cuts to the hook's own shot.
  const FLASH = 20;
  const west = p.tl.beats.find((b) => b.id === "west");
  if (west && m.t < FLASH) {
    const wp = { ...p, beat: west, frame: (west.events["pushed"] ?? 40) + 45 + m.t };
    const fl = m.pulse(FLASH, 6);
    return (
      <>
        <West {...wp} />
        <svg width={p.tl.width} height={p.tl.height} style={{ position: "absolute", inset: 0 }}>
          <Tag x={330} y={300} w={420} h={96} text="BRAZIL" size={62} rot={-3} />
          <Tag x={300} y={420} w={480} h={70} text="LINE APPROXIMATE" size={44} bg="#3a5a7a" fg="#ffffff" rot={-2} />
          <rect width={p.tl.width} height={p.tl.height} fill="#fffbe8" opacity={fl * 0.85} />
        </svg>
      </>
    );
  }
  return <EraScene p={p} look={LOOKS.hook} extra={who} />;
};
export default Hook;
