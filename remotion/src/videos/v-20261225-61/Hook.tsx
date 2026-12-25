// Hook: "बॉक्स ऑफिस पर नंबर दो तमिल नहीं, तो फिर कौन?" Frame 0 flashes forward (under a second) to the tickets beat, a ticket
// window under the curtain pouring tickets with its tag blank. Then the hook's shot: India at night, the Hindi states lit as
// one marquee with chasing bulbs, the big 'नंबर दो' sign still swinging on its chains over the dark south (the loop's last
// frame). On "बॉक्स" the Hindi marquee punches; on "दो" the sign drops down onto Tamil Nadu, which flickers and lights, the
// camera going close; a big 'नहीं' stamp slams on Tamil Nadu after "तमिल", it dims and the sign lifts off; on "कौन?" the
// camera eases back and a big '?' drops into the sign. The two Telugu states wait under a shivering curtain.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stamp, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { At, C, CITY, FlyTickets, HOOK_CAM, Window, SIGN_AT, SIGN_REST, MapBeat, MapCurtain, Marquee, SignAt, Sparks, TEL_NW, TEL_SE, hindiStates, paramsOf } from "./props";

/** The flash-forward's tickets: a steady stream pouring out of the window under the curtain. */
const Spill: React.FC<{ t: number }> = ({ t }) => {
  const proj = useAt();
  const w = proj([79.6, 15.6]);
  if (!w) return null;
  const from: [number, number][] = Array.from({ length: 10 }, (_, i) => [w[0] - 60 + 12 * i, w[1] - 200]);
  return <FlyTickets from={from} tx={w[0] + 300} ty={w[1] + 160} at={-24 + (t % 8)} t={t} dur={20} s={1.3} />;
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const bx = m.at("box", 12), d2 = m.at("do", 50), ta = m.at("tamil", 56), ka = m.at("kaun", 94);
  const st = ta + 8;                       // the stamp lands just after "तमिल"
  // Tamil Nadu: flickers on "दो" (a failing bulb), lights on "तमिल", dims once stamped
  const flick = m.t >= d2 && m.t < ta ? (Math.floor((m.t - d2) / 2) % 2 ? 0.25 : 0.8) : 0;
  const tnK = Math.max(flick, m.lerp([ta, ta + 4], [0, 1]) * (1 - m.lerp([st + 8, st + 22], [0, 0.85])));
  const drop = m.lerp([d2 - 2, d2 + 8], [0, 1]) - m.lerp([st + 10, st + 26], [0, 1]);
  // Frame 0 flashes forward (under a second, to the first word's end) to the tickets beat: torn tickets pouring out of a
  // ticket window under the curtain, its language tag still blank; then a white flash and the hook's own shot.
  const flash = Math.min(bx + 10, 26);
  if (m.t < flash) {
    return (
      <MapBeat p={p} keys={[[0, C.teluguClose]]} states={() => ({})}>
        {() => (
          <g>
            <MapCurtain nw={TEL_NW} se={TEL_SE} open={0.3} t={m.t} shiver={1} />
            <At at={[79.6, 15.6]}>{(x, y) => <Window x={x} y={y} open={1} tag="" t={m.t} s={1.3} />}</At>
            <Spill t={m.t + 30} />
          </g>
        )}
      </MapBeat>
    );
  }
  return (
    <MapBeat p={p} over={() => <rect x={0} y={0} width={1080} height={1920} fill="#fffaf0" opacity={0.8 * m.pulse(flash, 5)} data-probe="skip" />} keys={[[0, HOOK_CAM], ["do", { c: [79.0, 13.6], ppd: 60 }, 22], ["kaun", { c: [79.6, 16.8], ppd: 46 }, 24]]}
      states={() => ({ ...hindiStates(m), "Tamil Nadu": { fill: "#e0554a", k: tnK, trace: m.lerp([ta, ta + 16], [0, 1]), lift: 0.3 * m.pulse(ta + 4, 10) } })}>
      {() => (
        <g>
          <At at={CITY.Lucknow!}>{(x, y) => <Marquee x={x} y={y} t={m.t} name={labels.hindi ?? "हिंदी"} k={1} tone="#ffc94a" s={1.15} hit={bx} />}</At>
          <MapCurtain nw={TEL_NW} se={TEL_SE} open={0} t={m.t} shiver={0.35 + m.pulse(ka, 20)} />
          <At at={SIGN_AT}>{(x, y) => <Marquee x={x} y={y + 150} t={m.t} name={labels.tamil ?? ""} k={m.pop(ta - 2, 9)} tone="#ff7a6b" s={0.95} hit={ta} out={ka - 4}
            on={flick > 0 ? flick : 1} dim={m.lerp([st + 2, st + 14], [0, 1])} />}</At>
          <At at={SIGN_AT}>{(x, y) => <Sparks x={x} y={y - 40} at={st} t={m.t} n={12} spread={240} seed={5} />}</At>
          <At at={SIGN_AT}>{(x, y) => <Stamp x={x} y={y - 10} text={labels.no ?? ""} size={100} k={m.pop(st, 8)} hit={st} out={ka - 4} />}</At>
          <SignAt rest={SIGN_REST} restDy={80} down={SIGN_AT} downDy={330} drop={drop} t={m.t} at={-30} text={labels.two ?? ""} q={labels.q} qk={m.pop(ka, 9)} qs={1.4} hit={d2} s={1.25} />
        </g>
      )}
    </MapBeat>
  );
};
export default Hook;
