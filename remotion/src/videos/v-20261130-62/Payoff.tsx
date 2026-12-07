// "कुल {fact1} स्टेट, और बीच में एक पूरा देश।" The camera pulls back to all of India on "कुल" as the eight painted states lift
// one after another; the count board stamps on "स्टेट"; Bangladesh pulses on "बीच"; a ring circles it on "देश".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CountBoard, F, MapView, ON_LINE, OnMap, TropicLine, lerpFrame, paint } from "./props";

type Params = { fig?: { count?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const count = (p.beat.params as Params).fig?.count ?? "";
  const kl = m.at("kul", 2), st = m.at("state", 18), bc = m.at("beech", 30), ds = m.at("desh", 40);
  const frame = lerpFrame(F.ne, F.india, m.lerp([kl, kl + 22], [0, 1]));
  const s = paint(ON_LINE, Object.fromEntries(ON_LINE.map((n, i) => [n, { lift: 0.2 + 0.7 * m.pulse(kl + 4 + i * 3, 6) }])));
  const ring = m.lerp([ds, ds + 16], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(st + 2, 7)}>
        <MapView frame={frame} states={s} bd={1} bdLift={0.2 + 0.6 * m.pulse(bc + 6, 10)}>
          <TropicLine head={97} t={m.t} />
          <OnMap at={[90.2, 23.8]}>{(x, y) => ring > 0 ? (
            <circle cx={x} cy={y} r={150} fill="none" stroke="#ffd84a" strokeWidth={14} pathLength={1} strokeDasharray={`${ring} 1`} transform={`rotate(-90 ${x} ${y})`} />
          ) : null}</OnMap>
        </MapView>
      </View>
      <CountBoard x={640} y={330} k={m.pop(st, 10)} label="कुल स्टेट" value={count} color="#e8453c" pulse={m.pulse(st + 8, 10)} />
    </Stage>
  );
};

export default Payoff;
