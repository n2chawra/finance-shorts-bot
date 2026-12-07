// Promise: "भरतनाट्यम उन {fact1} शास्त्रीय नृत्यों में से एक है, जिन्हें संगीत नाटक अकादमी मानती है। बाकी कहाँ?" Tamil Nadu
// close: the dancer turns on "भरतनाट्यम"; a badge with the count drops on "नृत्यों"; the Akademi's brass seal rolls in on
// "अकादमी" and stamps a tick on the sign on "मानती".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, SourceLine, Stage, Txt, View, countText, motion } from "../../flat/kit";
import { AtState, Badge, QPin, COL, DanceStage, F, MapWith, TN, lerpF, zoomF } from "./props";

const Akadami: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const count = (p.beat.params as { fig?: { count?: string } }).fig?.count ?? "";
  const sh = m.at("shastriya", 30), bh = m.at("bharat2", 2), nr = m.at("nrityon", 24), ak = m.at("akadami", 50), mn = m.at("maanti", 62), bq = m.at("baki", 80);
  const f0 = lerpF(zoomF(F.tnClose, 1.35, -0.6, 0.4), F.tnClose, m.lerp([nr - 4, nr + 16], [0, 1]));
  const f = lerpF(f0, zoomF(F.tnClose, 1.12, 0, 0.15), m.lerp([mn - 4, bq + 10], [0, 1]));
  const sg = m.at("sangeet", 100);
  const seal = Math.max(0.35 * m.lerp([sg, sg + 10], [0, 1]), m.pop(ak, 12)), tick = m.lerp([mn + 2, mn + 14], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.012) + 0.03 * m.pulse(mn + 2, 6)}>
        <MapWith f={f} t={m.t} done={[]} cur={{ [TN]: { fill: COL[TN]!, lift: 0.45 } }}>
          <AtState state={TN}>{(x, y) => (
            <g>
              <DanceStage x={x - 60} y={y + 120} k={1} s={1.2} name="भरतनाट्यम" kind="bharat" t={m.t} pose={1} spin={m.pulse(bh + 8, 14)} lights={0.5 + 0.5 * m.pulse(sh + 4, 12)} star={tick} />
              {seal > 0 ? (
                <g transform={`translate(${Math.min(x + 260, 800) - (1 - Math.min(1, seal)) * 300} ${y + 60}) rotate(${(1 - Math.min(1, seal)) * -200})`} opacity={Math.min(1, seal * 2)}>
                  <circle r={150} fill={INK} opacity={0.35} transform="translate(8 10)" />
                  <circle r={150} fill="#d9a441" stroke={INK} strokeWidth={STROKE} />
                  <circle r={128} fill="none" stroke="#8a5a14" strokeWidth={4} strokeDasharray="10 8" />
                  <Txt x={0} y={-30} size={48} fill={INK} weight={800}>संगीत नाटक</Txt>
                  <Txt x={0} y={34} size={48} fill={INK} weight={800}>अकादमी</Txt>
                </g>
              ) : null}
            </g>
          )}</AtState>
        </MapWith>
      </View>
      <Badge x={300} y={360} k={m.pop(nr, 12)} value={countText(count, m.lerp([nr, nr + 18], [0, 1]))} word="नृत्य" t={m.t} glow={m.pulse(nr + 6, 14) + m.pulse(sh + 4, 12)} />
      <QPin x={400} y={250} k={m.pop(bq, 10)} pulse={m.pulse(bq + 10, 8)} />
      <SourceLine p={p} />
    </Stage>
  );
};
export default Akadami;
