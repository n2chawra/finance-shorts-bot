// "चाँद पर पहले कौन सा स्टेट भेजेंगे, केरल या पंजाब? कमेंट कीजिए। फिर सोचिए," The Moon lifts off India and glides east on
// "चाँद", every border flashes on "स्टेट", Kerala paints green with its tag on "केरल", Punjab paints blue with its tag on "पंजाब",
// a rocket launches from Kerala on an arc and lands on the gliding Moon by "कमेंट", a comment bubble pops on "कमेंट", and the tags leave as the Moon settles half in from the right on "सोचिए": the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { Starfield } from "../../flat/space";
import { useAt } from "../../flat/map";
import { Bubble, F, HALF, IndiaView, KANYA, KASHMIR, MoonAt, OnMap, Rocket, SAFFRON, SKY, STATES, Tag, figOf, lerpFrame, lerpLL, type LL } from "./props";

/** A rocket launched from `a` that flies on an arc to `b` as `k` goes 0 -> 1, nose along its path, and lands. */
const RocketArc: React.FC<{ a: LL; b: LL; k: number; t: number; o: number }> = ({ a, b, k, t, o }) => {
  const proj = useAt();
  const pa = proj(a), pb = proj(b);
  if (!pa || !pb || k <= 0 || o <= 0) return null;
  const pt = (u: number): [number, number] => [pa[0] + (pb[0] - pa[0]) * u, pa[1] + (pb[1] - pa[1]) * u - 380 * Math.sin(Math.PI * u)];
  const u = Math.min(1, k), [x, y] = pt(u), [x2, y2] = pt(Math.min(1, u + 0.02));
  const ang = u >= 1 ? -60 : (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
  const trail = Array.from({ length: 8 }, (_, i) => pt(Math.max(0, u - 0.03 * (i + 1))));
  return (
    <g opacity={o}>
      {u < 1 ? trail.map(([tx, ty], i) => <circle key={i} data-probe="skip" cx={tx} cy={ty} r={14 - i * 1.4} fill="#fff1c9" opacity={0.6 - i * 0.07} />) : null}
      <Rocket x={x} y={y} angle={ang} t={t} k={1} s={1.3} />
    </g>
  );
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pct = figOf(p.beat.params).pct ?? 0;
  const ch = m.at("chaand", 2), st = m.at("state", 12), ke = m.at("kerala", 24), pu = m.at("punjab", 34), co = m.at("comment", 48), so = m.at("soch", 64);
  const back = m.lerp([ch, so + 8], [0, 1]);
  const gone = m.lerp([so, so + 10], [0, 1]);
  const frame = lerpFrame(F.wide, F.hook, m.lerp([co, so + 10], [0, 1]));
  const moonC = lerpLL(lerpLL(KASHMIR, KANYA, pct / 100), HALF, back);
  return (
    <Stage p={p} bg={SKY} vignette={0.35}>
      <Starfield w={1080} h={1920} t={m.t} n={110} k={0.8} />
      <View zoom={1.02 + m.wave(70, 0.012) + 0.03 * m.lerp([co, so + 10], [0, 1])}>
        <IndiaView frame={frame} t={m.t}>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.3} trace={m.lerp([st, st + 18], [0, 1]) * (1 - gone)} />
          <g opacity={1 - gone}>
            <StateUnion names={["Kerala"]} fill="#3aa65a" k={m.lerp([ke, ke + 10], [0, 1])} lift={0.5 * m.lerp([ke, ke + 10], [0, 1])} />
            <StateUnion names={["Punjab"]} fill="#3d7bd9" k={m.lerp([pu, pu + 10], [0, 1])} lift={0.5 * m.lerp([pu, pu + 10], [0, 1])} />
          </g>
          <MoonAt ll={moonC} pct={pct} t={m.t} k={0.55 + 0.45 * back} hit={ch} />
          <OnMap at={[76.4, 10.2]}>{(x, y) => <Tag x={x - 150} y={y + 30} k={m.pop(ke, 10) * (1 - gone)} text="केरल" bg="#3aa65a" fg="#ffffff" />}</OnMap>
          <OnMap at={[75.4, 31.0]}>{(x, y) => <Tag x={x - 120} y={y - 60} k={m.pop(pu, 10) * (1 - gone)} text="पंजाब" bg="#3d7bd9" fg="#ffffff" />}</OnMap>
          <RocketArc a={[76.4, 10.2]} b={[moonC[0] - 3, moonC[1] + 3]} k={m.lerp([ke + 4, co + 4], [0, 1], (x) => x)} t={m.t} o={1 - gone} />
        </IndiaView>
      </View>
      <Bubble x={520} y={300} w={520} h={140} k={m.pop(co, 10)} o={1 - gone} text="कमेंट कीजिए" />
    </Stage>
  );
};

export default Loop;
