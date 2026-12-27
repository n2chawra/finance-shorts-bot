// Alaska goes home: frame 0 has Alaska already torn off North America, lifted with its shadow, a red REFUND receipt
// pinned on it, sliding west over the Bering Strait toward Russia, its home a dark water-filled hole with a dashed
// outline. On "Alaska" it shudders and the receipt's TO: RUSSIA is stamped; on "home" it speeds west; on "Russia" it
// docks on Chukotka's coast with a thud ring and fills with Russia's flag, the camera easing back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { ImpactRing, Stamp } from "../../flat/life";
import { MapLabel, Slide } from "../../flat/map";
import { Realm } from "../../flat/history";
import { MapStage, On, OnMany, Track, ease, geoOf, type M } from "./Atlas";
import { FLAGS, LOOKS, Receipt, SEA, type LL } from "./props";

/** Alaska's middle at home (about), and where it docks against Russia (its west tip pressed on Chukotka). */
export const AK_HOME: LL = [-152.5, 64.2];
export const AK_DOCK: LL = [-157.3, 64.75];

/** The hook's frame-0 pose (the loop ends on it): Alaska already lifting off its spot, barely moved. */
export const POSE0 = { k: 0.08, lift: 0.6 };

/** How far along its slide Alaska is in the hook: creeping from frame 0, faster from "home", docked (1) on "Russia". */
export const hookK = (t: number, h: number, r: number): number =>
  POSE0.k + 0.08 * Math.max(0, Math.min(1, t / Math.max(1, h))) + (1 - POSE0.k - 0.08) * ease((t - h) / Math.max(8, r - h));

/** The hole Alaska leaves: dark water in its outline, rippling, with a dashed white edge. */
export const AlaskaHole: React.FC<{ k: number; t: number }> = ({ k, t }) => (k > 0 ? (
  <g opacity={k}>
    <Realm names={["Alaska"]} fill="#2f5566" k={1} opacity={0.75} />
    <Realm names={["Alaska"]} fill={SEA} k={1} opacity={0.25 + 0.1 * Math.sin(t / 10)} pattern="hatch" />
  </g>
) : null);

/** The torn seam on the Yukon line: a glowing crack with sparks and dust thrown off it while `k` > 0. */
export const Tear: React.FC<{ line: LL[]; k: number; t: number }> = ({ line, k, t }) => {
  if (k <= 0 || line.length < 2) return null;
  return (
    <g data-probe="skip">
      <g opacity={k}>
        <Track line={line} k={1} color="#ff7a2a" width={16} glow={1.6} />
        <Track line={line} k={1} color="#ffe680" width={6} />
      </g>
      <OnMany lls={line} draw={(xy) => (
        <g opacity={k}>
          {xy.flatMap((q, i) => (q ? Array.from({ length: 3 }, (_, j) => {
            const ph = ((t + i * 7 + j * 11) % 18) / 18;
            const dx = (j - 1) * 26 + 40 * ph, dy = -50 * ph + 60 * ph * ph;
            return <circle key={`${i}-${j}`} cx={q[0] + dx} cy={q[1] + dy} r={(1 - ph) * 14 + 3} fill={j === 1 ? "#ffd84a" : "#ff8a3a"} stroke="#1d1a2b" strokeWidth={2} opacity={(1 - ph) * 0.95} />;
          }) : []))}
        </g>
      )} />
    </g>
  );
};

/**
 * Alaska sliding toward Russia at `k` (0 home → 1 docked), rocking by `rot`, raised off the map by `lift` (0..1, its
 * shadow dropping away under it), white wake lines streaming behind its east edge at speed `v`, with its REFUND receipt
 * (`receipt` 0..1, `stamp` the frame TO: RUSSIA lands) and Russia's flag filling it (`flagK`).
 */
