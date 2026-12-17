// Three: "कंबोडिया, लाओस और फ़िलीपींस, और भारत {four_pct} भर गया।" Each country flies in from the east on its own name and
// pours into the tank as its own band; the camera pushes in on the Philippines' pour, then the board shows the share on "भर".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Board, C, Ctry, F, LevelTag, MapView, OnMap, Pill, Rim, Tank, lerpFrame, share, surface, type Name } from "./props";

type Params = { fig?: { pct?: string; indo?: string } };

const Three: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pct = (p.beat.params as Params).fig?.pct ?? "";
  const ca = m.at("thr0", 0), la = m.at("thr1", 14), ph = m.at("thr2", 28), bh = m.at("thr3", 50), bt = m.at("thr4", 42);
  const four = share(pct);
  const indo = share((p.beat.params as Params).fig?.indo);
  const when: Record<string, number> = { Cambodia: ca, Laos: la, Philippines: ph };
  const fly = (n: Name) => m.lerp([when[n]! - 8, when[n]! + 10], [0, 1]);
  const pour = (n: Name) => (n === "Indonesia" ? 1 : when[n] !== undefined ? m.lerp([when[n]! + 8, when[n]! + 22], [0, 1]) : 0);
  const splash = (n: Name) => (when[n] !== undefined && m.t < when[n]! + 24 ? m.lerp([when[n]! + 6, when[n]! + 24], [0, 1]) : 0);
  const step = (four - indo) / 3;
  const land: Record<string, [number, number]> = { Cambodia: surface(indo), Laos: surface(indo + step), Philippines: surface(indo + 2 * step) };
  const bd = Math.min(bh - 2, bt + 12); // the board lands as the share is spoken, before "भर"
  const frame = lerpFrame(F.india, lerpFrame(F.india, F.wideIndia, 0.35), m.lerp([ph - 4, ph + 14], [0, 1]) * (1 - m.lerp([bh - 4, bh + 12], [0, 1])));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.12 + m.wave(66, 0.012) + 0.05 * m.lerp([ph, ph + 14], [0, 1]) * (1 - m.lerp([bh, bh + 12], [0, 1]))}>
        <MapView frame={frame}>
          <Tank indo={indo} four={four} five={four} k={pour} splash={splash} t={m.t} />
          <LevelTag frac={four} text={pct} k={m.lerp([bd - 4, bd + 8], [0, 1])} />
          <Rim k={m.lerp([bt, bt + 16], [0, 1])} o={1 - m.lerp([bh + 10, bh + 24], [0, 0.6])} />
          {(["Cambodia", "Laos", "Philippines"] as Name[]).map((n) => (
            <Ctry key={n} name={n} k={fly(n)} to={land[n]} melt={m.lerp([when[n]! + 8, when[n]! + 22], [0, 1])} o={1 - m.lerp([when[n]! + 20, when[n]! + 24], [0, 1])} lift={1 - fly(n)} />
          ))}
          {(["Cambodia", "Laos", "Philippines"] as Name[]).map((n, i) => (
            <OnMap key={n} at={[86 + i * 3, 30 - i * 4]}>{(x, y) => <Pill x={x} y={y} k={m.pop(when[n]!, 8) * (1 - m.lerp([when[n]! + 22, when[n]! + 30], [0, 1]))} text={C[n].hi} bg={C[n].fill} />}</OnMap>
          ))}
        </MapView>
        <Alive x={540} y={300} hit={bh + 2}><Board x={540} y={300} k={m.pop(bd, 12)} title="भारत भरा" value={pct} bg={C.Philippines.fill} hit={m.pulse(bh + 2, 10)} /></Alive>
      </View>
    </Stage>
  );
};
export default Three;
