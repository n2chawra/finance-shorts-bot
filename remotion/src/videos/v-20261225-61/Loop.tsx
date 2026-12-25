// Loop: "तो अगला नंबर, हर स्टेट की फेमस मिठाई? पर पहले, बॉक्स ऑफिस पर नंबर दो…" From the payoff the camera pulls back over all of
// India at night, every marquee state lit; a big 'अगला' next-show marquee rises over Maharashtra on "अगला", every state
// flickers once on "स्टेट", its bulbs chase on "फेमस" and a box of sweets drops onto it on "मिठाई?". On "पहले," it bows out
// and every southern light goes off, the curtain falling back over the Telugu pair; on "बॉक्स" the camera settles on the
// hook's framing and the 'नंबर दो' sign swings down over the dark south, Tamil Nadu flickering under it on "दो": frame 0 again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, motion } from "../../flat/kit";
import { At, CITY, HOOK_CAM, MapBeat, MapCurtain, Marquee, SIGN_REST, SignAt, TEL_NW, TEL_SE, hindiStates, paramsOf } from "./props";

const Sweets: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  if (k <= 0) return null;
  const s = 1.5 * Math.min(1.06, k);
  return (
    <g transform={`translate(${x} ${y - 260 * (1 - Math.min(1, k))}) rotate(${3 * Math.sin(t / 7)}) scale(${s})`}>
      <ellipse cx={0} cy={64} rx={120} ry={12} fill={INK} opacity={0.3} />
      <rect x={-110} y={-50} width={220} height={110} rx={14} fill="#f05f8c" stroke={INK} strokeWidth={STROKE} />
      {[-62, 0, 62].map((dx, i) => (
        <g key={dx}>
          <circle cx={dx} cy={-42} r={30} fill={i === 1 ? "#ffcd3a" : "#f6a33b"} stroke={INK} strokeWidth={4} />
          <circle cx={dx - 9} cy={-52} r={8} fill="#fff1c9" opacity={0.8} />
        </g>
      ))}
      <rect x={-110} y={-10} width={220} height={18} fill="#ffcd3a" stroke={INK} strokeWidth={4} />
    </g>
  );
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const ag = m.at("agla", 8), st = m.at("state", 40), fa = m.at("famous", 63), mi = m.at("mithai", 74);
  const pe = m.at("pehle", 97), bx = m.at("box", 120), dd = m.at("do", 154);
  const flick = 1 - 0.6 * m.pulse(st + 2, 4) - 0.6 * m.pulse(st + 8, 4);
  const south = (1 - m.lerp([pe, pe + 10], [0, 1])) * flick;
  const curtain = m.lerp([pe + 4, pe + 18], [1, 0]);
  const S = 1.15, top = -(90 + 56 + 70) * S;
  return (
    <MapBeat p={p} keys={[[0, { c: [78.4, 13.8], ppd: 54 }], ["agla", { c: [80.6, 20.4], ppd: 38 }, 34], ["box", HOOK_CAM, 30]]}
      states={() => ({ ...hindiStates(m, flick), "Tamil Nadu": { fill: "#e0554a", k: Math.max(south, 0.6 * m.pulse(dd, 10)) }, Karnataka: { fill: "#9b6fd6", k: south }, "Andhra Pradesh": { fill: "#ffd23f", k: south }, Telangana: { fill: "#ffb81c", k: south } })}>
      {() => (
        <g>
          <At at={CITY.Lucknow!}>{(x, y) => <Marquee x={x} y={y} t={m.t} name={labels.hindi ?? "हिंदी"} k={1} tone="#ffc94a" s={1.15} hit={pe + 6} />}</At>
          <At at={[75.6, 19.6]}>{(x, y) => (
            <g>
              <Marquee x={x} y={y} t={m.t} name={labels.next ?? ""} k={m.pop(ag, 9)} tone="#ff7ab0" s={S} size={56} hit={fa} out={pe} />
              {m.t < pe + 8 ? <Sweets x={x} y={y + top - 70} k={m.pop(mi, 9) * (1 - m.lerp([pe, pe + 8], [0, 1]))} t={m.t} /> : null}
            </g>
          )}</At>
          {m.t >= pe + 4 ? <MapCurtain nw={TEL_NW} se={TEL_SE} open={curtain} t={m.t} shiver={0.35} /> : null}
          {m.t >= bx - 2 ? <SignAt rest={SIGN_REST} restDy={80} t={m.t} at={bx} text={labels.two ?? ""} hit={dd} s={1.25} /> : null}
        </g>
      )}
    </MapBeat>
  );
};
export default Loop;
