// Payoff: "केरलम! कथकली और मोहिनीअट्टम, {fact3} स्टेट्स में अकेला, जिसके पास दो शास्त्रीय नृत्य हैं।" Keralam paints green,
// traces gold and lifts on "केरलम"; the Kathakali stage rises on "कथकली", the Mohiniyattam stage beside it on
// "मोहिनीअट्टम"; a gold ribbon with the count of states sweeps in on "अकेला"; both signs flash and the "2" badge pops on
// "नृत्य".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { AtState, Badge, COL, DanceStage, F, KL, MapWith, SIX, Spot, TN, lerpF, zoomF } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { states?: string; two?: string } }).fig ?? {};
  const kl = m.at("keralam", 2), kk = m.at("kathakali", 16), mo = m.at("mohini", 30), ak = m.at("akela", 50), nr = m.at("nritya", 70);
  const f = lerpF(zoomF(F.south, 0.8, -1, 2), zoomF(F.kl, 1.0, 0.9, 0.4), m.lerp([kl, kl + 22], [0, 1]));
  const rib = m.lerp([ak, ak + 14], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.32}>
      <View zoom={1.02 + m.wave(80, 0.012) + 0.04 * m.pulse(kl + 4, 8)}>
        <MapWith f={f} t={m.t} done={SIX.filter((s) => s !== TN)} cur={{ [TN]: { fill: "#f3d9bd", k: 1 }, [KL]: { fill: COL[KL]!, paint: m.lerp([kl, kl + 14], [0, 1]), lift: 0.5, trace: m.lerp([kl, kl + 22], [0, 1]), traceColor: "#ffd84a" } }}>
          <AtState state={KL}>{(x, y) => (
            <g>
              <Spot x0={250} x={x - 40} y={y + 60} k={1 - m.lerp([kl + 20, kl + 40], [0, 0.5])} w={200} />
              <DanceStage x={Math.max(x - 110, 230)} y={y - 170} k={m.pop(kk - 4, 12)} s={0.8} name="कथकली" kind="kathakali" t={m.t} pose={m.lerp([kk, kk + 12], [0.3, 1])} lights={0.9} flash={m.pulse(kk + 4, 10) + m.pulse(nr + 4, 12)} signDy={-10} />
              <DanceStage x={Math.max(x - 40, 300)} y={y + 210} k={m.pop(mo - 4, 12)} s={0.72} name="मोहिनीअट्टम" kind="mohini" t={m.t + 9} pose={0.5 + 0.4 * Math.sin(m.t / 12)} lights={0.9} flash={m.pulse(mo + 4, 10) + m.pulse(nr + 4, 12)} signDy={-10} signSize={48} />
            </g>
          )}</AtState>
        </MapWith>
      </View>
      {rib > 0 ? (
        <g transform={`translate(${540 - (1 - rib) * 700} 300) rotate(-4)`}>
          <rect x={-330 + 8} y={-62 + 10} width={660} height={124} rx={20} fill={INK} opacity={0.35} />
          <rect x={-330} y={-62} width={660} height={124} rx={20} fill="#ffd84a" stroke={INK} strokeWidth={STROKE} />
          <Txt x={0} y={4} size={66} fill={INK} weight={900}>{`${fig.states ?? ""} स्टेट्स में अकेला`}</Txt>
        </g>
      ) : null}
      <Badge x={830} y={520} k={m.pop(nr, 12)} value={fig.two ?? ""} word="नृत्य" t={m.t} glow={m.pulse(nr + 6, 14)} fill="#33d17a" />
    </Stage>
  );
};
export default Payoff;
