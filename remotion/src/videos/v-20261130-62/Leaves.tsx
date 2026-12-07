// "यहाँ लाइन भारत छोड़कर बांग्लादेश में चली जाती है। तो खत्म?" The head reaches India's border on "यहाँ"; it crosses with a
// flash on "छोड़कर"; Bangladesh lights with its flag on "बांग्लादेश"; the line runs across it on "चली"; on "खत्म" a finish
// flag rises at the far side and wobbles.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CG, EndFlag, F, GJ, JH, LAT, MP, MapView, OnMap, RJ, Tags, TropicLine, WB, lerpFrame, paint } from "./props";

const Leaves: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const yh = m.at("yahan", 2), ch = m.at("chhodkar", 12), bd = m.at("bangladesh", 22), cl = m.at("chali", 34), kh = m.at("khatm", 48);
  const head = 88.3 + 0.5 * m.lerp([yh, ch + 4], [0, 1]) + 2.2 * m.lerp([cl - 4, cl + 22], [0, 1]);
  const frame = lerpFrame(lerpFrame(F.border, F.east, 0.3), F.border, m.lerp([bd, bd + 20], [0, 1]));
  const st = paint([GJ, RJ, MP, CG, JH, WB]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.04 + m.wave(80, 0.01) + 0.03 * m.pulse(ch + 2, 6)}>
        <MapView frame={frame} states={st} bd={m.lerp([bd, bd + 14], [0, 1])} bdLift={0.3 * m.lerp([bd, bd + 10], [0, 1])}>
          <TropicLine head={head} t={m.t} />
          <Tags ks={{ [WB]: 1 }} size={50} />
          <OnMap at={[91.0, LAT]}>{(x, y) => <EndFlag x={Math.min(x, 860)} y={y} up={m.lerp([kh, kh + 12], [0, 1])} wob={m.t >= kh + 12 ? 6 * Math.sin((m.t - kh) / 3) : 0} />}</OnMap>
        </MapView>
        {m.t >= ch && m.t < ch + 6 ? <rect x={0} y={0} width={1080} height={1920} fill="#ffffff" opacity={0.18 * m.pulse(ch + 2, 4)} data-probe="skip" /> : null}
      </View>
    </Stage>
  );
};

export default Leaves;
