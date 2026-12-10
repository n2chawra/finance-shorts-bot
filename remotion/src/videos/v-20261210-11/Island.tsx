// Turn: "Then it hit the sea and bent, so Vancouver Island stayed whole for Britain." Close on the Strait of Georgia: the
// line's head reaches the water and splashes, ripples ring out, the line swings south down the middle of the strait round
// the island's tip, Vancouver Island traces in gold, lifts with its name, and Britain's flag plants on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { MapLabel } from "../../flat/map";
import { Ring } from "../../flat/life";
import { TexturedTerritory } from "../../flat/texture";
import { Area, LL, Line, Map, On, Planted, SEA, STRAIT, along, mix, pair, usePath, type Frame } from "./props";

const VI: LL[] = [[-123.3, 48.3], [-123.75, 48.32], [-124.4, 48.55], [-125.2, 48.85], [-125.9, 49.15], [-126.7, 49.6], [-127.6, 50.1], [-128.4, 50.8],
  [-127.5, 50.85], [-126.0, 50.35], [-125.3, 50.0], [-124.8, 49.6], [-124.1, 49.3], [-123.6, 48.95], [-123.35, 48.6]];
const STRAITF: Frame = { center: [-123.4, 48.95], scale: 15000 };
const ISLF: Frame = { center: [-123.95, 48.95], scale: 11000 };

const Island_: React.FC<{ at: number; hit: number; lift: number }> = ({ at, hit, lift }) => {
  const d = usePath(VI);
  return (
    <g transform={`translate(0 ${-lift * 18})`}>
      {lift > 0 ? <Area ring={VI} fill="#d80621" o={0.35 * lift} /> : null}
      {d ? <TexturedTerritory d={d} at={at} dur={22} color="#ffd84a" pattern="dots" opacity={0.5} tint={0.25} hit={hit} /> : null}
    </g>
  );
};

const Island: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const hi = m.at("hit", 6), se = m.at("sea", 14), be = m.at("bent", 26), va = m.at("vancouver", 40), is = m.at("island", 50), br = m.at("britain", 72);
  const f = mix(STRAITF, ISLF, m.lerp([va - 2, va + 22], [0, 1]));
  const come = m.lerp([0, hi], [0.55, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={pair({ us: { k: 0.6 }, ca: { k: 0.6 } })}>
          <Island_ at={va} hit={br} lift={m.lerp([is, is + 12], [0, 1])} />
          <Line via={along(49, -121.0, -123.03)} k={come} width={14} glow={0.5} head />
          <On at={[-123.03, 49]} draw={(x, y) => (
            <g>
              <Ring x={x} y={y} r={60} k={m.lerp([hi, hi + 10], [0, 1])} hit={hi} color="#ffffff" width={8} />
              <Ring x={x} y={y} r={120} k={m.lerp([se, se + 12], [0, 1])} hit={se} color="#e8f4f2" width={6} />
            </g>
          )} />
          <Line via={STRAIT} k={m.lerp([be - 2, be + 22], [0, 1])} width={13} glow={0.6} head />
          <MapLabel at={[-124.45, 49.95]} text="VANCOUVER ISLAND" size={50} k={m.pop(is)} hit={br} />
          <On at={[-124.0, 48.62]} draw={(x, y) => <Planted x={Math.max(x, 200)} y={y} k={m.pop(br)} size={1.2} t={m.t}>{(fx, fy, w, h) => <FlagArt name="United Kingdom" x={fx} y={fy} w={w} h={h} />}</Planted>} />
        </Map>
      </View>
    </Stage>
  );
};
export default Island;
