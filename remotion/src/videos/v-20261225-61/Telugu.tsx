// Telugu (the answer): "आंध्र प्रदेश और तेलंगाना की तेलुगु! पूरे देश की कमाई का {tshare_pct}।" The curtain rips up off the two
// states and Andhra Pradesh paints in on "आंध्र", Telangana on "तेलंगाना" with the big 'तेलुगु' marquee rising on them; on
// "तेलुगु!" the 'नंबर दो' sign drops from above and clunks onto the marquee, sparks flying. On "पूरे देश" the camera pulls
// back over India beside the year's ticket-roll stack (the one from beat 2), and on "कमाई" the stack's bottom fills gold
// to Telugu's share while the marquee rolls the share up on its board.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, CITY, MapBeat, MapCurtain, Marquee, NumSign, Sparks, Stack, TEL_NW, TEL_SE, hindiStates, paramsOf, paintOn, pctOf } from "./props";

const Telugu: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const an = m.at("andhra", 9), te = m.at("telangana", 37), tu = m.at("telugu", 60), po = m.at("poore", 79), km = m.at("kamai", 99);
  const H = 560, share = pctOf(fig.share) / 100;
  const S = 1.15, FS = 60, top = 40 - (90 + FS + Math.round(FS * 1.25) + 80) * S;   // the marquee's top edge, relative to its anchor
  return (
    <MapBeat p={p} keys={[[0, { c: [79.4, 16.0], ppd: 66 }], ["telugu", { c: [79.6, 17.0], ppd: 60 }, 20], ["poore", { c: [80.8, 19.0], ppd: 44 }, 30]]}
      states={() => ({ ...hindiStates(m, 0.8), "Tamil Nadu": { fill: "#e0554a", k: 0.45 }, "Andhra Pradesh": paintOn(m, "Andhra Pradesh", an, CITY.Vijayawada), Telangana: paintOn(m, "Telangana", te, CITY.Hyderabad) })}>
      {() => (
        <g>
          <MapCurtain nw={TEL_NW} se={TEL_SE} open={m.lerp([an - 4, an + 12], [0, 1])} t={m.t} shiver={1} />
          <At at={[79.4, 16.6]}>{(x, y) => <circle cx={x} cy={y} r={320} fill="#ffd23f" opacity={0.26 * m.lerp([te, te + 12], [0, 1]) + 0.07 * Math.sin(m.t / 5)} data-probe="skip" />}</At>
          <At at={[79.4, 17.2]}>{(x, y) => (
            <g>
              <Marquee x={x} y={y + 40} t={m.t} name={labels.telugu ?? ""} fig={fig.share} figAt={km} k={m.pop(te + 2, 9)} tone="#ffd23f" s={S} size={FS} hit={tu + 10} />
              <Sparks x={x} y={y + top} at={tu + 10} t={m.t} n={20} spread={340} />
              <NumSign x={x} y={y + top - 162} t={m.t} at={tu} text={labels.two ?? ""} k={1} hit={tu + 10} s={1.25} />
            </g>
          )}</At>
          <At at={[86.9, 17.4]}>{(x, y) => (
            <g>
              <Stack x={x} y={y + 260} h={H} k={m.lerp([po - 6, po + 12], [0, 1])} t={m.t} tone="#e8e0cc" w={160} />
              <Stack x={x} y={y + 260} h={H * share} k={m.lerp([km, km + 14], [0, 1])} t={m.t} tone="#ffd23f" w={164} hit={km + 14} />
            </g>
          )}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Telugu;
