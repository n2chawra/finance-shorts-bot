// Saint Barthélemy goes back to Sweden: a whip west to the Leeward Islands. On "Sweden" a big Swedish flag flies in
// from the Atlantic edge and the counter calls SWEDEN; on "Saint" the camera drops toward the little island; on
// "Barthélemy" it lands close, the island traced white and named, a Swedish sailor waving from his boat; on "France"
// the French flag runs down its pole, the Swedish one runs up beside it and the island fills with Sweden's flag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, ImpactRing } from "../../flat/life";
import { Char } from "../../flat/cast";
import { FlagArt } from "../../flat/flags";
import { MapLabel, type Fill } from "../../flat/map";
import { MapStage, On, ease } from "./Atlas";
import { FLAGS, LOOKS, Pole } from "./props";

export const SB = "St-Barthélemy";

const Barts: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sw = m.at("sweden", 4), sa = m.at("saint", 18), ba = m.at("barthélemy", 30), fr = m.at("france", 56);
  const colors: Record<string, Fill> = {
    [SB]: m.t >= fr ? { ...FLAGS.sweden!, k: m.lerp([fr + 4, fr + 16], [0, 1]) } : { ...FLAGS.france!, k: 0.9, trace: m.lerp([ba, ba + 18], [0, 1]), traceColor: "#ffffff" },
  };
  // the Swedish flag's flight in from the east edge to above the island (screen space), shrinking as the camera dives
  const fly = ease((m.t - sw) / Math.max(12, ba - sw));
  const fx = 1150 - 560 * fly, fy = 520 + Math.sin(fly * Math.PI) * -160 + 120 * fly;
  const fs = 1 - 0.45 * fly;
  const gone = m.lerp([ba + 2, ba + 10], [0, 1]);
  return (
    <MapStage p={p} look={LOOKS.tropic} colors={colors} whip={{ at: 8, lon: -0.6 }}
      screen={m.t >= sw && gone < 1 ? (
        <g opacity={1 - gone} transform={`translate(${fx} ${fy}) rotate(${Math.sin(m.t / 4) * 8}) scale(${fs})`}>
          <FlagArt name={FLAGS.sweden!.flag!} x={-120} y={-80} w={240} h={160} wave />
        </g>
      ) : null}>
      {/* the handover lands on "France": a gold ring bursts off the island as Sweden's flag fills it */}
      <On ll={[-62.835, 17.9]} draw={(x, y) => <ImpactRing x={x} y={y} r={420} p={m.lerp([fr + 4, fr + 22], [0, 1])} color="#ffd84a" width={16} />} />
      <MapLabel at={[-62.84, 17.862]} text="SAINT BARTHÉLEMY" size={54} k={m.pop(ba + 2)} hit={fr} />
      <MapLabel at={[-62.5, 17.4]} text="CARIBBEAN" size={54} k={m.pop(2)} out={sa} />
      <On ll={[-62.868, 17.9]} draw={(x, y) => <Pole x={x} y={y} name="France" k={m.pop(ba - 4)} raise={1 - m.lerp([fr, fr + 14], [0, 1])} t={m.t} s={0.85} />} />
      <On ll={[-62.81, 17.906]} draw={(x, y) => <Pole x={x} y={y} name="Sweden" k={m.pop(ba + 6)} raise={m.lerp([fr + 2, fr + 18], [0, 1])} t={m.t} s={0.85} />} />
      <On ll={[-62.79, 17.955]} draw={(x, y) => (
        <Alive x={x} y={y} k={m.pop(ba + 4)} hit={fr} seed="sailor" shadow={0}>
          <g transform={`translate(0 ${m.wave(40, 5)})`}>
            <path d={`M${x - 110},${y} L${x + 110},${y} L${x + 80},${y + 46} L${x - 86},${y + 46} Z`} fill="#c9a46a" stroke="#1e1a2e" strokeWidth={6} strokeLinejoin="round" />
            <Char x={x} y={y + 4} s={110} outfit="tee" top="#1d5fa8" hat="#ffd23d" face={m.t >= fr ? "grin" : "happy"} look={[-1, 0]}
              armR={[150 + m.wave(20, 14), 120]} />
          </g>
        </Alive>
      )} />
    </MapStage>
  );
};
export default Barts;
