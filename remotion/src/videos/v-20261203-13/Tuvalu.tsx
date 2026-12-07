// "Tuvalu: nine tiny islands in the middle of the Pacific, home to just {tuvalu} people." Close on Tuvalu: TUVALU writes
// on with its flag; its nine atolls pop up one by one and pulse; palms sway; open sea all round; waves roll round the
// atolls; a handful of people appear on Funafuti; the sign drops in with the figure; the little crowd waves.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Atoll, AtollCrowd, FUNAFUTI, Map, On, Pole, Sign, Surf, TUVALU, TUV_F, mix } from "./props";

type Params = { fig?: { tuvalu?: string } };

const Tuvalu: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const tuvalu = (p.beat.params as Params).fig?.tuvalu ?? "";
  const tu = m.at("tuvalu", 2), ni = m.at("nine", 14), ti = m.at("tiny", 22), is = m.at("islands", 28), mi = m.at("middle", 40), pa = m.at("pacific", 52), ho = m.at("home", 62), ju = m.at("just", 70), pe = m.at("people", 110);
  const f = mix(mix({ center: [178.1, -8.2], scale: 9500 }, TUV_F, m.lerp([0, is], [0, 1])), { center: [178.1, -8.0], scale: 6200 }, m.lerp([mi, pa + 10], [0, 1]));
  return (
    <>
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f} india="#f6a04d">
          {TUVALU.map((pt, i) => <On key={i} at={pt} draw={(x, y) => <g>
            <Surf x={x} y={y} r={130} k={m.lerp([pa, pa + 10], [0, 1])} t={m.t + i * 7} />
            <Atoll x={x} y={y} s={80 * (1 + 0.12 * m.pulse(ti + i, 10))} k={m.pop(ni + i * 2.5, 12)} t={m.t} glow={m.pulse(is + i, 12)} />
          </g>} />)}
          <On at={FUNAFUTI} draw={(x, y) => <g>
            <AtollCrowd x={x} y={y} s={80} n={6} k={m.lerp([ho, ho + 10], [0, 1])} t={m.t + 3 * m.pulse(pe, 10) * Math.sin(m.t)} seed="funafuti" />
            <Pole x={x + 80} y={y - 30} flag="Tuvalu" k={m.pop(tu, 12)} t={m.t} s={1.3} />
          </g>} />
          <MapLabel at={[177.0, -9.4]} text="TUVALU" size={66 + 8 * m.pulse(tu + 4, 12)} k={m.pop(tu + 2, 12)} type={m.lerp([tu + 2, tu + 14], [0, 1])} />
          <MapLabel at={[177.4, -10.6]} text="PACIFIC OCEAN" size={44} k={m.pop(pa, 12)} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={540} y={400} label="PEOPLE IN TUVALU" value={countText(tuvalu, m.lerp([ju, ju + 24], [0, 1]))} k={m.pop(ju - 4, 12)} pulse={m.pulse(pe, 10)} w={560} />
      </svg>
    </Stage>
    <SourceLine p={p} y={485} />
    </>
  );
};
export default Tuvalu;
