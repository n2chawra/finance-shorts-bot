// "Now pour in the USA, every state from Maine to Hawaii, and watch the meter fill." The USA lifts off the map in its
// flag and slides toward the meter; pins pop on Maine and Hawaii on their names; it tips and pours, a blue stream running
// into the meter on top of Canada's red; the level climbs past the RUSSIA line and fills.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Lift, MapPin } from "../../flat/map";
import { CA_FILL, Map, Meter, Sea, SEA, US, US_FILL, flags } from "./props";

type Params = { fig?: { ca?: string } };

const Pour: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const share = (parseFloat((p.beat.params as Params).fig?.ca ?? "") || 0) / 100;
  const po = m.at("pour", 2), us = m.at("usa", 12), st = m.at("state", 26), ma = m.at("maine", 40), ha = m.at("hawaii", 56), me = m.at("meter", 80), fi = m.at("fill", 96);
  const lift = m.lerp([po, st + 4], [0, 1]);
  const pour = m.lerp([st, fi + 6], [0, 1]);
  const c = flags();
  const f = { center: [-110 + m.lerp([po, m.end], [0, 6]), 44] as [number, number], scale: 820 };
  const usLevel = 0.56 * pour;
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.05 * m.lerp([me, me + 14], [0, 1])}>
        <Map f={f} colors={{ ...c, [US]: { ...c[US]!, k: 1 - 0.6 * lift } }}>
          <Sea />
          <MapPin at={[-69.0, 45.3]} k={m.pop(ma)} hit={ma} />
          <MapPin at={[-155.5, 19.6]} k={m.pop(ha)} hit={ha} />
          {lift > 0 ? (
            <g opacity={1 - 0.7 * m.lerp([fi, fi + 12], [0, 1])} transform={`rotate(${18 * pour} 640 900)`}>
              <Lift name={US} to={[-112 + 14 * lift, 40 + 5 * lift]} k={lift} fill={US_FILL} flag="United States of America" />
            </g>
          ) : null}
        </Map>
        {pour > 0 && pour < 1 ? <path d={`M700,${960} Q780,${900} 835,${880 - 416 * (share + usLevel)}`} fill="none" stroke={US_FILL} strokeWidth={28} strokeLinecap="round" opacity={0.9} /> : null}
        <Meter x={760} y={360} w={150} h={520} k={1} mark="RUSSIA" t={m.t}
          layers={[{ level: share, color: CA_FILL, label: "CANADA" }, { level: usLevel, color: US_FILL, label: m.t > fi ? "USA" : undefined }]} />
      </View>
    </Stage>
  );
};
export default Pour;
