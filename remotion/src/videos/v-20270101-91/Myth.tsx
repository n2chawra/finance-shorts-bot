// Myth: "far past the {fact1} inches per foot freezing alone gives, on water that isn't in the frozen dirt yet."
// The opened ground under the porch. "past" a thick white band of ice under the steps' pad shoves it up, the walk's edge
// tipping; "freezing" the frozen dirt beside it gains only a thin sliver, a yardstick showing the figure; "foot" the
// camera tilts down to the band; "water" blue specks glint below the freezing line; "dirt" the pad jolts up again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, motion } from "../../flat/kit";
import { F, WinterPorch } from "../../flat/home/frost";
import { UNDER_LIFT, cam, Shot } from "./props";

type Params = { fig?: { rise?: string } };
const Myth: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rise = (p.beat.params as Params).fig?.rise ?? "";
  const inch = m.at("inches", 36), pe = m.at("per", 40), fz = m.at("frozen", 150), pa = m.at("past", 6), fr = m.at("freezing", 40), fo = m.at("foot", 70), wa = m.at("water", 110), di = m.at("dirt", 140);
  const band = m.lerp([pa, pa + 20], [0.3, 0.7]) + m.lerp([pe, pe + 10], [0, 0.2]) + m.lerp([fz, fz + 10], [0, 0.1]);
  const lift = UNDER_LIFT + m.lerp([pa, pa + 20], [0, 8]) + m.lerp([pe, pe + 10], [0, 4]) + m.lerp([fz, fz + 8], [0, 3]) + m.lerp([di, di + 8], [0, 6]);
  const c = cam(m, [{ f: 0, z: 1.3, cx: 790, cy: 1330 }, { f: inch - 4, z: 1.65, cx: 780, cy: 1260 }, { f: wa - 6, z: 1.4, cx: 780, cy: 1390 }], 42);
  return (
    <Stage p={p} bg="#cfe0f2">
      <Shot c={{ zoom: c.zoom, cx: c.cx, cy: c.cy }}>
        <WinterPorch mailbox={false} t={f} lift={lift} tilt={-0.8} post={44} lamp={0.2} therm={0.12} peel={1}
          ground={{ t: f, freeze: 270, lens: band, drink: m.lerp([wa, wa + 16], [0, 1]), lift, stick: m.lerp([inch - 2, inch + 10], [0, 1]), stickText: rise, swell: m.lerp([fr, fr + 18], [0, 1]) }} />
        <Alive x={F.pad.x + F.pad.w / 2} y={F.ground + 30} hit={di}>
          <rect x={F.pad.x - 10} y={F.ground + F.pad.h - lift + 10} width={F.pad.w + 20} height={Math.max(4, lift - 4)} rx={10} fill="#e9f6ff" stroke="#7fb6e0" strokeWidth={4} />
        </Alive>
      </Shot>
    </Stage>
  );
};
export default Myth;
