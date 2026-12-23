// Usa (promise): "बाकी ज़्यादातर के पास, अमेरिकी पासपोर्ट। और असली नंबर वन, आपकी सोच से कहीं पास है।" The same crowd: on "बाकी"
// the faded figures come back to full colour on the right, holding their other passports, and India's flag unfurls behind
// the small group; on "अमेरिकी" the US flag unfurls behind the big one; on "असली"
// the camera pulls out over the Atlantic and glides east to India with the hook's gold crown riding along over it, which lifts and glows on "सोच"; on "पास" a dotted line
// hops over the Arabian Sea to a dark country under a big '?', and the crown settles on the '?'.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { At, CITY, Crown, FlightArc, PassCrowd, Pill, Quest, W, WorldBeat, fromPpd, noPans, paramsOf } from "./props";

const Usa: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const ba = m.at("baki", 10), am = m.at("amriki", 56), asl = m.at("asli", 99), so = m.at("soch", 142), pa = m.at("paas", 170);
  return (
    <WorldBeat p={noPans(p)} keys={[[0, W.usaNear], [asl - 6, { c: [-50, 34], s: 360 }, 40], [asl + 26, fromPpd([61.0, 22.0], 20), 46]]}
      india={m.t >= so ? "#ffb35c" : undefined}
      colors={() => ({ "United States of America": { fill: "#3d8bd9", lift: 0.2 }, "Saudi Arabia": { fill: "#3a4a5a", k: m.lerp([pa - 8, pa + 4], [0, 1]), lift: 0.35 * m.pulse(pa + 6, 16) } })}>
      {() => (
        <g>
          <At at={CITY.USA!}>{(x, y) => (
            <g>
              <g opacity={1 - m.lerp([asl + 4, asl + 18], [0, 1])}>
              {m.t >= ba + 4 ? <line x1={x - 390} y1={y - 490} x2={x - 390} y2={y + 40} stroke={INK} strokeWidth={8} strokeLinecap="round" /> : null}
              {m.t >= am - 6 ? <line x1={x + 60} y1={y - 620} x2={x + 60} y2={y - 60} stroke={INK} strokeWidth={8} strokeLinecap="round" /> : null}
              <FlagArt name="India" x={x - 250 - 140} y={y - 480} w={280} h={186} k={m.lerp([ba + 4, ba + 20], [0, 1])} wave />
              <FlagArt name="United States of America" x={x + 230 - 170} y={y - 610} w={340} h={210} k={m.lerp([am - 6, am + 10], [0, 1])} wave />
              </g>
              <PassCrowd x={x} y={y + 70} t={m.t} n={14} kept={5} from={-300} s={2} gap={54} raiseAt={-300} flipAt={-300} split={1} dim={1 - m.lerp([ba, ba + 14], [0, 1])} glowAt={-300} leftX={-250} rightX={230} o={1 - m.lerp([asl + 4, asl + 18], [0, 1])} />
              <Pill x={x - 250} y={y + 250} text={labels.nri ?? ""} k={m.pop(ba + 8, 9)} out={asl - 4} size={46} />
            </g>
          )}</At>
          <At at={CITY.Mumbai!}>{(ix, iy) => (
            <At at={CITY.Riyadh!}>{(sx, sy) => (
              <g>
                <FlightArc a={[ix, iy]} b={[sx, sy]} k={m.lerp([pa - 14, pa + 2], [0, 1])} bend={-200} color="#ffe27a" w={10} />
                <Quest x={sx} y={sy - 150} k={m.pop(pa, 9)} t={m.t} size={180} text={labels.q ?? "?"} hit={pa + 10} />
                {m.t >= asl - 2 ? (() => {
                  // the gold crown of the hook rides along over the flight, then settles on the '?' across the sea
                  const d = m.lerp([pa - 10, pa + 6], [0, 1]);
                  const cx = 540 + (sx - 540) * d + 30 * Math.sin(m.t / 9) * (1 - d), cy = 560 + (sy - 330 - 560) * d + 14 * Math.sin(m.t / 6) * (1 - d);
                  return (
                    <g transform={`translate(${cx} ${cy}) scale(${(1 - 0.45 * d) * m.pop(asl - 2, 10)}) rotate(${8 * Math.sin(m.t / 11) * (1 - d)}) translate(${-cx} ${-cy})`}>
                      <Crown x={cx} y={cy} text="" k={1} t={m.t} hit={pa + 8} />
                    </g>
                  );
                })() : null}
              </g>
            )}</At>
          )}</At>
        </g>
      )}
    </WorldBeat>
  );
};
export default Usa;
