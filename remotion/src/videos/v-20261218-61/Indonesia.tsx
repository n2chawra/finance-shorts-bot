// Indonesia: "इंडोनेशिया अकेला ही, भारत का {indo_pct} ढक लेता है।" Indonesia lifts off the sea on its name, flies west
// alone on "अकेला", lands on India at true scale on "भारत" and pours in on "ढक": the tank's first band rises and a
// board drops with the share.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Board, C, Ctry, EIGHT, F, IN, MapView, OnMap, Pill, Rim, Tank, lerpFrame, share } from "./props";

type Params = { fig?: { pct?: string } };

const Indonesia: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pct = (p.beat.params as Params).fig?.pct ?? "";
  const io = m.at("ind0", 0), ak = m.at("ind1", 14), bh = m.at("ind2", 30), dh = m.at("ind3", 44);
  const fly = m.lerp([ak - 4, bh + 4], [0, 1]);
  // the share is spoken right after "भारत का": the pour starts on the figure and the board lands with it, "ढक" tops it
  const fg = Math.min(dh - 8, bh + 12);
  const pour = m.lerp([fg, dh + 20], [0, 1]);
  const frame = lerpFrame(F.medium, F.india, m.lerp([ak, dh + 10], [0, 1]));
  const v = share(pct);
  const melt = m.lerp([fg - 2, dh + 16], [0, 1]);
  const at: [number, number] = [C.Indonesia.home[0] + (IN[0] - C.Indonesia.home[0]) * fly, C.Indonesia.home[1] + (IN[1] - C.Indonesia.home[1]) * fly];
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012) + 0.03 * m.pulse(bh + 6, 8)}>
        <MapView frame={frame}>
          {/* the other seven wait at home and dim on "अकेला": Indonesia goes alone */}
          {EIGHT.filter((n) => n !== "Indonesia").map((n) => (
            <Ctry key={n} name={n} k={0} flagK={0.6} o={1 - 0.7 * m.lerp([ak - 6, ak + 10], [0, 1]) - 0.3 * m.lerp([bh, bh + 12], [0, 1])} />
          ))}
          <Tank indo={v} four={v} five={v} k={(n) => (n === "Indonesia" ? pour : 0)} splash={(n) => (n === "Indonesia" && m.t < fg + 22 ? m.lerp([fg, fg + 22], [0, 1]) : 0)} t={m.t} />
          <Ctry name="Indonesia" k={fly} melt={melt} lift={m.lerp([io, io + 8], [0, 1]) * (1 - m.lerp([bh, bh + 6], [0, 1]))} />
          <Rim k={1} o={0.6} />
          <OnMap at={at}>{(x, y) => <Pill x={x} y={y - 230 + 40 * m.pulse(bh + 2, 6)} k={m.pop(io, 10) * (1 - m.lerp([fg, fg + 8], [0, 1]))} text={C.Indonesia.hi} bg={C.Indonesia.fill} size={54} />}</OnMap>
        </MapView>
        <Alive x={540} y={300} hit={dh + 2}><Board x={540} y={300} k={m.pop(fg + 4, 12)} title="इंडोनेशिया अकेला" value={pct} bg={C.Indonesia.fill} hit={m.pulse(dh + 2, 10)} /></Alive>
      </View>
    </Stage>
  );
};
export default Indonesia;
