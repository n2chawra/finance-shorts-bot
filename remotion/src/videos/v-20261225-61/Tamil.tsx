// Tamil: "सिर्फ़ दो स्टेट की भाषा में बनती हैं, और फिर भी तमिल के {fact4} से आगे निकल गईं।" From the 'नंबर दो' sign the camera
// comes down onto the curtained pair: on "दो" the curtain shivers and a spotlight sweeps it; on "भाषा" a big film reel with
// the 'भाषा' tag rolls out from under it, its film unspooling on "बनती". On "फिर" the camera glides south to Tamil Nadu, which
// paints in red on "तमिल" with its own big marquee; its figure rolls up on "के". On "से" the camera eases back over both, and
// on "आगे" a gold glow bursts out of the curtain, a gold arrow arcs from Tamil's marquee up past it and Tamil's bulbs dim.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { At, CITY, Stack, type M, MapBeat, MapCurtain, Marquee, Reel, SIGN_REST, SignAt, Sparks, TEL_NW, TEL_SE, hindiStates, paramsOf } from "./props";

const TN: [number, number] = [77.3, 10.8];

/** Beside Tamil's marquee: Tamil's year as a pink pile rising while its figure rolls ("के"), then on "आगे" a gold pile (the
 *  pair under the curtain) shooting up past it, sparks at its top; the curtain glows from behind. Heights are picture only. */
const Pass: React.FC<{ m: M; ke: number; se: number; aa: number }> = ({ m, ke, se, aa }) => {
  const proj = useAt();
  const a = proj(TN), b = proj([80.4, 16.4]);
  if (!a || !b) return null;
  const base = a[1] + 60, x1 = a[0] + 320, x2 = a[0] + 450;
  const gk = m.lerp([aa - 4, aa + 16], [0, 1]);
  return (
    <g>
      <circle cx={b[0]} cy={b[1]} r={330} fill="#ffd23f" opacity={0.3 * m.lerp([se, se + 16], [0, 1])} data-probe="skip" />
      <rect x={x1 - 90} y={base - 6} width={x2 - x1 + 180} height={14} rx={7} fill={INK} opacity={0.55} />
      <Stack x={x1} y={base} h={380} k={m.lerp([ke, ke + 30], [0, 1])} t={m.t} tone="#ff9a8c" w={120} />
      <Stack x={x2} y={base} h={500} k={gk} t={m.t} tone="#ffd23f" w={120} hit={aa + 16} />
      <Sparks x={x2} y={base - 500 * gk} at={aa + 14} t={m.t} n={16} spread={240} seed={4} />
    </g>
  );
};

const Tamil: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const d2 = m.at("do", 18), bh = m.at("bhasha", 41), bt = m.at("banti", 57), ph = m.at("phir", 89), ta = m.at("tamil", 101);
  const ke = m.at("ke", 121), se = m.at("se", 195), aa = m.at("aage", 213);
  const sweep = Math.sin((m.t - d2) / 10);
  return (
    <MapBeat p={p} keys={[[0, { c: [80.0, 17.4], ppd: 50 }], ["bhasha", { c: [79.8, 15.6], ppd: 56 }, 30], ["phir", { c: [79.0, 12.8], ppd: 58 }, 30]]}
      states={() => ({ ...hindiStates(m, 0.8), "Tamil Nadu": { fill: "#e0554a", paint: m.lerp([ta, ta + 14], [0, 1]), from: CITY.Chennai, trace: m.lerp([ta, ta + 22], [0, 1]), lift: 0.3 * m.pulse(ta + 8, 14) } })}>
      {() => (
        <g>
          <At at={[80.6, 16.4]}>{(x, y) => m.t >= d2 ? <ellipse cx={x + 200 * sweep} cy={y} rx={200} ry={130} fill="#fff4d6" opacity={0.24 * m.lerp([d2, d2 + 8], [0, 1]) * (1 - m.lerp([ph, ph + 10], [0, 1]))} data-probe="skip" /> : null}</At>
          <MapCurtain nw={TEL_NW} se={TEL_SE} open={0.1 * m.lerp([aa, aa + 12], [0, 1])} t={m.t} shiver={0.4 + m.pulse(d2, 24) + m.pulse(aa, 20)} />
          <At at={[82.4, 12.8]}>{(x, y) => <Reel x={x + 80 - 80 * m.lerp([bh, bh + 16], [0, 1])} y={y + 40} t={m.t} k={m.pop(bh, 9)} tag={labels.lang ?? ""} hit={bt} r={120 + 14 * m.pulse(bt, 12)} />}</At>
          <At at={TN}>{(x, y) => <Marquee x={x} y={y + 60} t={m.t} name={labels.tamil ?? ""} fig={fig.tamil} figAt={ke} k={m.pop(ta, 9)} tone="#ff7a6b" s={1.05} size={58} hit={ke + 30} dim={0.6 * m.lerp([aa + 4, aa + 16], [0, 1])} />}</At>
          <Pass m={m} ke={ke} se={se} aa={aa} />
          <SignAt rest={SIGN_REST} restDy={80} down={[79.4, 38.0]} downDy={80} drop={m.lerp([ph - 12, ph + 16], [0, 1])} t={m.t} at={-80} text={labels.two ?? "नंबर दो"} q="?" qk={1} qs={1.4} hit={bh} s={1.25} />
        </g>
      )}
    </MapBeat>
  );
};
export default Tamil;
