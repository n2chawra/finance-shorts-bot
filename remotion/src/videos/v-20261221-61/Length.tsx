// Length: "ये बॉर्डर पूरे {fact1} लंबा है। तो बाकी भारत का रास्ता कहाँ?" The camera eases back to the whole state as the glowing
// line runs once round all three sides on "बॉर्डर"; a striped border post with the length (params.fig) plants on the
// western line on "पूरे" and punches on "लंबा"; on "भारत" a truck rolls in at Agartala, on "रास्ता" the camera follows it west
// to the line, where a border barrier drops in front of it and it rocks to a stop; on "कहाँ" a question mark pops over it
// and it turns round.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { Alive, ImpactRing } from "../../flat/life";
import { MapPin } from "../../flat/map";
import { AGARTALA, At, BDC, BorderPost, CAPITAL, Edge, MapBeat, Pill, QMark, TRI, Truck, WHOLE, lit, paramsOf } from "./props";

/** A border barrier: two posts and a striped boom that swings down onto the road as `down` goes 0 -> 1. */
const Barrier: React.FC<{ x: number; y: number; k: number; down: number; hit?: number }> = ({ x, y, k, down, hit }) => {
  if (k <= 0) return null;
  const a = -80 * (1 - Math.max(0, Math.min(1, down)));
  return (
    <Alive x={x} y={y} k={k} hit={hit} idle={0.2} shadow={80}>
      <rect x={x - 14} y={y - 120} width={28} height={120} fill="#ffffff" stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${a} ${x} ${y - 100})`}>
        <rect x={x - 6} y={y - 116} width={140} height={30} rx={8} fill="#ffffff" stroke={INK} strokeWidth={5} />
        {[0, 1, 2].map((i) => <rect key={i} x={x + 14 + i * 40} y={y - 113} width={22} height={24} fill="#e8453c" />)}
      </g>
      <circle cx={x} cy={y - 100} r={12} fill="#e8453c" stroke={INK} strokeWidth={4} />
    </Alive>
  );
};

const Length: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig } = paramsOf(p);
  const b = m.at("border", 2), po = m.at("poore", 12), l = m.at("lamba", 30), bh = m.at("bharat", 50), r = m.at("rasta", 62), k = m.at("kahan", 76);
  const drive = m.lerp([r - 4, r + 20], [0, 1]);
  const stop = r + 20, back = m.lerp([k + 6, k + 26], [0, 1]);
  return (
    <MapBeat p={p} source keys={[[0, CAPITAL], ["border", WHOLE, 34], ["rasta", { c: [91.3, 23.86], ppd: 760 }, 30]]}
      states={() => ({ Tripura: lit("Tripura", { fill: TRI, lift: 0.35 + 0.35 * m.pulse(l + 6, 12) }) })}>
      {() => (
        <g>
          <Edge part="bd" k={m.lerp([b - 2, b + 34], [0, 1])} color="#fff27a" width={18 + 8 * m.pulse(l + 4, 10)} />
          <Edge part="bd" k={1} color={BDC} width={9} glow={0.2} />
          <MapPin at={AGARTALA} k={1} hit={bh + 4} color="#e8453c" r={24} />
          <At at={AGARTALA}>{(x, y) => <Pill x={x + 150} y={y - 24} text="अगरतला" k={1} out={bh} fs={62} stem={34} />}</At>
          <At at={[91.2, 24.2]}>{(x, y) => <BorderPost x={x} y={y} text={fig.len ?? ""} k={m.pop(po)} hit={l + 2} fs={80} />}</At>
          <At at={AGARTALA}>{(x, y) => {
            const lineX = x - 40, start = x + 480;
            const tx = start + (lineX + 250 - start) * drive + 18 * m.pulse(stop + 3, 5) - 70 * back;
            const ty = y + 150;
            return (
              <g>
                <Barrier x={lineX} y={ty + 6} k={m.pop(r - 2)} down={m.lerp([r + 6, stop - 2], [0, 1])} hit={stop} />
                {m.t > stop && m.t < stop + 14 ? <ImpactRing x={lineX + 140} y={ty - 40} r={110} p={(m.t - stop) / 14} color="#ffffff" /> : null}
                <Truck x={tx} y={ty} s={1.4} k={m.pop(bh)} face={m.t > k + 10 ? 1 : -1} roll={drive * 400 - back * 70} hit={stop} />
                <QMark x={tx} y={ty - 150} k={m.pop(k)} hit={k + 8} s={1.1} />
              </g>
            );
          }}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Length;
