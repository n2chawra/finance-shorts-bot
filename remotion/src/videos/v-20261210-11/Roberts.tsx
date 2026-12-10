// Payoff: "And it sliced off a tip of land: Point Roberts, part of the US you can only drive to through Canada." A close
// map of the Tsawwassen peninsula and Boundary Bay drawn here from real coordinates (simplified; Natural Earth has no
// detail at this scale): the line slashes across the peninsula, the tip below it lifts in the US flag, a pin and its
// name drop on it, and a car drives north out of Point Roberts, round through Canada and back across the line at Blaine.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Alive, Ring } from "../../flat/life";
import { Glow } from "../../flat/kit";
import { SeaMarks, type LL } from "./props";

const LON0 = -122.93, LAT0 = 49.02, K = 120000;   // px per radian
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const P = ([lon, lat]: LL): [number, number] => [540 + ((lon - LON0) * Math.PI / 180) * K, 900 - (merc(lat) - merc(LAT0)) * K];
const pathOf = (ring: LL[], close = true) => ring.map((q, i) => { const [x, y] = P(q); return `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`; }).join(" ") + (close ? " Z" : "");

const LAND: LL[] = [[-123.25, 49.2], [-123.2, 49.13], [-123.15, 49.07], [-123.105, 49.03], [-123.095, 49.0], [-123.093, 48.98], [-123.08, 48.968],
  [-123.05, 48.963], [-123.03, 48.968], [-123.022, 48.985], [-123.03, 49.01], [-123.04, 49.05], [-122.97, 49.075], [-122.88, 49.065], [-122.85, 49.03],
  [-122.78, 49.01], [-122.76, 49.0], [-122.752, 48.99], [-122.78, 48.95], [-122.74, 48.9], [-122.66, 48.86], [-122.5, 48.85], [-122.5, 49.25], [-123.25, 49.25]];
const ROAD: LL[] = [[-123.06, 48.975], [-123.07, 49.0], [-123.075, 49.03], [-123.06, 49.055], [-123.0, 49.075], [-122.93, 49.08], [-122.87, 49.07],
  [-122.82, 49.04], [-122.776, 49.012], [-122.756, 49.002], [-122.75, 48.985], [-122.745, 48.95]];

