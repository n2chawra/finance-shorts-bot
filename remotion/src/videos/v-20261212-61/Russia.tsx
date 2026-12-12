// "रूस दुनिया का सबसे बड़ा देश है। तो कितने केरलम लगेंगे?" Russia traces bright on "रूस", the camera pulls back to the
// whole top of the world on "दुनिया", Russia lifts on "बड़ा", its flag brightens on "देश", a question badge pops over
// Siberia on "कितने", the Keralam rows in the west flash on "लगेंगे".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateTiles } from "../../flat/india";
import { Arctic, Badge, F, GOLD, GREEN, GREEN2, OnMap, RUS, TILES, lerpFrame, KTILT } from "./props";

const Russia: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ro = m.at("roos", 0), du = m.at("duniya", 10), ba = m.at("bada", 24), de = m.at("desh", 32), ki = m.at("kitne", 50), la = m.at("lagenge", 62);
  const frame = lerpFrame(lerpFrame(F.top, F.wide, m.lerp([du - 4, du + 26], [0, 1])), { center: [108, 63] as [number, number], scale: 2200 }, m.lerp([ki - 8, ki + 22], [0, 1]));
  const pts = TILES().filter((ll) => ll[0] < 92);
  const flash = m.pulse(la + 4, 14);
  return (
    <Stage p={p} bg="#2d5b80" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(ba + 4, 10)}>
        <Arctic frame={frame} russia={{ fill: RUS, flag: "Russia", k: 1, trace: m.lerp([ro, ro + 30], [0, 1]), lift: m.lerp([ba, ba + 12], [0, 1]) }}>
          <StateTiles state="Kerala" tilt={KTILT} clip="Russia" at={pts} north fill={(i) => (flash > 0.3 ? GOLD : i % 2 ? GREEN : GREEN2)} />
          <OnMap at={[112, 64]}>{(x, y) => <Alive x={x} y={y} hit={ki + 6}><Badge x={x} y={y} k={m.pop(ki, 9)} t={m.t} mark="?" /></Alive>}</OnMap>
        </Arctic>
      </View>
    </Stage>
  );
};

export default Russia;
