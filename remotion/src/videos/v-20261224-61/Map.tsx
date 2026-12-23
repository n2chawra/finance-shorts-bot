// Map (beat 2, sharpen): "तेल वही, कंपनी वही। फ़र्क़ इसी नक्शे में छिपा है।" On the hook's own two pumps: the same drop falls into
// both tanks on "तेल", the same oil-company badge stamps on both on "कंपनी", an '=' lands between the tanks on "फ़र्क़" while
// Kolkata's board stays taller, and the camera pulls back so blank '?' tags pop on the states between them on "नक्शे".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Txt, motion } from "../../flat/kit";
import { At, C, CITY, MapBeat, Quest, Station, before, paramsOf } from "./props";

const MID: [number, number][] = [[80.9, 26.9], [84.6, 26.2], [83.6, 23.0], [81.8, 21.3], [78.4, 23.4]];

const Badge: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${Math.min(1.1, k)})`} data-probe="skip">
    <circle r={46} fill="#2f6fd9" stroke={INK} strokeWidth={6} />
    <path d="M0 -26 C 16 -4 18 8 0 24 C -18 8 -16 -4 0 -26 Z" fill="#ffcd3a" stroke={INK} strokeWidth={4} />
  </g>
);

/** A cut-away of a pump's underground tank (top centre x, y): the same orange petrol pours in from the drop and rises to
 *  `level`, sloshing; `glow` lights it from inside. */
const Tank: React.FC<{ x: number; y: number; k: number; level: number; glow: number; t: number }> = ({ x, y, k, level, glow, t }) => {
  if (k <= 0) return null;
  const W = 230, H = 130, lv = Math.max(0, Math.min(1, level));
  const top = y + (H - 14) * (1 - lv * 0.8);
  const slosh = 8 * Math.sin(t / 5) * Math.min(1, lv * 3);
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * Math.min(1.05, k)}) translate(${-x} ${-y})`} opacity={Math.min(1, k * 2)} data-probe="skip">
      {glow > 0 ? <ellipse cx={x} cy={y + H / 2} rx={W * 0.75} ry={H * 0.9} fill="#ffb02e" opacity={0.35 * glow} /> : null}
      <rect x={x - W / 2} y={y} width={W} height={H} rx={H / 2} fill="#3b3a36" stroke={INK} strokeWidth={6} />
      <clipPath id={`tk${Math.round(x)}`}><rect x={x - W / 2 + 8} y={y + 8} width={W - 16} height={H - 16} rx={(H - 16) / 2} /></clipPath>
      <g clipPath={`url(#tk${Math.round(x)})`}>
        <path d={`M${x - W / 2} ${top + slosh} Q ${x} ${top - slosh} ${x + W / 2} ${top + slosh} L ${x + W / 2} ${y + H} L ${x - W / 2} ${y + H} Z`} fill="#ff9d1f" />
        <rect x={x - W / 2 + 26} y={top + 10} width={40} height={10} rx={5} fill="#ffe27a" opacity={0.7} />
      </g>
    </g>
  );
};

const Map: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const te = m.at("tel", 2), co = m.at("company", 16), fa = m.at("farq", 32), na = m.at("naqshe", 46);
  const pts = [CITY.Delhi!, CITY.Kolkata!];
  return (
    <MapBeat p={p} keys={[[0, { c: [82.8, 25.4], ppd: 60 }], ["company", { c: [82.8, 25.6], ppd: 66 }], ["naqshe", C.northWide, 30]]} states={() => before(1)}>
      {() => (
        <g>
          {pts.map((c, i) => (
            <At key={i} at={c}>{(x, y) => (
              <g>
                <Tank x={x + (i ? -40 : 30)} y={y + 225 - 70 * m.lerp([na, na + 30], [0, 1])} k={m.pop(te - 2, 12) * (1 - 0.35 * m.lerp([na, na + 30], [0, 1]))} level={m.lerp([te + 8, te + 26], [0, 0.7])} glow={m.lerp([fa, fa + 8], [0, 1]) * (0.75 + 0.25 * Math.sin(m.t / 4))} t={m.t + i * 9} />
                <Station x={x + (i ? -40 : 30)} y={y + 200} t={m.t} at={-40} hold q="" name={i ? labels.kolkata ?? "" : labels.delhi ?? ""} dx={i ? -60 : 20} gauge={false} s={(i ? 0.93 : 0.85) * (1 - 0.3 * m.lerp([na, na + 30], [0, 1]))} size={i ? 56 : 46} hit={i ? fa : co} />
                {m.t >= te ? <path d={`M${x + (i ? -40 : 30)} ${y - 420 + 560 * Math.pow(Math.min(1, (m.t - te) / 12), 2)} q 34 52 0 78 q -34 -26 0 -78 Z`} fill="#ff9d1f" stroke={INK} strokeWidth={5} opacity={m.t < te + 12 ? 1 : 0} /> : null}
                <Badge x={x + (i ? -40 : 30)} y={y + 40 + 60 * m.lerp([na, na + 30], [0, 1])} k={m.pop(co + i * 4, 8) * (1 - 0.3 * m.lerp([na, na + 30], [0, 1]))} />
              </g>
            )}</At>
          ))}
          <At at={[82.8, 25.0]}>{(x, y) => (
            <g opacity={1 - m.lerp([na, na + 12], [0, 1])}>
              <Quest x={x} y={y - 60} k={1 - m.lerp([te, te + 10], [0, 1])} t={m.t} size={150} text={labels.q ?? "?"} />
              {m.t >= fa ? <g transform={`translate(${x} ${y + 150}) scale(${m.pop(fa, 9) * (1 + 0.06 * Math.sin(m.t / 5))})`}><circle r={100} fill="#fffaf0" stroke={INK} strokeWidth={8} /><Txt x={0} y={4} size={150} fill={INK} weight={800}>{labels.eq ?? ""}</Txt></g> : null}
            </g>
          )}</At>
          {MID.map((c, i) => <At key={i} at={c}>{(x, y) => <Quest x={x} y={y} k={m.pop(na + 3 + i * 3, 8)} t={m.t + i * 7} size={80} text={labels.q ?? "?"} />}</At>)}
        </g>
      )}
    </MapBeat>
  );
};
export default Map;