const Roberts: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sl = m.at("sliced", 4), ti = m.at("tip", 14), po = m.at("point", 30), ro = m.at("roberts", 38), dr = m.at("drive", 66), us = m.at("us", 56), ca = m.at("canada", 86);
  const [, y49] = P([-123, 49]);
  const cut = m.lerp([0, sl + 10], [0.35, 1]);
  const lift = m.lerp([ti, ti + 12], [0, 1]);
  const roadK = m.lerp([dr, ca + 20], [0, 1]);
  const pts = ROAD.map(P);
  let len = 0;
  const seg = pts.slice(1).map((q, i) => { const l = Math.hypot(q[0] - pts[i]![0], q[1] - pts[i]![1]); len += l; return l; });
  let rest = roadK * len, cx = pts[0]![0], cy = pts[0]![1], ang = -90;
  for (let i = 0; i < seg.length; i++) {
    const a = pts[i]!, b = pts[i + 1]!, l = seg[i]!;
    ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    if (rest <= l) { const q = l > 0 ? rest / l : 0; cx = a[0] + (b[0] - a[0]) * q; cy = a[1] + (b[1] - a[1]) * q; break; }
    rest -= l; cx = b[0]; cy = b[1];
  }
  const [px, py] = P([-123.055, 48.973]);
  const zoom = 1 + 0.2 * m.lerp([po, po + 16], [0, 1]) - 0.2 * m.lerp([dr - 4, dr + 16], [0, 1]);
  const focus = m.lerp([po, po + 16], [0, 1]) * (1 - m.lerp([dr - 4, dr + 16], [0, 1]));
  const land = pathOf(LAND);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.3}>
      <View zoom={zoom + m.wave(80, 0.008)} cx={540 + (px - 540) * focus * 0.8} cy={960 + (py - 960) * focus * 0.8}>
        <rect x={-600} y={-600} width={2280} height={3120} fill="#5f9fae" />
        <SeaMarks />
        <defs>
          <clipPath id="v1210-us"><rect x={-600} y={y49} width={2280} height={2000} /></clipPath>
          <clipPath id="v1210-ca"><rect x={-600} y={-1400} width={2280} height={1400 + y49} /></clipPath>
          <clipPath id="v1210-tip"><path d={land} /></clipPath>
        </defs>
        <g clipPath="url(#v1210-ca)"><path d={land} fill="#e07a6c" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
        <g clipPath="url(#v1210-us)"><path d={land} fill={m.pulse(us + 6, 10) > 0 ? "#5560a8" : "#7c80b3"} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
        <g transform={`translate(0 ${-lift * 22})`} clipPath="url(#v1210-us)">
          <g clipPath="url(#v1210-tip)" opacity={lift}>
            <rect x={px - 240} y={y49} width={400} height={200} fill="#ffffff" />
            <FlagArt name="United States of America" x={px - 230} y={y49} w={360} h={240} />
          </g>
        </g>
        {([[-123.07, 49.02], [-123.05, 49.045], [-122.98, 49.1], [-122.9, 49.11], [-122.8, 49.035], [-122.83, 49.08], [-122.72, 48.96], [-122.68, 48.92], [-123.12, 49.1]] as LL[]).map((q, i) => {
          const [hx, hy] = P(q);
          return (
            <Alive key={i} x={hx} y={hy} k={1} seed={`h${i}`} shadow={24}>
              <rect x={hx - 22} y={hy - 30} width={44} height={30} fill="#f4e9cf" stroke={INK} strokeWidth={4} />
              <path d={`M${hx - 30},${hy - 28} L${hx},${hy - 54} L${hx + 30},${hy - 28} Z`} fill="#b5453a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            </Alive>
          );
        })}
        <text x={P([-122.92, 48.995])[0]} y={P([-122.92, 48.995])[1]} fontFamily="Poppins" fontWeight={800} fontSize={44} textAnchor="middle" fill="#e8f4f2" opacity={0.85}>BOUNDARY BAY</text>
        <path d={`M${-200},${y49} L${-200 + 1480 * cut},${y49}`} stroke={INK} strokeWidth={20} strokeLinecap="round" />
        <path d={`M${-200},${y49} L${-200 + 1480 * cut},${y49}`} stroke="#ffd84a" strokeWidth={11} strokeLinecap="round" />
        {cut > 0 && cut < 1 ? <Glow x={-200 + 1480 * cut} y={y49} r={60} color="#fff2b0" o={0.9} /> : null}
        <text x={P([-122.95, 49.12])[0]} y={P([-122.95, 49.12])[1]} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={54} fill="#ffffff" stroke={INK} strokeWidth={8} paintOrder="stroke">CANADA</text>
        <text x={P([-122.62, 48.92])[0]} y={P([-122.62, 48.92])[1]} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={54} fill="#ffffff" stroke={INK} strokeWidth={8} paintOrder="stroke">USA</text>
        <path d={pathOf(ROAD, false)} fill="none" stroke={INK} strokeWidth={22} pathLength={1} strokeDasharray={`${roadK} 1`} strokeLinecap="round" strokeLinejoin="round" />
        <path d={pathOf(ROAD, false)} fill="none" stroke="#f6f0dc" strokeWidth={13} pathLength={1} strokeDasharray={`${roadK} 1`} strokeLinecap="round" strokeLinejoin="round" />
        <Ring x={px} y={py} r={130} k={m.lerp([ti, ti + 12], [0, 1])} hit={po} color="#ffd84a" width={9} out={dr} />
        <Alive x={px} y={py - 20} k={m.pop(po)} hit={ro} seed="pin">
          <path d={`M${px},${py - 10} C${px - 40},${py - 70} ${px - 40},${py - 120} ${px},${py - 120} C${px + 40},${py - 120} ${px + 40},${py - 70} ${px},${py - 10} Z`} fill="#e8453c" stroke={INK} strokeWidth={5} />
          <circle cx={px} cy={py - 88} r={14} fill="#ffffff" stroke={INK} strokeWidth={4} />
        </Alive>
        {m.pop(ro) > 0 ? (
          <g opacity={Math.min(1, m.pop(ro) * 2)}>
            <rect x={px - 230} y={py + 50} width={460} height={86} rx={14} fill="#fff6e0" stroke={INK} strokeWidth={5} />
            <text x={px} y={py + 108} fontFamily="Poppins" fontWeight={900} fontSize={50} textAnchor="middle" fill={INK}>POINT ROBERTS</text>
          </g>
        ) : null}
        {roadK > 0 ? (
          <g transform={`translate(${cx} ${cy}) rotate(${ang})`}>
            <rect x={-38} y={-22} width={76} height={44} rx={12} fill="#e8453c" stroke={INK} strokeWidth={5} />
            <rect x={-6} y={-17} width={26} height={34} rx={6} fill="#bfe3f2" stroke={INK} strokeWidth={3} />
            <circle cx={-22} cy={-24} r={7} fill={INK} /><circle cx={22} cy={-24} r={7} fill={INK} />
            <circle cx={-22} cy={24} r={7} fill={INK} /><circle cx={22} cy={24} r={7} fill={INK} />
          </g>
        ) : null}
      </View>
    </Stage>
  );
};
export default Roberts;
