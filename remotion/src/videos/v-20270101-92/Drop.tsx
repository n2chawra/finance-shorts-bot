// Drop: "So one drop runs down the roof, under the snow,"
// The snowy front of the two-story house from the yard, its long roof facing us under a deep blanket of snow, icicles
// along the eave, a bright blue sky. "drop" one bright blue drop glows out from under the snow near the ridge; "runs" it
// trickles down the roof, a wet blue channel showing through the snow behind it; "under" the camera rides down with it
// toward the eave and its icicles.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, motion } from "../../flat/kit";
import { SnowyHouse } from "../../flat/home/icedam";
import { Wash } from "../../flat/home/light";
import { Shot } from "./props";

const HX = -40, HS = 0.95;              // the house's place and scale in the frame
const sx = (x: number) => HX + HS * x, sy = (y: number) => HS * y;

const Drop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dr = m.at("drop", 20), ru = m.at("runs", 32), un = m.at("under", 62);
  const drop = m.lerp([dr - 6, m.end + 10], [0.0, 0.92], (x) => x * (0.7 + 0.3 * x));
  const dropY = sy(330 + (570 - 330) * drop);
  // one slow push from the whole house to the drop, then it rides down with it
  const smooth = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
  const k = m.lerp([ru - 14, ru + 30], [0, 1], smooth);
  const zoom = m.lerp([0, ru - 14], [0.98, 1.03], smooth) + 0.95 * k;
  const cx = 540 + (sx(430) - 540) * k + 6 * Math.sin(f / 70);
  const cy = 820 + (dropY + 120 - 820) * k;
  return (
    <Stage p={p} bg="#a9cdf0">
      <Shot c={{ zoom, cx, cy }}>
        <rect x={-200} y={-200} width={1480} height={2320} fill="#a9cdf0" />
        <Glow x={980} y={60} r={240} color="#fff6c8" o={0.85} />
        <SnowyHouse t={f} side drop={drop} icicles={1} glow={0.25} garage x={HX} s={HS} />
        <Alive x={sx(430)} y={dropY} hit={dr} idle={0} punch={0.4}><Glow x={sx(430)} y={dropY} r={70} color="#bfe6ff" o={m.lerp([dr - 6, dr + 4], [0, 0.8]) * m.lerp([dr + 10, ru + 10], [1, 0.3])} /></Alive>
      </Shot>
      <Wash color="#fff4c8" o={0.12} from="top" />
    </Stage>
  );
};
export default Drop;
