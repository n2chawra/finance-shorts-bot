// Payoff: "So icicles hang over warm rooms, not the cold garage. They're the house's heat, getting out."
// A street of snowy houses in sunshine. "icicles" the two-story house's long eave hangs a thick row of icicles while
// the neighbor's eaves next door are bare; "warm" the icicles over its bedrooms drip and grow; "garage" the camera
// slides along to its garage's eave, bare, its snow untouched; "heat" pulling back, the icicled house's roof glows
// faint orange through the snow while the bare neighbor stays cold blue; "getting" warm air shimmers off its roof;
// "out" a drip falls from the longest icicle and splashes on the walk. A jogger passes along the sidewalk.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, motion } from "../../flat/kit";
import { Actor } from "../../flat/home/acting";
import { Breath, Steam } from "../../flat/home/effects";
import { IcicleStreet } from "../../flat/home/icedam";
import { Wash } from "../../flat/home/light";
import { Shot, cam } from "./props";

const XS = [-200, 520, 1240];      // the icicled house (and its garage), the bare neighbor, a third off to the right
const S = 0.62;
const at = (i: number, x: number) => XS[i]! + S * x;
const DRIP = { x: at(0, 540), y: S * 576 + 80 };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ic = m.at("icicles", 12), wr = m.at("warm", 43), co = m.at("cold", 75), ga = m.at("garage", 87), he = m.at("heat", 133), ge = m.at("getting", 143), ou = m.at("out", 154);
  const jx = m.lerp([0, m.end], [-160, 1150], (x) => x);
  const c = cam(m, [
    { f: 0, z: 1.55, cx: at(0, 540), cy: 470 },
    { f: co - 14, z: 1.9, cx: at(0, 1080), cy: 560 },
    { f: he - 16, z: 1.05, cx: 520, cy: 680 },
  ], 30);
  return (
    <Stage p={p} bg="#a9cdf0">
      <Shot c={c}>
        <IcicleStreet t={f} side xs={XS} bare={[1]} glow={m.lerp([he - 4, he + 14], [0, 1])} dripX={DRIP.x} dripY={DRIP.y}
          drip={m.lerp([wr - 2, wr + 6], [0, 0.6]) + m.lerp([ou - 4, ou + 4], [0, 0.4])}
          over={<g>
            <Actor x={jx} y={960} s={110} pose="run" t={f} face="happy" top="#e0352b" pants="#2f3d5c" hair="beanie" hairColor="#2f6fc0" />
            <Breath x={jx + 40} y={820} p={(f % 30) / 30} />
            <Steam x={at(0, 420)} y={S * 330} t={f} h={180} k={m.lerp([ge - 4, ge + 10], [0, 1])} wind={10} color="#ffc27a" s={1.4} />
            <Steam x={at(0, 680)} y={S * 330} t={f + 30} h={160} k={m.lerp([ge, ge + 12], [0, 1])} wind={10} color="#ffc27a" s={1.2} />
          </g>} />
        <Alive x={at(0, 540)} y={S * 560} hit={ic} idle={0} punch={0.12}>
          <Glow x={at(0, 540)} y={S * 600} r={240} ry={60} color="#ffffff" o={m.lerp([ic - 4, ic + 6], [0, 0.5]) * m.lerp([ic + 12, wr], [1, 0])} />
        </Alive>
        <Alive x={at(0, 1080)} y={S * 870} hit={ga} idle={0} punch={0.1}>
          <Glow x={at(0, 1080)} y={S * 870} r={140} ry={40} color="#cfe4ff" o={m.lerp([ga - 4, ga + 6], [0, 0.6]) * m.lerp([ga + 12, he], [1, 0])} />
        </Alive>
      </Shot>
      <Wash color="#fff4c8" o={0.12} from="top" />
    </Stage>
  );
};
export default Payoff;
