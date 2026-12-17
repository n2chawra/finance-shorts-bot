// Loop: "सीटें आबादी से बँटें, या बराबर बढ़ें? आपकी राय?" The hook's picture again: UP's and Keralam's lenses of the same
// size with their chairs and crowds. A teal button "आबादी से" presses in under UP's lens on "आबादी" and the lens
// punches on "बँटें"; a sand button "बराबर" of the same size presses in under Keralam's lens on "बराबर" as the camera
// settles back to all of India; a comment bubble pops on "राय"; then the buttons and the bubble go, the crowds walk off
// and the frame is the hook's first frame again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Alive, ImpactRing } from "../../flat/life";
import { F, KER, LENS_KER, LENS_UP, Lens, MapView, OnMap, Pill, SAND, TEAL, UP, lerpFrame, states } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ab = m.at("loo0", 0), ba = m.at("loo1", 12), br = m.at("loo2", 22), ra = m.at("loo3", 36);
  const frame = lerpFrame(lerpFrame(F.india, F.up, 0.12), F.india, m.lerp([br - 4, br + 20], [0, 1]));
  const leave = m.lerp([m.end - 16, m.end - 2], [0, 1]);
  const crowd = 1 - leave;
  const bU = [LENS_UP[0], LENS_UP[1] + 222] as const, bK = [LENS_KER[0], LENS_KER[1] + 222] as const;
  return (
    <Stage p={p} bg="#0f2235" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <MapView frame={frame} states={states({ lift: 0.7 - 0.4 * leave }, { lift: 0.7 - 0.4 * leave })}>
          <OnMap at={UP}>{(x, y) => (
            <Lens lx={LENS_UP[0]} ly={LENS_UP[1]} sx={x} sy={y} k={1 + 0.1 * m.pulse(ba + 3, 6)} crowd={crowd} n={84} t={m.t} rim={TEAL} seed="hu" label="यूपी" />
          )}</OnMap>
          <OnMap at={KER}>{(x, y) => (
            <Lens lx={LENS_KER[0]} ly={LENS_KER[1]} sx={x} sy={y} k={1 + 0.1 * m.pulse(br + 3, 6)} crowd={crowd} n={56} t={m.t} rim={SAND} seed="hk" dot="#fff3df" label="केरलम" />
          )}</OnMap>
        </MapView>
        <g opacity={1 - leave}>
          <ImpactRing x={bU[0]} y={bU[1]} r={140} p={m.lerp([ab + 2, ab + 18], [0, 1])} color="#ffffff" />
          <Alive x={bU[0]} y={bU[1]} hit={ab + 6}><Pill x={bU[0]} y={bU[1]} k={m.pop(ab, 8) * (1 - leave)} text="आबादी से" bg={TEAL} size={60} /></Alive>
          <ImpactRing x={bK[0]} y={bK[1]} r={140} p={m.lerp([br + 2, br + 18], [0, 1])} color="#ffffff" />
          <Alive x={bK[0]} y={bK[1]} hit={br + 6}><Pill x={bK[0]} y={bK[1]} k={m.pop(br, 8) * (1 - leave)} text="बराबर" bg={SAND} size={60} /></Alive>
          <g transform={`translate(300 780) scale(${m.pop(ra, 10) * (1 - leave)})`} data-probe="skip">
            <path d="M -150 -90 Q -150 -130 -110 -130 L 110 -130 Q 150 -130 150 -90 L 150 30 Q 150 70 110 70 L 40 70 L 90 120 L -10 70 L -110 70 Q -150 70 -150 30 Z" fill="#ffffff" stroke={INK} strokeWidth={8} />
            {[-60, 0, 60].map((dx, i) => <circle key={dx} cx={dx} cy={-30 - 8 * Math.max(0, Math.sin((m.t - ra) / 3 - i))} r={18} fill="#e8453c" />)}
          </g>
        </g>
      </View>
    </Stage>
  );
};
export default Loop;
