// West: "आणंद के किसानों का अमूल, {fact9}। बीकानेर की भुजिया दुकान, हल्दीराम, {fact8}।" Gujarat paints from Anand on "आणंद",
// a milk can drops on Anand with farmers gathering and Amul's board on "अमूल,", the camera rides north as Rajasthan paints from Bikaner on
// "बीकानेर", and a sweet-shop counter with a bowl of bhujia lands there with Haldiram's board on "हल्दीराम,".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, BhujiaBowl, BiscuitPacket, Board, C, CITY, Farmers, MapBeat, MilkCan, ShopCounter, lit, paintOn, paramsOf } from "./props";

const West: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const gu = m.at("anand", 2), am = m.at("amul", 18), bk = m.at("bikaner", 50), hd = m.at("haldiram", 64);
  return (
    <MapBeat p={p} source keys={[[0, C.west], ["anand", { c: [73.0, 22.9], ppd: 96 }, 40], ["bikaner", { c: [73.4, 26.4], ppd: 80 }, 40]]}
      states={() => ({ Maharashtra: lit("Maharashtra"), Jharkhand: lit("Jharkhand"), Gujarat: paintOn(m, "Gujarat", gu, CITY.Anand), Rajasthan: paintOn(m, "Rajasthan", bk, CITY.Bikaner) })}>
      {() => (
        <g>
          <At at={CITY.Mumbai!}>{(x, y) => <BiscuitPacket x={x + 30} y={y} s={1.0} k={1} hit={4} t={m.t} />}</At>
          <At at={CITY.Anand!}>{(x, y) => (
            <g>
              <circle cx={x} cy={y} r={18} fill="#ffcd3a" stroke="#1d1a2b" strokeWidth={5} />
              <Farmers x={x - 30} y={y - 10} at={am} t={m.t} r={190} />
              <MilkCan x={x - 30} y={y - 10} s={1.25 - 0.4 * m.lerp([bk, bk + 24], [0, 1])} k={m.pop(am - 6, 8)} hit={am + 2} t={m.t} />
              <Board x={x} y={y} name={labels.amul ?? ""} fig={fig.amul} k={m.pop(am, 9)} hit={am + 8} out={bk + 2} dx={60} dy={-470} rollAt={am + 14} rollDur={40} swingAt={am + 2} t={m.t} />
            </g>
          )}</At>
          <At at={CITY.Bikaner!}>{(x, y) => (
            <g>
              <ShopCounter x={x - 20} y={y + 60} s={1.1} k={m.pop(hd - 8, 8)} hit={hd} t={m.t} />
              <BhujiaBowl x={x - 20} y={y - 40} s={1.1} k={m.pop(hd - 6, 8)} hit={hd + 2} t={m.t} />
              <Board x={x - 20} y={y - 270} name={labels.haldiram ?? ""} fig={fig.haldiram} k={m.pop(hd, 9)} hit={hd + 8} dx={0} dy={-260} rollAt={hd + 14} rollDur={40} swingAt={hd + 2} t={m.t} />
            </g>
          )}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default West;
