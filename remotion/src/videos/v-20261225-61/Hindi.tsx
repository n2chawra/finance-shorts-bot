// Hindi (beat 2): "नंबर एक हिंदी, दो हज़ार पच्चीस की पूरी कमाई का {hshare_pct}। पर नंबर दो की फ़िल्में" From the hook's sign the camera
// pans up to the Hindi marquee; a big gold 'नंबर एक' board clunks onto it on "एक". On "पच्चीस" the year's whole ticket-roll
// stack rises in the Bay of Bengal ("पूरा साल"); on "पूरी" the Hindi states brush gold one after another as the camera eases
// back to hold marquee and stack; on "कमाई" the bottom of the stack fills gold to the Hindi share while the marquee rolls up
// the same share big on its board. On "पर" the camera glides back down to the 'नंबर दो' sign with its '?' over the south.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, Board, CITY, MapBeat, MapCurtain, Marquee, SIGN_REST, SignAt, Stack, TEL_NW, TEL_SE, hindiStates, paramsOf, pctOf } from "./props";

const Hindi: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const ek = m.at("ek", 22), hi = m.at("hindi", 26), yr = m.at("pachchees", 60), po = m.at("poori", 78), ka = m.at("kamai", 87);
  const pa = m.at("par", 141), fl = m.at("filmen", 173);
  const H = 560, share = pctOf(fig.share) / 100;
  return (
    <MapBeat p={p} keys={[[0, { c: [79.6, 16.8], ppd: 46 }], ["ek", { c: [80.4, 21.8], ppd: 46 }, 26], ["poori", { c: [82.0, 21.6], ppd: 40 }, 30], ["par", { c: [80.0, 17.4], ppd: 50 }, 44]]}
      states={() => ({ ...hindiStates(m, 1, po) })}>
      {() => (
        <g>
          <At at={CITY.Lucknow!}>{(x, y) => (
            <g>
              <Marquee x={x} y={y} t={m.t} name={labels.hindi ?? ""} fig={fig.share} figAt={ka} k={1} tone="#ffc94a" s={1.25} size={58} hit={hi} />
              <Board x={x} y={y - 400} name={labels.one ?? ""} k={m.pop(ek, 8)} t={m.t} swingAt={ek} hit={ka + 30} dy={-150} size={62} tone="#ffcd3a" />
            </g>
          )}</At>
          <At at={[88.4, 19.6]}>{(x, y) => (
            <g>
              <Stack x={x} y={y + 260} h={H} k={m.lerp([yr, yr + 20], [0, 1])} t={m.t} tone="#e8e0cc" name={labels.year} w={170} />
              <Stack x={x} y={y + 260} h={H * share} k={m.lerp([ka, ka + 16], [0, 1])} t={m.t} tone="#ffc94a" w={174} hit={ka + 16} />
            </g>
          )}</At>
          <MapCurtain nw={TEL_NW} se={TEL_SE} open={0} t={m.t} shiver={0.3 + m.pulse(pa + 6, 20) + m.pulse(fl, 20)} />
          <SignAt rest={SIGN_REST} restDy={80} t={m.t} at={-60} text={labels.two ?? "नंबर दो"} q="?" qk={1} qs={1.4} hit={pa + 20} s={1.25} />
        </g>
      )}
    </MapBeat>
  );
};
export default Hindi;
