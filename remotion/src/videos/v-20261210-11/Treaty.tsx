// Build: "In {fact2}, Britain and the US split the prairie west of Lake of the Woods along it." At Lake of the Woods two
// envoys of the time pop up either side of the line, each beside his flag; a giant quill inks the line west; grass
// tufts sprout on the prairie; a pin drops on the lake as the camera pushes in; the year sign swings in (params.fig).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { FlagArt } from "../../flat/flags";
import { MapLabel, MapPin } from "../../flat/map";
import { Quill } from "../../flat/mapmaker";
import { Tuft } from "../../flat/nature";
import { Sign } from "../../flat/life";
import { LAKE, LINE_1818, Line, Map, On, Planted, SEA, US_NAME, mix, pair, type Frame } from "./props";

const WIDE: Frame = { center: [-97.6, 49.3], scale: 2400 };
const LAKEF: Frame = { center: [-96.0, 49.3], scale: 3200 };
const WEST: Frame = { center: [-99.5, 49.3], scale: 2400 };

const Treaty: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { year?: string } }).fig ?? {};
  const br = m.at("britain", 14), us = m.at("us", 26), sp = m.at("split", 34), pr = m.at("prairie", 44), la = m.at("lake", 60), al = m.at("along", 84);
  const f1 = mix(WIDE, LAKEF, m.lerp([la - 2, la + 20], [0, 1]));
  const f = mix(f1, WEST, m.lerp([al - 2, al + 24], [0, 1]));
  const ink = m.lerp([sp, m.end - 6], [0, 1]);
  const head = LINE_1818[Math.min(LINE_1818.length - 1, Math.round(ink * (LINE_1818.length - 1)))]!;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={pair({ us: { k: 0.55 }, ca: { k: 0.55 } })}>
          {[[-97.2, 50.2], [-98.6, 50.6], [-99.8, 50.1], [-97.8, 47.9], [-99.2, 48.2], [-100.6, 47.7], [-96.2, 48.1], [-101.2, 50.4]].map(([lo, lt], i) => (
            <On key={i} at={[lo!, lt!]} draw={(x, y) => <Tuft x={x} y={y} w={70} h={56} k={m.pop(pr + i * 2)} t={m.t} seed={i + 3} />} />
          ))}
          <Line via={LINE_1818} k={ink} width={13} glow={0.5} />
          <On at={head} draw={(x, y) => ink > 0 && ink < 1 ? <Quill x={x} y={y} rot={35} size={3.2} flutter={m.wave(10, 1)} /> : null} />
          <MapPin at={[-94.9, 49.35]} k={1} hit={la} color="#ffd84a" r={30} />
          <MapLabel at={[-95.6, 51.3]} text="LAKE OF THE WOODS" size={46} k={1} hit={la} />
          <MapLabel at={[-99.5, 46.9]} text="USA" size={56} />
          <MapLabel at={[-102.5, 51.9]} text="CANADA" size={56} />
          <MapLabel at={[-99.8, 51.2]} text="PRAIRIE" size={56} k={m.pop(pr)} hit={pr + 8} />
          <On at={[-96.5, 49]} draw={(_, y) => (
            <g>
              <Planted x={150} y={y - 40} k={Math.max(m.pop(br), m.lerp([0, 6], [0, 0.6]))} size={1.1} t={m.t}>{(fx, fy, w, h) => <FlagArt name="United Kingdom" x={fx} y={fy} w={w} h={h} />}</Planted>
              {m.t >= 0 ? <g opacity={Math.max(0.6, Math.min(1, m.pop(br) * 2))}><Char x={300} y={y - 40} s={160} hair="side" outfit="suit" top="#7a1f2b" face="happy" look={[0.6, 0]} armR={[60 + 40 * m.pulse(sp, 12), 10]} /></g> : null}
              <Planted x={900} y={y + 330} k={m.pop(us)} size={1.1} t={m.t}>{(fx, fy, w, h) => <FlagArt name={US_NAME} x={fx} y={fy} w={w} h={h} />}</Planted>
              {m.pop(us) > 0 ? <g opacity={Math.min(1, m.pop(us) * 2)}><Char x={760} y={y + 330} s={150} hair="side" outfit="suit" top="#24345e" face="happy" look={[-0.6, 0]} armL={[60 + 40 * m.pulse(sp, 12), 10]} /></g> : null}
            </g>
          )} />
          <On at={LAKE} draw={(_, y) => <Sign x={560} y={Math.max(y - 380, 420)} text={fig.year ?? ""} size={70} h={130} pole={150} k={m.pop(al - 4)} hit={al + 12} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Treaty;
