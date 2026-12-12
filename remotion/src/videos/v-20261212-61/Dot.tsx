// "पहला केरलम, पूरे {fact1}, पर साइबेरिया में बस एक हरा धब्बा।" Close on Siberia: the first Keralam settles on "पहला"
// with a ring drawn round it, its area tag hangs from it on a stem on "पूरे" while the camera eases in a little,
// its border flashes on "पर", the camera pulls right back on "साइबेरिया" (Siberia empty all round, the tag folds away),
// and on "बस" a glass opens over it: through it Keralam reads as one pulsing green dot, ringed on "धब्बा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { StateTiles } from "../../flat/india";
import { Magnifier } from "../../flat/studied";
import { Arctic, F, FIRST, GOLD, GREEN, OnMap, RUS, Tag, lerpFrame, KTILT } from "./props";

type Params = { fig?: { area?: string } };

const Dot: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const pe = m.at("pehla", 0), po = m.at("poore", 14), pr = m.at("par", 50), si = m.at("siberia", 60), ba = m.at("bas", 80), dh = m.at("dhabba", 96);
  // close on Keralam; a slow push in while the area is read (one size), then one long eased pull back on "साइबेरिया"
  const close = { center: FIRST, scale: F.sib.scale * (1 + m.lerp([po, pr], [0, 0.12])) };
  const frame = lerpFrame(close, { center: FIRST, scale: F.wide.scale }, m.lerp([si - 4, si + 34], [0, 1]));
  const flash = m.pulse(pe + 3, 12) > 0.3 || m.pulse(pr + 4, 12) > 0.3;
  const tagOut = si + 4;
  return (
    <>
    <Stage p={p} bg="#2d5b80" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        {/* far out, a magnifying glass is needed to find it at all (studied: magnifying-glass-callout) */}
        <Magnifier focus={[540, 960]} lens={[540, 960]} r={240} zoom={1.7} start={ba} dim={0.18} blur={3}>
        <Arctic frame={frame} russia={{ fill: RUS, k: 1, trace: m.lerp([si, si + 30], [0, 1]), traceColor: "#ffffff" }}>
          <StateTiles state="Kerala" tilt={KTILT} at={[FIRST]} north fill={flash ? GOLD : GREEN} sw={3 + 6 * m.pulse(pr + 4, 16)} k={() => m.lerp([pe - 6, pe + 4], [0.6, 1])} />
          <OnMap at={FIRST}>{(x, y) => {
            const tk = m.pop(po, 10) * (1 - m.lerp([tagOut, tagOut + 8], [0, 1]));
            const dot = m.lerp([ba - 2, ba + 10], [0, 1]);
            return (
              <g>
                {/* the ring round Keralam: drawn on "पहला", punched on "पर", gone on the pull back */}
                <Ring x={x} y={y} r={110} ry={150} k={m.lerp([pe, pe + 14], [0, 1])} hit={pr + 2} out={si} color={GOLD} width={9} seed="dot1" />
                {/* the area tag hangs from Keralam on a stem while the figure is read */}
                {tk > 0.01 ? (
                  <g opacity={Math.min(1, tk * 1.5)}>
                    <line x1={x} y1={y - 150} x2={x} y2={y - 150 - 230 * Math.min(1, tk)} stroke={INK} strokeWidth={7} />
                    <circle cx={x} cy={y - 150} r={10} fill={INK} />
                    <Alive x={x} y={y - 400} hit={pr + 4} idle={1}><Tag x={x} y={y - 400} k={tk} text={`केरलम ${fg?.area ?? ""}`} bg={GREEN} fg="#ffffff" size={62} /></Alive>
                  </g>
                ) : null}
                {/* far out, all that is left of it: a green dot pulsing in a ring */}
                {dot > 0 ? (
                  <g>
                    <circle cx={x} cy={y} r={(70 + 26 * m.wave(26, 1)) * dot} fill={GREEN} opacity={0.18 * dot} />
                    <circle cx={x} cy={y} r={18 * dot * (1 + 0.15 * m.pulse(dh + 4, 10))} fill={GREEN} stroke="#ffffff" strokeWidth={5} />
                  </g>
                ) : null}
                <Ring x={x} y={y} r={95} k={m.lerp([dh - 2, dh + 14], [0, 1])} hit={dh + 4} color={GREEN} width={10} seed="dot2" />
              </g>
            );
          }}</OnMap>
        </Arctic>
        </Magnifier>
      </View>
    </Stage>
    <SourceLine p={p} y={120} />
    </>
  );
};

export default Dot;
