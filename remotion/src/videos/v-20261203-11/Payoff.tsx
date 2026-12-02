// "From {fact4}, the new king, Philip, scrapped Aragon's own laws, and the two crowns finally became one, more than two
// centuries after that wedding." The year sign flips to the figure; a crown stamps onto Madrid where Philip stands;
// the law book over Aragon tears and falls; the two crowns slide together; an eraser rubs out the old border and Spain
// fills with one flag; the wedding year shows small beside the new one, the rings glowing on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Stage, Txt, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Crown, GOLD, IBERIA, LawBook, MADRID, Map, Old, On, RED, Rings, Royal, Seam, SpainFlag, YearSign, ZARAGOZA, mix, seamAt, Eraser, type KId, type KLook } from "./props";

type Params = { fig?: { year?: string; wed?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const fr = m.at("from", 2), ki = m.at("king", 40), ph = m.at("philip", 50), sc = m.at("scrapped", 64), la = m.at("laws", 80), cr = m.at("crowns", 96), on = m.at("became", 112), ce = m.at("centuries", 130), we = m.at("wedding", 146);
  const erase = m.lerp([on - 6, on + 26], [0, 1]);
  const st: Partial<Record<KId, KLook>> = {
    castile: { k: 1 }, aragon: { k: 1 }, granada: { k: 1, to: RED, join: 1 }, navarre: { k: 1, to: GOLD, join: 1 },
  };
  const f = mix({ center: [-2.4, 40.4], scale: 6800 }, IBERIA, m.lerp([on - 2, on + 22], [0, 1]));
  const slide = m.lerp([cr, cr + 14], [0, 1]);
  const eAt = seamAt(erase);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Old st={st} />
          <SpainFlag k={m.lerp([on + 6, on + 24], [0, 1])} trace={m.lerp([on + 6, on + 34], [0, 1])} />
          <Seam k={1} erase={erase} />
          <On at={eAt} draw={(x, y) => <Eraser x={x + 40} y={y} s={120} k={erase > 0 && erase < 1 ? 1 : 0} t={m.t} />} />
          <On at={ZARAGOZA} draw={(x, y) => <LawBook x={x} y={y - 60} s={170} k={1} tear={m.lerp([sc, sc + 14], [0, 1]) + m.lerp([la, la + 14], [0, 1])} />} />
          <On at={MADRID} draw={(x, y) => <g>
            <Royal who="philip-v" x={x - 40} y={y + 210} s={150} k={m.pop(ph, 12)} armR={[120, 30]} />
            <Crown x={x - 40} y={y - 230} s={80} k={m.pop(ki, 10)} />
          </g>} />
          <On at={[-2.1, 41.6]} draw={(x, y) => <g opacity={1 - m.lerp([on, on + 10], [0, 1])}>
            <Crown x={x - 140 * (1 - slide)} y={y} s={90} k={m.pop(cr - 6, 10)} />
            <Crown x={x + 140 * (1 - slide)} y={y} s={90} k={m.pop(cr - 6, 10)} />
          </g>} />
          <On at={[-2.1, 41.6]} draw={(x, y) => <Crown x={x} y={y} s={120} k={m.pop(on, 12)} />} />
          <MapLabel at={[-3.8, 39.3]} text="PHILIP" size={52} k={m.pop(ph + 4, 12)} type={m.lerp([ph + 4, ph + 16], [0, 1])} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <YearSign text={fig.year ?? ""} k={m.pop(fr, 12)} flip={m.lerp([39, 49], [0, 1])} />
        {m.t >= ce ? (
          <g transform={`translate(270,${330 - 20 * m.pop(ce, 10)})`} opacity={Math.min(1, m.pop(ce, 10))}>
            <Block x={-150} y={-80} w={300} h={160} fill="#f4e6c4" r={14} />
            <Txt x={0} y={-28} size={30} fill="#7a5a32" weight={800} deco>WEDDING</Txt>
            <Txt x={0} y={50} size={70} fill="#3a2a1a" weight={900}>{fig.wed ?? ""}</Txt>
            <path d={`M160,0 L340,0`} stroke="#3a2a1a" strokeWidth={8} strokeDasharray={`${180 * m.lerp([ce, ce + 14], [0, 1])} 200`} />
            <Rings x={0} y={-130} s={60} k={m.pop(we, 10)} glow={m.pulse(we + 6, 16)} />
          </g>
        ) : null}
      </svg>
    </Stage>
  );
};
export default Payoff;
