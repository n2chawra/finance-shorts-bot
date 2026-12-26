// Radio: "सिग्नल, कांटे, भरी पटरी, और रेडियो पर हद भेजता है: बस यहाँ तक।"
// Close at the top of the station's lattice tower, its two UHF antennas, the fog below. "सिग्नल": a thread of light
// runs from the near train's red signal down its post and along the line into the Kavach room. "कांटे": the points'
// blades shift across and a second thread runs from them to the room. "पटरी": high and wide over the whole line: the
// stretch under the far train glows red, taken. "रेडियो": rings of radio leave the tower and pulses fly through the fog
// to the near engine's roof antenna, which lights. "यहाँ": a green band paints along the rails ahead of the near train
// and stops short of its red signal, the camera coming down to where it ends.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ANTENNA_TOP, CamNow, camPath, FOG, k01, KavachWorld, KS, KT, LightBead, motion, Pulses } from "./props";
import { K, Line, POINTS_X, rel, roofA, SIG_A, SIG_B, sigLamp, STOP_A, stPt } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const Radio: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const signal = m.at("सिग्नल", 2);
  const kaante = Math.max(m.at("कांटे", 22), signal + 10);
  const patri = Math.max(m.at("पटरी", 42), kaante + 10);
  const radio = Math.max(m.at("रेडियो", 62), patri + 12);
  const yahan = Math.max(m.at("यहाँ", 100), radio + 16);
  const a = -150 + 0.3 * f;
  const b = 150 - 0.3 * f;
  const ant = stPt(ANTENNA_TOP);
  const pose = camPath(f, [
    // "सिग्नल": by A's red signal in the fog: a thread of light leaves its lamp and runs down the post toward the room
    K(0, [SIG_A - 7, 4.2, 9.5], [SIG_A + 1.5, 2.6, 1.2], 44),
    // "कांटे": up and over the line: both threads run along it into the Kavach room, the points' blades shifting
    K(kaante - 4, [-150, 44, 22], [-20, 0, 0], 48, 30),
    K(patri, [-176, 52, 24], [-30, 0, 0], 50, 26),
    // beside the near engine: the green band runs ahead of it into the fog (Curve's first view, for the match)
    K(yahan - 6, rel(a, [14, 5, 7]), rel(a, [-4, 2.2, 0]), 48, 20),
  ], 22, 0, p.beat.frames);
  const room: V3 = stPt([KS.rx0 + 3, 0.9, KS.rz1 + 0.1]);
  const fromSig: V3[] = [sigLamp(SIG_A, 2.7, -1), [SIG_A, 0.35, 2.7], [SIG_A, 0.35, -3.0], [room[0] - 3, 0.9, -3.0], room];
  const fromPts: V3[] = [[POINTS_X + 1.2, 0.5, 1.3], [POINTS_X + 1.2, 0.5, -3.2], [room[0] + 2, 0.9, -3.2], [room[0] + 2, 0.9, room[2]]];
  const rf = roofA(a);
  return (
    <KavachWorld f={f} look={pose.look} fog={pose.pos[1] > 30 ? FOG.thin : FOG.high} shadowBox={pose.pos[1] > 40 ? 80 : 30}>
      <CamNow pose={pose} />
      <Line f={f} a={{ x: a, beam: 1, lamp: 1, lampS: 8, glowRoof: k01(f, radio + 14, 8) }} b={{ x: b, beam: 1, lamp: 1, lampS: 10 }}
        bandA={k01(f, yahan - 10, 22)} busy={k01(f, patri - 2, 14)} throwK={k01(f, kaante, 14)}
        station={{ roomOpen: 0.6, racks: 1, waves: k01(f, radio - 2, 8) }} sigHalo={0.7 + 0.3 * k01(f, signal, 6)}>
        <LightBead id="sig" pts={fromSig} k={k01(f, signal, 18)} r={0.2} color="#ff6a4a" fade={k01(f, yahan, 20)} f={f} hit={signal} xray />
        <LightBead id="pts" pts={fromPts} k={k01(f, kaante + 4, 16)} r={0.2} color="#ffc84a" fade={k01(f, yahan, 20)} f={f} hit={kaante} xray />
        {/* "पटरी": the stretch under the far train glows red: taken */}
        <LightBead id="busy" pts={[[SIG_B, KT.railTop + 0.05, 0], [b + 40, KT.railTop + 0.05, 0]]} k={k01(f, patri - 2, 16)} r={0.6} color="#ff3a22" fade={k01(f, yahan + 10, 20) * 0.5} f={f} hit={patri} />
        {/* "यहाँ": A's limit, a lit band from its nose to short of its red signal */}
        <LightBead id="bandA" pts={[[a, KT.railTop + 0.05, 0], [STOP_A, KT.railTop + 0.05, 0]]} k={k01(f, yahan - 8, 20)} r={0.5} color="#2ee07a" f={f} hit={yahan} />
        <Pulses id="uhf" a={ant} b={rf} t={f} k={k01(f, radio, 20) * (1 - k01(f, yahan + 20, 16))} n={6} speed={0.03} s={7} hit={radio} />
      </Line>
    </KavachWorld>
  );
};
export default Radio;
