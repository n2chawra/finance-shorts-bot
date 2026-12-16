// "But a giant still has to get there. Between them lie Central America, the Darién jungle and the Amazon."
// The land bridge from Mexico to Brazil: Brazil, filled in its flag, lifts off the map and strains north ("giant"),
// the seven Central American countries light up one after another along the isthmus ("Central"), rainforest sprouts
// across the Darién as the camera pushes in ("Darién"), and the Amazon draws itself east across Brazil with dark forest
// rising round it as the camera pulls back ("Amazon").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Lift, MapRoute } from "../../flat/map";
import { Ring } from "../../flat/life";
import { Alive } from "../../flat/life";
import { DARIEN, Jungle, LatMap, LL, useXY } from "./props";

const BrazilTag: React.FC<{ k: number; hit: number }> = ({ k, hit }) => {
  const [x, y] = useXY([-58, -9]);
  return k > 0 ? (
    <Alive x={x} y={y} k={k} hit={hit} idle={0.4} seed="brtag">
      <rect x={x - 120} y={y - 40} width={240} height={80} rx={16} fill="#fff6e0" stroke="#1d2233" strokeWidth={6} />
      <text x={x} y={y + 2} fontFamily="Poppins" fontWeight={900} fontSize={50} textAnchor="middle" dominantBaseline="central" fill="#1d2233">BRAZIL</text>
    </Alive>
  ) : null;
};

const DarienRing: React.FC<{ k: number; hit: number; out: number }> = ({ k, hit, out }) => {
  const [x, y] = useXY(DARIEN);
  return <Ring x={x} y={y - 20} r={120} ry={90} k={k} hit={hit} out={out} color="#d9483b" seed="dar" />;
};

const CENTRAL = ["Guatemala", "Belize", "Honduras", "El Salvador", "Nicaragua", "Costa Rica", "Panama"];
const AMAZON: LL[] = [[-73.5, -4.5], [-70, -3.6], [-65, -3.2], [-60, -3.1], [-55, -2.3], [-51.5, -1.2], [-49.5, -0.3]];

const Between: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gi = m.at("giant", 6), th = m.at("there", 30), ce = m.at("central", 50), da = m.at("darin", 78), am = m.at("amazon", 100);
  const colors: Record<string, { fill: string; k?: number; trace?: number; lift?: number; flag?: string }> = {
    Brazil: { fill: "#2f9a48", flag: "Brazil" },
    Mexico: { fill: "#3f9a5a", flag: "Mexico" },
  };
  CENTRAL.forEach((n, i) => { colors[n] = { fill: "#f2b233", k: m.lerp([ce + i * 3, ce + i * 3 + 8], [0, 1]), trace: m.lerp([ce + i * 3, ce + i * 3 + 10], [0, 1]) }; });
  // "giant": a copy of Brazil heaves itself north toward Mexico, with anticipation, and stalls short of the isthmus;
  // "there": it slumps home with a thud and its tag hops on.
  const stride = m.lerp([gi - 2, gi + 4], [0, -0.04]) + m.lerp([gi + 4, gi + 30], [0, 0.5]) - m.lerp([th, th + 10], [0, 0.46]);
  const zoom = m.lerp([da - 4, da + 12], [1.0, 1.22]) - m.lerp([am - 2, am + 14], [0, 0.22]);
  const cx = m.lerp([da - 4, da + 12], [540, 560]) + m.lerp([am - 2, am + 14], [0, 60]);
  const cy = m.lerp([da - 4, da + 12], [960, 760]) + m.lerp([am - 2, am + 14], [0, 260]);
  return (
    <Stage p={p} bg="#7fc3df">
      <View zoom={(zoom) + m.wave(97, 0.025)} cx={(cx) + m.wave(64, 22)} cy={(cy) + m.wave(81, 18, 1)}>
        <LatMap center={[-78, 4]} scale={1000} colors={colors}>
          <Jungle at={DARIEN} n={16} spread={190} h={62} from={da} t={m.t} />
          <DarienRing k={m.pop(da)} hit={da} out={am} />
          <Jungle at={[-63, -4]} n={22} spread={460} h={56} from={am + 4} t={m.t} dark={1} />
          {stride > 0 ? <Lift name="Brazil" to={[-80, 10]} k={stride} fill="#2f9a48" label="BRAZIL" /> : null}
          <BrazilTag k={m.pop(th)} hit={th + 4} />
          <MapRoute via={AMAZON} k={m.lerp([am, am + 30], [0, 1])} width={14} color="#3a8fd0" dash={false} />
        </LatMap>
      </View>
    </Stage>
  );
};
export default Between;
