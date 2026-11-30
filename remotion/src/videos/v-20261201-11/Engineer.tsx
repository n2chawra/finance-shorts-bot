// "So why is it still dry? In the nineteen seventies, a German engineer, Friedrich Bassler, worked out how to dig
// that canal." The empty basin flashes dry, a calendar sign for the seventies drops on the coast, a small German flag
// pins beside it, an engineer in a hard hat walks onto the route, BASSLER writes on his plan board, he unrolls a plan
// along the canal line and the line glows.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, Stage, Txt, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { FlagArt } from "../../flat/flags";
import { MapRoute, useAt } from "../../flat/map";
import { Basin, COAST, MID, Map, RIM, SeaWaves, Sign, along, frameOn, mix, mixLL } from "./props";

const Board: React.FC<{ x: number; y: number; k: number; type: number }> = ({ x, y, k, type }) => {
  if (k <= 0) return null;
  const name = "BASSLER";
  const n = Math.round(name.length * Math.min(1, type));
  return (
    <g opacity={Math.min(1, k * 2)}>
      <Block x={x - 170} y={y - 70} w={340} h={140} fill="#ffffff" r={10} />
      <Txt x={x} y={y - 26} size={34} fill="#5a6b7c" deco>THE PLAN</Txt>
      <Txt x={x} y={y + 22} size={60} fill={INK}>{name.slice(0, n)}</Txt>
    </g>
  );
};

const PinnedFlag: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const xy = useAt()(COAST);
  if (!xy || k <= 0) return null;
  const x = xy[0] + 230, y = xy[1] - 120 + (1 - Math.min(1, k)) * -80;
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y + 150} stroke={INK} strokeWidth={8} />
      <g transform={`translate(${x} ${y}) skewY(${3 * Math.sin(t / 8)})`}><FlagArt name="Germany" x={0} y={0} w={120} h={72} /></g>
    </g>
  );
};

const Engineer: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const dr = m.at("dry", 14), sx = m.at("sea", 26), cl = m.at("close", 36), se = m.at("seventies", 36), ge = m.at("german", 56), en = m.at("engineer", 66), ba = m.at("bassler", 90), di = m.at("dig", 120), ca = m.at("canal", 132);
  const close = m.lerp([ba - 4, ba + 20], [0, 1]);
  const s = mix(16000, 24000, close);
  const walk = m.lerp([0, dr + 10], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008)}>
        <Map center={frameOn(mixLL(RIM, along(0.5), 0.5 + 0.5 * close), s, 160)} scale={s} colors={{ Egypt: { fill: "#e2bd7a", k: 1 } }}>
          <SeaWaves t={m.t} k={0.6 + 0.4 * m.pulse(sx + 6, 12)} />
          <MapRoute via={[COAST, RIM]} k={m.pulse(cl + 8, 14) > 0 && m.t < di ? 1 : 0} color="#fff3b0" width={10} />
          <Basin k={1} rings={1} glow={m.pulse(dr + 4, 12)} salt={1} />
          <MapRoute via={[COAST, RIM]} k={m.lerp([di, di + 24], [0, 1])} color={m.t > ca ? "#fff3b0" : "#ffffff"} width={m.t > ca ? 16 + 4 * m.pulse(ca + 6, 10) : 12} />
          <PinnedFlag k={m.pop(ge)} t={m.t} />
        </Map>
      </View>
      <Sign x={540} y={340} w={720} title="WHEN" value="THE SEVENTIES" k={m.lerp([se - 4, se + 10], [0, 1])} />
      <Char x={mix(980, 760, walk)} y={1330 + m.wave(50, 3)} s={200} hat="#f2c200" hair="cap" outfit="shirt" top="#e9edf2" pants="#3b4a5c" face={m.t > di ? "smirk" : "neutral"}
        armR={m.t > di ? [80, m.lerp([di, di + 14], [-20, 40])] : [10, 10]} armL={m.t > en && m.t < di ? [150, 160 + 10 * m.pulse(en + 8, 8)] : [-15, 0]} look={[-1, m.t < en ? 0.6 : 0]} tilt={m.t < en ? 6 : 0} />
      <Board x={330} y={1010} k={m.lerp([ba - 2, ba + 10], [0, 1])} type={m.lerp([ba, ba + 16], [0, 1])} />
    </Stage>
  );
};
export default Engineer;
