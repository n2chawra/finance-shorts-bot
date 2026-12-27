// Why Napoleon sold: the middle of the US. On "Napoleon" Napoleon (his real head, from David's public-domain portrait)
// stands on the Gulf coast, unrolls the Louisiana receipt and slams his SOLD stamp on it; on "Louisiana" the purchase
// paints gold from New Orleans up to Canada and the Mississippi draws in; on "less" the camera pushes in as Denmark's
// longer receipt slides in beside Louisiana's, which sinks short of it; on "fever" the camera pulls out south-east to
// Haiti, where a yellow fever haze rolls over the French army's tents and they sag; on "Haiti" the French flag there
// topples and Haiti fills with its own flag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, motion } from "../../flat/kit";
import { Alive, Stamp } from "../../flat/life";
import { Char } from "../../flat/cast";
import { MapLabel, type Fill } from "../../flat/map";
import { Realm } from "../../flat/history";
import { MapStage, On, Track, ease, figOf, geoOf } from "./Atlas";
import { FLAGS, LOOKS, Pole, Receipt, Tent } from "./props";

const Louisiana: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p), geo = geoOf(p);
  const dk = m.at("denmark's", 90), ye = m.at("yellow", 140), fo = m.at("for", 34), ar = m.at("army", 128), na = m.at("napoleon", 2), lo = m.at("louisiana", 18), le = m.at("less", 66), fe = m.at("fever", 110), ha = m.at("haiti", 140);
  const colors: Record<string, Fill> = { Haiti: { ...FLAGS.haiti!, k: m.lerp([ha + 2, ha + 14], [0, 1]) } };
  const recK = m.lerp([na, na + 12], [0, 1]);
  const away = m.lerp([fe - 4, fe + 8], [0, 1]);
  const slideIn = ease((m.t - le) / Math.max(10, dk - le));
  const land = m.t >= dk ? Math.sin((m.t - dk) / 2) * Math.exp(-(m.t - dk) / 8) : 0;
  const sink = ease((m.t - le - 8) / 14);
  const haze = m.lerp([ye, fe + 24], [0, 1]);
  return (
    <MapStage p={p} look={LOOKS.gulf} colors={colors}
      screen={away < 1 ? (
        <g opacity={1 - away}>
          <Receipt x={330} y={380 + 70 * sink} to="TO: FRANCE" price={fig.price ?? ""} k={recK} printed={m.lerp([fo, fo + 16], [0, 1])} s={0.85} rot={-3} flag={FLAGS.france!.flag!} />
          {m.t >= na + 10 ? <Stamp x={330} y={585 + 70 * sink} text="SOLD" size={52} k={1} enter={na + 10} rot={-12} /> : null}
          {m.t >= le ? <Receipt x={740 + 500 * (1 - slideIn)} y={380 + land * 14} to="TO: DENMARK" price={fig.islands ?? ""} len={1.5} s={0.85} rot={3} flag={FLAGS.denmark!.flag!} /> : null}
        </g>
      ) : null}>
      {geo.louisiana ? <Realm names={["United States of America"]} within={geo.louisiana} fill="#ffd84a" k={m.lerp([lo, lo + 26], [0, 1])} from={[-90.1, 29.95]} opacity={0.7} hit={lo + 24} /> : null}
      {geo.river ? <Track line={geo.river} k={m.lerp([lo, lo + 30], [0, 1], (x) => x)} color="#2b7bd0" width={8} /> : null}
      <MapLabel at={[-90.07, 29.4]} text="NEW ORLEANS" size={50} k={m.pop(lo)} />
      <On ll={[-88.6, 30.4]} draw={(x, y) => (
        <Alive x={x} y={y} k={m.pop(0, 6)} hit={na} seed="napoleon" shadow={60}>
          <Char x={x} y={y + m.wave(64, 3)} s={150} photo="napoleon" outfit="suit" top="#2a3a6b" pants="#f1ece0" accent="#e8b62c"
            face={m.t >= fe ? "sad" : "smirk"} look={[-1, 0]}
            armR={m.t < na + 12 ? [90 + 40 * m.lerp([na, na + 10], [0, 1]), 100] : [60, 30]} armL={[20, 10]} />
        </Alive>
      )} />
      <On ll={[-72.4, 18.9]} draw={(x, y) => (
        <g>
          <Glow x={x} y={y - 30} r={260} color="#e8e04a" o={0.75 * haze * (0.8 + 0.2 * Math.sin(m.t / 6))} />
          {[[-90, 10], [0, -16], [90, 12]].map(([dx, dy], i) => <Tent key={i} x={x + dx!} y={y + dy!} s={0.8} sag={m.lerp([ar + i * 4, ar + 12 + i * 4], [0, 1])} />)}
          {/* French soldiers in front of the tents: they sway in the fever haze, then slump on "army" one after another */}
          {[-60, 40].map((dx, i) => {
            const fall = ease((m.t - ar - i * 5) / 12);
            return (
              <g key={i} opacity={m.pop(fe + i * 3)} transform={`rotate(${(i ? 1 : -1) * 70 * fall + m.wave(30, 4 * haze, i)} ${x + dx} ${y + 70})`}>
                <Char x={x + dx} y={y + 70} s={78} outfit="suit" top="#2a3a6b" pants="#f1ece0" hat="#1d1a2b" face={fall > 0.3 ? "sad" : "neutral"} look={[i ? -1 : 1, 0]} />
              </g>
            );
          })}
          <Pole x={x + 160} y={y - 10} name="France" k={m.pop(fe - 10)} tilt={78 * ease((m.t - ha) / 12)} t={m.t} s={0.8} />
        </g>
      )} />
      <MapLabel at={[-72.4, 20.6]} text="HAITI" size={56} k={m.pop(fe)} hit={ha} />
    </MapStage>
  );
};
export default Louisiana;
