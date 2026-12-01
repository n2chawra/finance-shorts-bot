// Hook: "अरुणाचल में सूरज गुजरात से पहले उगता है, पर घड़ी एक।" Frame 0: India at dawn, the sun half up over Arunachal on
// the eastern edge, night over the west. Arunachal traces gold on its name, the sun climbs on "सूरज", Gujarat traces
// pale blue under the stars on "गुजरात", the dawn line creeps west on "उगता", the two identical clocks pulse on "घड़ी".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { At, Clock, F, GOLD, MapWith, Night, Sun, lerpF } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ar = m.at("aru", 2), su = m.at("suraj", 12), gj = m.at("gujarat", 24), ug = m.at("ugta", 40), gh = m.at("ghadi", 56);
  const f = lerpF(F.wide, { center: [F.wide.center[0] + 0.4, F.wide.center[1] - 0.3], scale: F.wide.scale * 1.06 }, m.lerp([gh - 4, m.end], [0, 1]));
  const lon = 95 - 1.5 * m.lerp([ug, ug + 20], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012) + 0.03 * m.pulse(gh + 2, 6)}>
        <MapWith f={f} t={m.t} states={{
          "Arunachal Pradesh": { fill: GOLD, lift: 0.3 + 0.3 * m.pulse(ar + 4, 14), trace: m.lerp([ar, ar + 22], [0, 1]) },
          Gujarat: { fill: "#5a86b8", lift: 0.2, trace: m.lerp([gj, gj + 22], [0, 1]), traceColor: "#bfe6ff" },
        }}>
          <Night lon={lon} t={m.t} />
          <At ll={[96.2, 30.2]}>{(x, y) => <Sun x={Math.min(x, 860)} y={y - 40} r={70} k={0.55 + 0.45 * m.lerp([su, su + 16], [0, 1])} t={m.t} />}</At>
          <At ll={[93.5, 26.2]}>{(x, y) => <Clock x={Math.min(x, 820)} y={y + 70} r={78 * (1 + 0.18 * m.pulse(gh, 10))} k={1} h={6} mi={0} />}</At>
          <At ll={[71.2, 22.4]}>{(x, y) => <Clock x={Math.max(x, 140)} y={y + 70} r={78 * (1 + 0.18 * m.pulse(gh + 3, 10))} k={1} h={6} mi={0} bg="#dfe8ff" />}</At>
        </MapWith>
      </View>
    </Stage>
  );
};
export default Hook;
