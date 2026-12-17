// "छोटे से हिमाचल से सिर्फ़ {fact4}। मुक़ाबला ख़त्म?" UP's regiment is still standing on UP as the camera glides up to
// Himachal's hills on "छोटे" (eased, slow). "हिमाचल": its border traces green and its tag pops. "सिर्फ़": a short
// rank of jawans springs up on Himachal and its board drops with the counter rolling. "mid": two more jawans join the
// rank at the end. "मुक़ाबला": the camera eases back out so Himachal's few jawans and UP's big regiment stand side by
// side, the board sliding aside. "ख़त्म?": a question badge pops and Himachal's jawans look over at UP's regiment.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Badge, Board, F, GREEN, HP, HP_AT, Jawan, Map, OnMap, SAFF, Tag, UP, UP_AT, lerpFrame } from "./props";

type Params = { fig?: { hp?: string } };

const smooth = (x: number) => x * x * (3 - 2 * x);

const Small: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig?.hp ?? "";
  const ch = m.at("chhote", 0), hi = m.at("himachal", 6), si = m.at("sirf", 30), mu = m.at("muqabla", 62), mi = m.at("mid", 80), kh = m.at("khatam", 70);
  const back = m.lerp([mu - 10, mu + 34], [0, 1], smooth);
  const frame = lerpFrame(lerpFrame(F.up, F.hp, m.lerp([ch - 8, hi + 34], [0, 1], smooth)), F.both, back);
  const zs = frame.scale / F.hp.scale, zu = frame.scale / F.up.scale;   // how big a jawan stands at this zoom
  const look: [number, number] = [m.lerp([kh, kh + 8], [0, 0.9]), m.lerp([kh, kh + 8], [0, 0.3])];
  return (
    <Stage p={p} bg="#2a4a3a" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Map frame={frame} states={{ [HP]: { fill: GREEN, k: 1, lift: m.lerp([hi, hi + 10], [0, 1]), trace: m.lerp([hi, hi + 20], [0, 1]) }, [UP]: { fill: SAFF, k: 1 } }}>
          <OnMap at={UP_AT}>{(x, y) => (
            <g opacity={Math.max(1 - m.lerp([ch - 8, ch + 8], [0, 1]), back)}>
              {Array.from({ length: 4 }, (_, r0) => {
                const r = 3 - r0, sc = (1 - r * 0.1) * zu;
                return Array.from({ length: 6 }, (_, c) => (
                  <Jawan key={`${r}-${c}`} x={x + (c - 2.5) * 140 * sc + (r % 2) * 18 * zu} y={y + (110 - r * 105) * zu} s={50 * sc} t={m.t} seed={r * 6 + c} march={0.5} />
                ));
              })}
            </g>
          )}</OnMap>
          <OnMap at={HP_AT}>{(x, y) => (
            <g>
              {Array.from({ length: 5 }, (_, i) => {
                const k = m.pop(i < 3 ? si + 2 + i * 3 : mi + (i - 3) * 4, 9, 160);
                return <Jawan key={i} x={x + (i - 2) * 125 * zs} y={y + 120 * zs + (1 - k) * 30} s={60 * zs} k={k} t={m.t} seed={i + 9} face={m.t > kh ? "worried" : "neutral"} look={look} />;
              })}
              <Alive x={x - 60 * zs} y={y - 260 * zs} k={m.pop(hi + 2, 9)} idle={0.6}><Tag x={x - 60 * zs} y={y - 260 * zs} k={1} text="हिमाचल" bg={GREEN} fg="#ffffff" /></Alive>
            </g>
          )}</OnMap>
        </Map>
        <Alive x={330 + 480 * back} y={1180 - 760 * back} hit={mi}><Board x={330 + 480 * back} y={1180 - 760 * back} k={m.pop(si, 10)} value={countText(fig, m.lerp([si + 4, si + 30], [0, 1]))} caption="हिमाचल" fill="#9be3b8" rot={3} /></Alive>
        <Alive x={860} y={860} hit={kh}><Badge x={860} y={860} k={m.pop(kh, 9)} t={m.t} /></Alive>
      </View>
    </Stage>
  );
};

export default Small;
