// "अब चाँद का आधा, भारत पर बिछाइए: ये अकेला ही भारत की लंबाई का {mr_pct} ढक लेता है। और बाकी आधा?" India's length ruler lights
// on "अब", the Moon's centre-to-rim ruler turns into a grey half-Moon bar (true length) and lifts off on "आधा", flies on an arc
// turning onto India's north-south line and lands at Kashmir on "बिछाइए", a light runs down it to its end on "अकेला" and a ring
// marks where it stops, the ruler flashes on "लंबाई", the share badge pops beside it on "ढक" and the Moon glows on "बाकी".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Ring } from "../../flat/life";
import { StateUnion } from "../../flat/india";
import { useAt } from "../../flat/map";
import { Starfield } from "../../flat/space";
import { ShareBadge } from "../../flat/studied";
import { F, HalfBar, IndiaView, KANYA, KASHMIR, MOONBAR, MoonAt, MoonRuler, OnMap, Ruler, SAFFRON, SIDE, SKY, STATES, figOf, lerpFrame, lerpLL, useRulerPx } from "./props";

/** The half-Moon bar, flown from the Moon to India: at g = 0 it lies on the Moon as its centre-to-rim radius (pointing left,
 * toward India), it lifts with a little squash, flies on an arc while turning to India's north-south line and, at g = 1,
 * lies along India's ruler from Kashmir. Full true length the whole way, so the viewer sees the same radius move. */
const Flying: React.FC<{ g: number; lift: number; pct: number; glow: number }> = ({ g, lift, pct, glow }) => {
  const proj = useAt();
  const px = useRulerPx();
  const a = proj(KASHMIR), b = proj(KANYA), c = proj(SIDE);
  if (!a || !b || !c || lift <= 0) return null;
  const len = (px * pct) / 100;
  const ang1 = Math.atan2(b[1] - a[1], b[0] - a[0]);
  // the bar's middle: on the Moon (centre - len/2 to the left) -> on India (Kashmir + len/2 down the ruler), on an arc
  const m0: [number, number] = [c[0] - len / 2, c[1]], m1: [number, number] = [a[0] + Math.cos(ang1) * len / 2, a[1] + Math.sin(ang1) * len / 2];
  const arc = -260 * Math.sin(Math.PI * g);
  const mx = m0[0] + (m1[0] - m0[0]) * g, my = m0[1] + (m1[1] - m0[1]) * g + arc - 14 * Math.min(1, lift) * (1 - g);
  const ang = (Math.PI + (ang1 - Math.PI) * g) * 180 / Math.PI;  // from pointing left (180°) round to the ruler's angle
  const sq = 1 + 0.12 * Math.sin(Math.PI * Math.min(1, lift)) * (1 - g);
  return (
    <g transform={`translate(${mx} ${my}) rotate(${ang}) scale(${1} ${sq})`} data-probe="skip">
      <rect x={-len / 2 + 6} y={-34 + 14 + 30 * Math.sin(Math.PI * g)} width={len} height={68} rx={34} fill={INK} opacity={0.3} />
      <rect x={-len / 2} y={-34} width={len} height={68} rx={34} fill={MOONBAR} stroke={INK} strokeWidth={6} />
      <rect x={-len / 2 + 10} y={-22} width={Math.max(0, len - 20)} height={14} rx={7} fill="#ffffff" opacity={0.45 + 0.5 * glow} />
    </g>
  );
};

const Half: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p.beat.params), pct = fig.pct ?? 0, share = fig.share ?? "";
  const ab = m.at("ab", 2), aa = m.at("aadha", 10), bi = m.at("bichhaiye", 22), ak = m.at("akela", 36), la = m.at("lambai", 52), dh = m.at("dhak", 66), bk = m.at("baki", 84);
  // lifts off on "आधा", flies on "बिछाइए" and lands at Kashmir before "अकेला"
  const lift = m.lerp([aa, aa + 10], [0, 1]);
  const g = m.lerp([bi - 6, bi + 26], [0, 1]);
  const landed = m.t >= bi + 26;
  const frame = lerpFrame(F.both, lerpFrame(F.wide, F.india, 0.5), m.lerp([ak - 10, ak + 46], [0, 1]));
  return (
    <Stage p={p} bg={SKY} vignette={0.35}>
      <Starfield w={1080} h={1920} t={m.t} n={90} k={0.6} />
      <View zoom={1.02 + m.wave(70, 0.012) + 0.06 * m.lerp([dh, dh + 20], [0, 1])}>
        <IndiaView frame={frame} t={m.t}>
          <MoonAt ll={SIDE} pct={pct} t={m.t} glow={m.pulse(bk + 2, 16)} hit={bk} />
          <StateUnion names={STATES} fill={SAFFRON} lift={0.25} />
          {m.t < aa ? <MoonRuler c={SIDE} pct={pct} k={m.lerp([ab + 2, aa - 2], [0, 1])} glow={m.pulse(aa - 4, 8)} /> : null}
          <Ruler a={KASHMIR} b={KANYA} k={m.lerp([ab, ab + 14], [0.3, 1])} glow={m.pulse(la + 2, 12)} color="#ffffff" />
          {!landed ? <Flying g={g} lift={lift} pct={pct} glow={m.pulse(aa + 4, 10)} /> : <HalfBar from={0} len={pct / 100} k={1} glow={m.pulse(bi + 27, 10) + m.pulse(ak + 4, 12) + m.pulse(la + 2, 12)} />}
          {/* on "अकेला" a light runs down the laid bar to its end, where it stops past India's middle */}
          {m.t >= ak && m.t < ak + 30 ? <OnMap at={lerpLL(KASHMIR, KANYA, (pct / 100) * m.lerp([ak, ak + 26], [0, 1]))}>{(x, y) => <circle data-probe="skip" cx={x} cy={y} r={22} fill="#ffffff" stroke={INK} strokeWidth={5} />}</OnMap> : null}
          <OnMap at={lerpLL(KASHMIR, KANYA, pct / 100)}>{(x, y) => <Ring x={x} y={y} r={56} k={m.lerp([ak + 24, ak + 38], [0, 1])} hit={la} out={dh + 30} />}</OnMap>
          <OnMap at={lerpLL(KASHMIR, KANYA, pct / 100)}>{(x, y) => <ShareBadge at={[x, y]} to={[x + 250, y + 10]} text={share} label="लंबाई का" start={dh - 4} size={120} />}</OnMap>
        </IndiaView>
      </View>
    </Stage>
  );
};

export default Half;
