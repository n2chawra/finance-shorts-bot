// Loop: "आपके स्टेट का टैक्स कितना? एक ही पेट्रोल…" The whole painted map; a pin with a little house drops and hops from state to
// state on "आपके", a '?' tag pops on it on "कितना?", the camera glides north-east to Delhi and Kolkata on "एक", and the fuel
// nozzle swings in again over the two pumps on "पेट्रोल…", leading back into the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { At, C, CITY, MapBeat, Nozzle, Quest, Station, before, paramsOf } from "./props";

const HOPS: [number, number][] = [[75.7, 19.6], [79.6, 21.8], [80.9, 26.9], [85.6, 25.6], [84.4, 20.6]];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const aa = m.at("aapke", 2), ki = m.at("kitna", 18), ek = m.at("ek", 32), pe = m.at("petrol", 44);
  const hop = Math.max(0, (m.t - aa) / 9);
  const i0 = Math.min(HOPS.length - 1, Math.floor(hop)), i1 = Math.min(HOPS.length - 1, i0 + 1), f = Math.min(1, hop - Math.floor(hop));
  const pos: [number, number] = [HOPS[i0]![0] + (HOPS[i1]![0] - HOPS[i0]![0]) * f, HOPS[i0]![1] + (HOPS[i1]![1] - HOPS[i0]![1]) * f];
  return (
    <MapBeat p={p} keys={[[0, C.india], ["kitna", { c: [81.0, 22.6], ppd: 44 }], ["ek", C.north, 30]]} states={() => before(8)}>
      {() => (
        <g>
          <At at={pos}>{(x, y) => m.t >= aa && m.t < ek + 10 ? (
            <g transform={`translate(${x} ${y - 110 * Math.abs(Math.sin(Math.PI * f))}) scale(${1.6 * (1 + 0.12 * (f > 0.9 ? Math.sin((f - 0.9) * 31) : 0))})`} opacity={m.pop(aa, 8) * (1 - m.lerp([ek, ek + 10], [0, 1]))} data-probe="skip">
              <path d="M0 0 L-34 -60 A 40 40 0 1 1 34 -60 Z" fill="#ffffff" stroke={INK} strokeWidth={6} />
              <path d="M-18 -66 L0 -84 L18 -66 L18 -46 L-18 -46 Z" fill="#e8453c" stroke={INK} strokeWidth={4} />
              <Quest x={60} y={-150} k={m.pop(ki, 8)} t={m.t} size={90} text={labels.q ?? "?"} />
            </g>
          ) : null}</At>
          <At at={CITY.Kolkata!}>{(x, y) => <Station x={x - 40} y={y + 200} t={m.t} at={-30} name={labels.kolkata ?? ""} q="" s={0.85} gauge={false} dx={-60} k={m.lerp([ek, ek + 14], [0, 1])} hit={pe} />}</At>
          <At at={CITY.Delhi!}>{(x, y) => <Station x={x + 30} y={y + 200} t={m.t} at={-30} name={labels.delhi ?? ""} q="" s={0.85} gauge={false} dx={20} k={m.lerp([ek, ek + 14], [0, 1])} />}</At>
          <At at={[82.8, 27.6]}>{(x, y) => <Nozzle x={x} y={y - 60} s={1.15} t={m.t} swing={-10 * (1 - m.lerp([pe, pe + 14], [0, 1]))} k={m.lerp([pe - 4, pe + 8], [0, 1])} />}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Loop;
