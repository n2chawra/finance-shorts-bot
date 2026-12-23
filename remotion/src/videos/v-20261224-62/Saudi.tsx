// Saudi: "अरब सागर के उस पार, अकेला सऊदी अरब ही, अमेरिका से आगे निकल गया!" From India over the Arabian Sea: a glowing line with a
// plane on it runs out from Mumbai on "अरब" while the camera glides west after it, and lands on the far shore on "पार,";
// Saudi Arabia paints green and its passport stack builds booklet by booklet, its flag springing up, on "सऊदी"; on "आगे"
// the USA's stack slides in from the right beside it, shorter, and the Saudi stack punches up with a glow
// as the gold crown (carried from the hook), lifted off the '?' when the plane lands, drops onto its top.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { CITY, Crown, Quest, DropStack, FlightArc, Pill, WorldBeat, fromPpd, arcPt, noPans, paramsOf, useAt } from "./props";

const Over: React.FC<{ m: ReturnType<typeof motion>; name: string; usa: string; q: string }> = ({ m, name, usa, q }) => {
  const proj = useAt();
  const a = proj(CITY.Mumbai!), b = proj(CITY.Riyadh!);
  if (!a || !b) return null;
  const ar = m.at("arab", 9), pa = m.at("paar", 35), sa = m.at("saudi", 64), ag = m.at("aage", 117);
  const land = pa + 18;
  const u = m.lerp([ar - 6, land], [0, 1], (x) => 0.5 - 0.5 * Math.cos(Math.PI * x));
  const [px, py] = arcPt(a, b, u, -240);
  const [qx, qy] = arcPt(a, b, Math.min(1, u + 0.02), -240);
  const ang = (Math.atan2(qy - py, qx - px) * 180) / Math.PI;
  const slide = m.lerp([ag - 10, ag + 6], [0, 1]);
  const ux = 1300 + (b[0] + 240 - 1300) * slide;
  return (
    <g>
      <FlightArc a={a} b={b} k={u} bend={-240} w={12} />
      {u > 0 && u < 1 ? (
        <g transform={`translate(${px} ${py}) rotate(${ang}) scale(2.2 ${Math.abs(ang) > 90 ? -2.2 : 2.2})`} data-probe="skip">
          <path d="M -40 0 L 40 0 L 10 -8 L -6 -36 L -16 -36 L -6 -8 L -30 -6 L -38 -20 L -46 -20 Z" fill="#ffffff" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      {u >= 1 ? <circle cx={b[0]} cy={b[1]} r={30 + 110 * m.lerp([land, land + 16], [0, 1])} fill="none" stroke="#7fe3ff" strokeWidth={8} opacity={1 - m.lerp([land, land + 16], [0, 1])} data-probe="skip" /> : null}
      <Quest x={b[0]} y={b[1] - 150} k={(1 - m.lerp([land, land + 8], [0, 1]))} t={m.t} size={180} text={q} />
      <DropStack x={b[0] - 10} y={b[1] + 330} h={520} k={m.lerp([sa, sa + 34], [0, 1])} w={170} t={m.t} flag="Saudi Arabia" flagK={m.pop(sa + 30, 9)} hit={ag + 10} glow={m.lerp([ag + 8, ag + 18], [0, 1])} />
      {slide > 0 ? <DropStack x={ux} y={b[1] + 330} h={437} k={1} w={150} t={m.t} tone="#24356e" edge="#d8323c" flag="United States of America" flagK={1} /> : null}
      {(() => {
        // the hook's crown, sitting on the '?' from the beat before, hops onto the Saudi stack's top on "आगे"
        const up = m.lerp([land, land + 16], [0, 1]);
        const d = m.lerp([ag - 2, ag + 12], [0, 1]);
        const hx = b[0] + 170 * up, hy = b[1] - 330 + (240 - (b[1] - 330)) * up + 10 * Math.sin(m.t / 7) * up * (1 - d);
        const cx = hx + (b[0] - 10 - hx) * d, cy = hy + (b[1] - 420 - hy) * d - 120 * Math.sin(Math.PI * d);
        const sc = 0.55 - 0.05 * d;
        return (
          <g transform={`translate(${cx} ${cy}) scale(${sc}) rotate(${-14 * Math.sin(Math.PI * d) + 5 * Math.sin(m.t / 9) * up * (1 - d)}) translate(${-cx} ${-cy})`}>
            <Crown x={cx} y={cy} text="" k={1} t={m.t} hit={ag + 12} />
          </g>
        );
      })()}
      <Pill x={b[0] - 10} y={b[1] + 400} text={name} k={m.pop(sa + 8, 9)} size={52} />
      <Pill x={b[0] + 240} y={b[1] + 500} text={usa} k={m.pop(ag + 4, 9)} size={48} />
    </g>
  );
};

const Saudi: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const sa = m.at("saudi", 64);
  return (
    <WorldBeat p={noPans(p)} keys={[[0, fromPpd([61.0, 22.0], 20)], [m.at("arab", 9), fromPpd([50.5, 23.5], 44), 50]]}
      colors={() => ({ "Saudi Arabia": { fill: "#2fb57a", k: m.lerp([sa - 4, sa + 8], [0, 1]), trace: m.lerp([sa - 4, sa + 18], [0, 1]), lift: 0.3 * m.pulse(sa + 6, 14) } })}>
      {() => <Over m={m} name={labels.saudi ?? ""} usa={labels.usa ?? ""} q="?" />}
    </WorldBeat>
  );
};
export default Saudi;
