// "पर ज़मीन गिनें, तो भूटान केरलम का {kb_pct} है। यानी केरलम ज़रा सा बड़ा!" A balance scale drops on the sea beside the
// coast on "ज़मीन"; Keralam and Bhutan land in its pans on "गिनें"; the share board drops on "भूटान"; the scale wobbles on
// "यानी" and the Keralam pan sinks a hair lower on "ज़रा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { SeaRipples, StateTag } from "../../flat/india";
import { Board, F, KL, KL_C, MapView, Scale, lerpFrame } from "./props";

type Params = { fig?: { pct?: string } };

const Chip: React.FC<{ text: string; fill: string; k: number }> = ({ text, fill, k }) => k <= 0 ? null : (
  <g transform={`scale(${Math.min(1, k)})`}>
    <rect x={-120} y={-44} width={240} height={88} rx={44} fill={fill} stroke={INK} strokeWidth={6} />
    <Txt x={0} y={4} size={50} fill="#ffffff" weight={900}>{text}</Txt>
  </g>
);

const Barabar: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig ?? {};
  const zm = m.at("zameen", 2), gn = m.at("ginen", 12), bt = m.at("bhutan", 20), ya = m.at("yaani", 44), za = m.at("zara", 56);
  const frame = lerpFrame(F.kl, F.south, m.lerp([0, 40], [0.3, 0.6]));
  const wob = ya > 0 ? Math.sin((m.t - ya) / 3) * 0.6 * Math.max(0, 1 - (m.t - ya) / 24) * (m.t >= ya ? 1 : 0) : 0;
  const tilt = 0.3 * m.pulse(66, 14) - 0.25 * m.lerp([za, za + 10], [0, 1]) + wob;
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(za + 2, 7)}>
        <MapView frame={frame} states={{ [KL]: { fill: KL_C, lift: 0.4 } }} dim={0.6}>
          <SeaRipples t={m.t} />
          <StateTag state={KL} k={1} size={52} dy={-60} bg={KL_C} />
        </MapView>
      </View>
      <Alive x={590} y={1250} hit={za}>
        <Scale x={590} y={1250} k={m.pop(zm, 12)} tilt={tilt}
          left={<Chip text="केरलम" fill="#1f6a45" k={m.pop(gn, 10)} />} right={<Chip text="भूटान" fill="#b85d10" k={m.pop(gn + 5, 10)} />} />
      </Alive>
      <Alive x={720} y={330} hit={ya}><Board x={720} y={330} k={m.pop(bt, 12)} title="भूटान = केरलम का" value={fg.pct ?? ""} bg="#b85d10" w={540} /></Alive>
    </Stage>
  );
};

export default Barabar;
