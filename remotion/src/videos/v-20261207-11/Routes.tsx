// "No regular ship or plane route passes within {fact3} kilometres of it." The South Pacific round Point Nemo: on
// "regular" a ship route draws across the far north; on "ship" a cargo ship sails it; on "plane" a plane route arcs
// across; on "route" a plane flies it; on "passes" a dashed ring draws round Point Nemo, empty inside, as the camera
// closes; on "kilometres" a sign on the ring rolls up to its kilometres.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Ticker, View, motion } from "../../flat/kit";
import { GeoLine, Freighter, MID, NEMO, NIGHT, NMap, NemoPin, On, Plane, R, WIDE, between, camMix, circle, kmText, type LL } from "./props";

type Params = { fig?: { km?: string; far?: string } };
const num = (s?: string) => Number((s ?? "").replace(/[^0-9.]/g, "")) || 0;

const SHIP: LL[] = [[-165, -19], [-140, -17], [-115, -18], [-90, -16], [-75, -14]];
const AIR: LL[] = [[175, -37], [-160, -33], [-135, -31], [-105, -31], [-75, -34]];

const at = (path: LL[], k: number): LL => {
  const n = path.length - 1, u = Math.max(0, Math.min(0.999, k)) * n, i = Math.floor(u);
  return between(path[i]!, path[i + 1]!, u - i);
};

const Routes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const re = m.at("regular", 2), sh = m.at("ship", 14), pl = m.at("plane", 28), ro = m.at("route", 38), pa = m.at("passes", 50), ki = m.at("kilometres", 85);
  const ringR = num(fig.far) > 0 ? (R * num(fig.km)) / num(fig.far) : 0;
  const cam = camMix(WIDE, MID, m.lerp([pa, pa + 30], [0, 1]));
  const shipK = m.lerp([sh, m.end + 60], [0.15, 0.75]), planeK = m.lerp([ro, m.end + 30], [0.1, 0.8]);
  return (
    <Stage p={p} bg={NIGHT} vignette={0.45}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <NMap cam={cam}>
          <GeoLine pts={SHIP} k={m.lerp([re, re + 20], [0, 1])} color="#9fe3ff" width={9} dash="22 14" />
          <GeoLine pts={AIR} k={m.lerp([pl, pl + 20], [0, 1])} color="#ffffff" width={7} dash="10 14" />
          <GeoLine pts={circle(NEMO, ringR)} k={m.lerp([pa, pa + 24], [0, 1])} color="#ffd84a" width={10} dash="24 16" />
          <On at={NEMO} draw={(x, y) => <NemoPin x={x} y={y} k={1} t={m.t} glow={m.pulse(pa, 14)} />} />
          <On at={at(SHIP, shipK)} draw={(x, y) => <Freighter x={x} y={y} s={150} t={m.t} k={m.pop(sh)} />} />
          <On at={at(AIR, planeK)} draw={(x, y) => <Plane x={x} y={y} s={110} angle={-4} k={m.pop(ro)} />} />
        </NMap>
      </View>
      <Ticker x={190} y={430} w={520} h={190} label="NO ROUTES WITHIN" value={kmText(fig.km ?? "")} at={ki} k={m.pop(ki - 16)} hit={pa + 30} />
    </Stage>
  );
};
export default Routes;
