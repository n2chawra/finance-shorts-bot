// Loop: "आपके स्टेट का सबसे पुराना ब्रांड? टाटा स्टील से भी पुराना…" The camera pulls back to all of India with every brand on its
// city on "आपके", the grey states ripple on "स्टेट", the gold ribbon lifts off Dabur's jar on "सबसे", a big '?' tag drops on the middle
// on "ब्रांड?", the camera rushes east on "टाटा", the chimney puffs and the cloth drops back over the crate on "स्टील", and it
// settles on the hook's framing on "पुराना…" with the covered crate beside the chimney again (frame 0 of the hook).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Tag, motion } from "../../flat/kit";
import { StateTag } from "../../flat/india";
import { At, BhujiaBowl, BiscuitPacket, BiscuitTin, C, CITY, Crate, HerbalJar, MapBeat, MilkCan, SoapBar, SteelWorks, lit, paramsOf } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const ap = m.at("aapke", 2), st = m.at("state", 20), sb = m.at("sabse2", 30), ka = m.at("brand", 44), tt = m.at("tata3", 56), sl = m.at("steel3", 66), pu = Math.max(m.at("purana2", 78), m.at("steel3", 66) + 20);   // the last "पुराना…" (purana2 is the first one)
  const back = m.lerp([tt, sl + 14], [0, 1]);
  const rib = m.lerp([sb, sb + 14], [0, 1]);
  const small = 0.75;
  const names = ["Jharkhand", "Maharashtra", "Gujarat", "Rajasthan", "Karnataka", "West Bengal"];
  // every state but Jharkhand fades back to the sheet as the camera lands on the hook's framing, so the last frame is frame 0
  const fade = m.lerp([tt + 6, pu + 10], [0, 1]);
  const fills = Object.fromEntries(names.map((n, i) => [n, { ...lit(n), lift: 0.3 * m.pulse(st + i * 3, 10), k: n === "Jharkhand" ? 1 : 1 - fade }]));
  fills.Jharkhand = { ...fills.Jharkhand!, lift: 0.25 + 0.3 * m.pulse(st, 10) * (1 - back) };
  return (
    <MapBeat p={p} keys={[[0, C.kolJh], [ap, C.india, 34], [tt, C.jhClose, 44]]} states={() => fills}>
      {() => (
        <g>
          <At at={CITY.Anand!}>{(x, y) => <MilkCan x={x} y={y} s={small} k={1} hit={ap + 2} t={m.t} />}</At>
          <At at={CITY.Bikaner!}>{(x, y) => <BhujiaBowl x={x} y={y} s={small} k={1} hit={ap + 5} t={m.t} />}</At>
          <At at={CITY.Mumbai!}>{(x, y) => <BiscuitPacket x={x} y={y} s={small} k={1} hit={ap + 8} t={m.t} />}</At>
          <At at={CITY.Bengaluru!}>{(x, y) => <SoapBar x={x} y={y} s={small} k={1} hit={ap + 11} t={m.t} />}</At>
          <At at={CITY.Kolkata!}>{(x, y) => (
            <g>
              <BiscuitTin x={x + 40} y={y + 30} s={small} k={1 - back} hit={ap + 17} t={m.t} />
              <HerbalJar x={x - 20} y={y} s={small} k={1 - back} hit={ap + 20} t={m.t} />
            </g>
          )}</At>
          <At at={CITY.Jamshedpur!}>{(x, y) => (
            <g>
              <SteelWorks x={x - 150 * back} y={y + 40 * back} s={small + (1.25 - small) * back} k={1} hit={pu + 2} t={m.t} puff={sl} />
              <Crate x={x + 280 * back} y={y + 40 * back} s={1.55 * back} k={back} hit={sl + 4} t={m.t} />
            </g>
          )}</At>
          <Tag x={540} y={700 - 80 * rib} w={420} h={96} text={labels.ribbon ?? ""} size={50} bg="#ffcd3a" k={rib * (1 - m.lerp([tt - 4, tt + 6], [0, 1]))} hit={sb + 4} />
          <StateTag state="Madhya Pradesh" text={labels.q} k={m.lerp([ka - 2, ka + 10], [0, 1]) * (1 - m.lerp([tt - 4, tt + 6], [0, 1]))} size={80} />
        </g>
      )}
    </MapBeat>
  );
};
export default Loop;
