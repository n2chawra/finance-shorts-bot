// Loop: "अगला मुक़ाबला, यूरोप या अफ़्रीका? कमेंट कीजिए।" The eight lift out of India and fly home on "मुक़ाबला", a Europe
// pill slides in from the west on "यूरोप", an Africa pill under it on "अफ़्रीका", and India empties to paper on "कमेंट",
// the same frame the video opens on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Badge, Ctry, EIGHT, F, MapView, Pill, Rim, Tank, lerpFrame, share, type Name } from "./props";

type Params = { fig?: { indo?: string; four?: string; five?: string } };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const mu = m.at("loo0", 2), yu = m.at("loo1", 20), af = m.at("loo2", 34), ko = m.at("loo3", 48);
  const frame = lerpFrame(F.india, F.region, m.lerp([mu, Math.max(ko + 10, m.end)], [0, 1]));
  // the six poured in leave top band first (Vietnam … Indonesia): each lifts out of India and its band drains as it goes;
  // Thailand and Myanmar were never in, they only light up at home
  const OUT: Name[] = ["Vietnam", "Malaysia", "Philippines", "Laos", "Cambodia", "Indonesia"];
  const span = Math.max(5, (ko - mu) / OUT.length);
  const leave = (n: Name) => { const i = OUT.indexOf(n); return i < 0 ? 1 : m.lerp([mu + i * span, mu + 18 + i * span], [0, 1]); };
  const slide = (at: number) => { const q = m.lerp([at - 2, at + 12], [0, 1]); return -520 * (1 - q) + 30 * Math.sin(Math.PI * q); };
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.01)}>
        <MapView frame={frame}>
          <Tank indo={share(f.indo)} four={share(f.four)} five={share(f.five)} k={(n) => 1 - leave(n)} t={m.t} labels={false} />
          {EIGHT.map((n) => {
            const i = OUT.indexOf(n);
            if (i < 0) return <Ctry key={n} name={n} k={0} o={m.lerp([ko - 10, ko + 4], [0, 1])} flagK={0.6} />;
            const q = leave(n);
            return <Ctry key={n} name={n} k={1 - q} o={m.lerp([mu - 4 + i * span, mu + 2 + i * span], [0, 1])} lift={Math.sin(Math.PI * q)} flagK={0.6} />;
          })}
          <Rim k={1} o={1 - m.lerp([ko, ko + 14], [0, 1])} />
        </MapView>
        <Pill x={540} y={240} k={1} text="अगला मुक़ाबला" bg="#1f3b57" size={60} />
        <g transform={`translate(${slide(yu)} 0)`}><Alive x={300} y={420} hit={ko + 2}><Pill x={300} y={420} k={m.t < yu - 2 ? 0 : 1} text="यूरोप?" bg="#2f5fb3" size={64} /></Alive></g>
        <g transform={`translate(${slide(af)} 0)`}><Alive x={320} y={600} hit={ko + 6}><Pill x={320} y={600} k={m.t < af - 2 ? 0 : 1} text="अफ़्रीका?" bg="#c46a1f" size={64} /></Alive></g>
        <Alive x={760} y={520} hit={ko + 4}><Badge x={760} y={520} k={m.pop(ko, 10)} text="?" r={76} /></Alive>
      </View>
    </Stage>
  );
};
export default Loop;
