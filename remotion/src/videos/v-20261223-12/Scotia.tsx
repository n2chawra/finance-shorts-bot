// Scotia: "Nova Scotia means New Scotland, so it sails across the Atlantic to Scotland." Nova Scotia traces on Canada's
// coast, a NEW SCOTLAND sign drops, the Saltire fills it, it pushes off with a wake and crosses the Atlantic (the camera
// pulling out to the ocean) and docks beside Scotland, whose flag pops up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Sign } from "../../flat/life";
import { SlideRing, ringAt } from "../../flat/slidering";
import { Arc, HOME, Hole, NOVA_SCOTIA, On, PinFlag, SEA, TO, World, mixF, type Frame } from "./props";

const Scotia: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const no = m.at("nova", 2), sc = m.at("scotia", 8), me = m.at("means", 16), sa = m.at("sails", 40), at = m.at("atlantic", 56), so = m.at("scotland", 72);
  const k = m.lerp([sa, so + 4], [0, 1]);
  // a follow shot: from the close-up the camera eases back a little and rides with the piece across the ocean (it stays
  // big in frame, the sea and the ATLANTIC label scroll under it), then settles on Scotland as it arrives
  const CLOSE: Frame = { center: [-63.5, 45], scale: 6000 };
  const ride: Frame = { center: ringAt(NOVA_SCOTIA, TO.novaScotia, Math.min(1, k + 0.03)), scale: 3200 };
  const f = mixF(CLOSE, ride, m.lerp([sa - 2, sa + 16], [0, 1]));
  const f2 = mixF(f, { center: [-7, 56.5], scale: 3000 }, m.lerp([so - 8, so + 14], [0, 1]));
  const here = ringAt(NOVA_SCOTIA, TO.novaScotia, k);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <World f={f2}>
          <Hole ring={NOVA_SCOTIA} k={m.lerp([sa, sa + 8], [0, 1])} />
          <Arc a={[-63.5, 45]} b={TO.novaScotia} k={m.lerp([sa, at], [0, 1])} bow={160} />
          <SlideRing ring={NOVA_SCOTIA} to={TO.novaScotia} k={k} lift={0.5 + 0.6 * m.pulse(no + 4, 8) + (k > 0 && k < 1 ? 1 : 0)}
            fill={m.t >= me ? "#005eb8" : "#e8c27a"} flag={m.t >= me ? "Scotland" : undefined} label="NOVA SCOTIA" labelSize={46} />
          <On at={[here[0] - 2.5, here[1] - 0.6]} draw={(x, y) => (k > 0.02 && k < 0.98 ? (
            <path d={`M${x},${y} q-60,10 -120,0 t-120,0`} fill="none" stroke="#ffffff" strokeWidth={8} opacity={0.7} strokeLinecap="round" />
          ) : null)} />
          {m.t >= at - 2 ? <MapLabel at={[-35, 47]} text="ATLANTIC" size={52} hit={at} enter={at - 2} out={so - 4} /> : null}
          {m.t >= so - 2 ? <MapLabel at={HOME.scotland} text="SCOTLAND" size={50} hit={so} enter={so - 2} /> : null}
          <PinFlag at={[-3.8, 57.4]} flag="Scotland" k={m.pop(so)} t={m.t} />
        </World>
      </View>
      <Sign x={540} y={420} text="NEW SCOTLAND" h={120} k={m.pop(sc)} hit={sc} out={sa} />
    </Stage>
  );
};
export default Scotia;
