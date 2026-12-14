// "Then in {fact1}, all {fact3} leaders signed, in Aktau, on the Kazakh shore."
// Close on Aktau on Kazakhstan's Caspian coast: the year flies down on "Then"; a treaty sheet stands on the shore and
// five flags pop up in a row on it on "leaders" (the figure as the flags it counts); five signatures scribble on one
// after another on "signed"; a pin drops on Aktau with its label on "Aktau"; Kazakhstan's coast glows on "Kazakh"; a
// seal stamps the sheet on "shore".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stamp, Stage, View, countText, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { MapLabel, MapPin } from "../../flat/map";
import { DateFlyIn } from "../../flat/studied";
import { AKTAU, CaspianMap, SEA, SHORES } from "./props";

type Params = { fig?: { y?: string; n?: string } };

const Sheet: React.FC<{ x: number; y: number; k: number; flags: number[]; sigs: number[]; hit?: number; count: string }> = ({ x, y, k, flags, sigs, hit, count }) => (
  <Alive x={x} y={y + 300} k={k} hit={hit} idle={0.3} seed="sheet" shadow={420}>
    <rect x={x - 230} y={y - 290} width={460} height={590} rx={14} fill={INK} opacity={0.25} transform="translate(10 14)" />
    <rect x={x - 230} y={y - 290} width={460} height={590} rx={14} fill="#fff8e6" stroke={INK} strokeWidth={7} />
    <text x={x} y={y - 205} fontFamily="Poppins" fontWeight={900} fontSize={58} textAnchor="middle" fill={INK}>CONVENTION</text>
    <text x={x + 150} y={y - 130} fontFamily="Poppins" fontWeight={900} fontSize={56} textAnchor="middle" fill="#d8473a">{count}</text>
    {SHORES.map((s, i) => {
      const yy = y - 110 + i * 92;
      return (
        <g key={s}>
          {flags[i]! > 0 ? <g transform={`translate(${x - 160} ${yy}) scale(${flags[i]})`}><rect x={-4} y={-30} width={88} height={60} fill={INK} /><FlagArt name={s} x={0} y={-26} w={80} h={52} /></g> : null}
          <line x1={x - 50} x2={x + 190} y1={yy + 22} y2={yy + 22} stroke="#c9b48a" strokeWidth={5} />
          {/* the pen riding the tip of the signature being written */}
          {sigs[i]! > 0 && sigs[i]! < 1 ? (
            <g transform={`translate(${x - 40 + 184 * sigs[i]!} ${yy + 6 - 14 * Math.sin(sigs[i]! * 22)}) rotate(35)`}>
              <rect x={-9} y={-86} width={18} height={80} rx={6} fill="#1f3f8a" stroke={INK} strokeWidth={5} />
              <path d="M-9,-6 L9,-6 L0,10 Z" fill="#e8d7a8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            </g>
          ) : null}
          {sigs[i]! > 0 ? <path d={`M${x - 40},${yy + 12} c20,-40 30,30 50,-6 s30,-30 44,10 s34,-20 50,-4 s20,10 40,-12`} fill="none" stroke="#1f3f8a" strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={`${sigs[i]} 1`} /> : null}
        </g>
      );
    })}
  </Alive>
);

const Aktau: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const th = m.at("then", 2), le = m.at("leaders", 20), si = m.at("signed", 30), ak = m.at("aktau", 44), ka = m.at("kazakh", 56), sh = m.at("shore", 66);
  const flags = SHORES.map((_, i) => m.pop(le + i * 3));
  const sigs = SHORES.map((_, i) => m.lerp([si + i * 5, si + i * 5 + 8], [0, 1]));
  const shown = flags.filter((k) => k > 0.5).length;
  const count = shown ? countText(f.n ?? "", shown / SHORES.length) : "";
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      {/* camera: medium on the shore, close on the sheet as they sign, easing back to medium on Aktau and holding */}
      <View zoom={m.lerp([si - 4, si + 14], [1.08, 1.24]) - m.lerp([ak - 2, ak + 16], [0, 0.1])} cx={m.lerp([ak - 2, ak + 16], [640, 600])} cy={m.lerp([0, m.end], [700, 660])}>
        <CaspianMap w={p.tl.width} h={p.tl.height} tint={0.45} trace={{ Kazakhstan: m.lerp([ka, ka + 18], [0, 1]) }}>
          <MapLabel at={[54.6, 44.9]} text="KAZAKHSTAN" size={50} k={m.pop(ka)} type={m.lerp([ka, ka + 12], [0, 1])} />
          <MapPin at={AKTAU} k={m.pop(ak)} hit={sh} r={26} />
          <MapLabel at={AKTAU} text="AKTAU" size={58} dy={-80} k={m.pop(ak + 4)} hit={ka} />
        </CaspianMap>
      </View>
      <g transform="translate(790 1060) scale(0.78) translate(-790 -1060)"><Sheet x={790} y={1060} k={m.pop(th + 4)} flags={flags} sigs={sigs} hit={si} count={count} />
      <Stamp x={790} y={1260} text="SIGNED" size={58} k={m.pop(sh)} rot={-12} /></g>
      <DateFlyIn text={f.y ?? ""} start={th} x={330} y={300} size={180} />
    </Stage>
  );
};
export default Aktau;
