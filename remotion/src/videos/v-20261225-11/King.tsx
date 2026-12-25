// One crown drops onto the treaty line from above and lands with a squash and a ring on "king"; Spain's and Portugal's colours melt slowly into one gold and the line fades.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { Crown, LOOKS } from "./props";
import { ImpactRing } from "../../flat/life";

const King: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.at("one", 4), land = f + 14;
  const u = Math.max(0, Math.min(1, (m.t - f) / 14));
  const crown = (
    <On ll={[-46.6, -15]} draw={(x, y) => {
      if (m.t < f) return null;
      const dy = -650 * (1 - u * u);
      return <g>
        <ellipse cx={x} cy={y + 12} rx={150 * (0.3 + 0.7 * u)} ry={24} fill="#1e1a2e" opacity={0.25 * u} />
        <ImpactRing x={x} y={y} r={260} p={Math.max(0, Math.min(1, (m.t - land) / 20))} color="#ffd84a" width={12} />
        <Alive x={x} y={y} k={1} hit={m.at("king", land)} seed="crown" idle={0.8}>
          <Crown x={x} y={y + dy} s={2.4} t={m.t} />
        </Alive>
      </g>;
    }} />
  );
  return <EraScene p={p} look={LOOKS.union} extra={crown} />;
};
export default King;