export const AlaskaGo: React.FC<{ m: M; k: number; rot: number; flagK: number; receipt: number; stampAt: number; label?: boolean; lift?: number; v?: number; rs?: number }> = ({ m, k, rot, flagK, receipt, stampAt, label = true, lift = 0.6, v = 0, rs = 0.72 }) => {
  const here: LL = [AK_HOME[0] + (AK_DOCK[0] - AK_HOME[0]) * k, AK_HOME[1] + (AK_DOCK[1] - AK_HOME[1]) * k];
  const up = 12 + 58 * lift;
  return (
    <On ll={here} draw={(x, y) => (
      <g>
        <g transform={`translate(${18 * lift} ${16 * lift})`} opacity={0.25 + 0.25 * lift}>
          <Slide name="Alaska" to={AK_DOCK} k={k} fill={INK} ghost={0} />
        </g>
        {v > 0.02 ? [0, 1, 2, 3].map((i) => {
          const ph = ((m.t / 6 + i / 4) % 1);
          const wx = x + 300 + ph * 160, wy = y - 160 + i * 110;
          return <path key={i} d={`M${wx},${wy} q60,-14 ${120 + 80 * v},0`} fill="none" stroke="#f4fbfb" strokeWidth={10} strokeLinecap="round" opacity={Math.min(1, v * 6) * (1 - ph) * 0.9} data-probe="skip" />;
        }) : null}
        <g transform={`rotate(${rot} ${x} ${y}) translate(0 ${-up + m.wave(50, 4)}) translate(${x} ${y}) scale(${1 + 0.06 * lift}) translate(${-x} ${-y})`}>
          <Slide name="Alaska" to={AK_DOCK} k={k} fill={flagK > 0.5 ? FLAGS.russia!.fill : "#e3b04a"} flag={flagK > 0 ? "Russia" : undefined} flagK={flagK} ghost={0} />
          {label ? <text x={x - 40} y={y + 210} fontFamily="Poppins" fontWeight={900} fontSize={64} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={10} paintOrder="stroke">ALASKA</text> : null}
          {receipt > 0 ? (
            <g>
              <Receipt x={x - 10} y={y - 300} to="TO: RUSSIA" k={receipt} rot={-6 + m.wave(40, 2)} s={rs} />
              {m.t >= stampAt ? <Stamp x={x - 4} y={y - 60} text="REFUND" size={54} k={1} enter={stampAt} rot={-12} /> : null}
            </g>
          ) : null}
        </g>
      </g>
    )} />
  );
};

/** Where the RUSSIA label sits: on Chukotka, north of where Alaska docks. */
export const RU_LABEL: LL = [-181, 68.2];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const yukon = geoOf(p).yukon ?? [];
  const a = m.at("alaska", 10), h = m.at("home", 26), r = m.at("russia", 44);
  // lifting off at frame 0, shuddering free on "Alaska", sliding fast from "home", docked on "Russia"
  const k = hookK(m.t, h, r);
  const v = Math.max(0, k - hookK(m.t - 1, h, r)) * 12;
  const lift = POSE0.lift + (1 - POSE0.lift) * m.lerp([0, a + 6], [0, 1]) - 0.7 * m.lerp([r, r + 10], [0, 1]);
  const kick = m.t >= a ? Math.sin((m.t - a) / 1.6) * Math.exp(-(m.t - a) / 10) : 0;
  const thud = m.t >= r ? Math.sin((m.t - r) / 2.4) * Math.exp(-(m.t - r) / 9) : 0;
  const rot = -3 + Math.sin(m.t / 20) * 1.2 + kick * 5 + thud * 3;
  return (
    <MapStage p={p} look={LOOKS.north}>
      <AlaskaHole k={1} t={m.t} />
      <MapLabel at={RU_LABEL} text="RUSSIA" size={64} k={m.pop(0, 6)} hit={r} />
      <On ll={[-170.5, 65.6]} draw={(x, y) => <ImpactRing x={x} y={y} r={170} p={m.lerp([r, r + 20], [0, 1])} color="#ffd84a" width={14} />} />
      <AlaskaGo m={m} k={k} rot={rot} flagK={m.lerp([r, r + 14], [0, 1])} receipt={1} stampAt={a} lift={lift} v={v} />
      <Tear line={yukon} k={1 - m.lerp([h + 10, r], [0, 1])} t={m.t} />
    </MapStage>
  );
};
export default Hook;
