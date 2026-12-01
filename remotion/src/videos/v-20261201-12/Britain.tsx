// "At that depth, the southern North Sea is dry ground, and Britain is joined to Europe." The gauge holds at the
// ice-age drop; the camera sweeps over the North Sea, NORTH SEA writes on, the southern half turns to land, Britain
// traces with its flag planted, and a walker crosses the new ground from England to the Netherlands.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, useAt } from "../../flat/map";
import { DOGGER, Gauge, Map, Planted, Shelf, Walker, Waves, frameOn, mix, mixLL, type LL } from "./props";

type Params = { fig?: { depth?: string } };
const UK: LL = [-1.5, 53.5], LON: LL = [-0.13, 51.5], PAR: LL = [2.35, 48.86];

const Crosser: React.FC<{ go: number; t: number }> = ({ go, t }) => {
  const at = useAt();
  const a = at(LON), b = at(PAR);
  if (!a || !b || go <= 0) return null;
  return <Walker x={mix(a[0], b[0], go)} y={mix(a[1], b[1], go)} s={140} t={t} walking={go < 1} />;
};

const Britain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const depth = (p.beat.params as Params).fig?.depth ?? "";
  const de = m.at("depth", 4), so = m.at("southern", 20), no = m.at("north", 32), dr = m.at("dry", 50), br = m.at("britain", 72), eu = m.at("europe", 96), lo = m.at("london", 120), pa = m.at("paris", 140);
  const sweep = m.lerp([so - 4, so + 24], [0, 1]);
  const push = m.lerp([br - 4, br + 20], [0, 1]);
  const s = mix(1900, 2600, push);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008)}>
        <Map center={frameOn(mixLL(mixLL([-6, 55], [0, 54.5], sweep), [-1.5, 52], push), s, 220)} scale={s}
          colors={{ "United Kingdom": { fill: "#c9d6e8", k: 0.9, trace: m.lerp([br, br + 26], [0, 1]) } }}>
          <Waves t={m.t} at={[[3, 56.8], [6, 57.6], [-3, 50], [0, 57.5]]} />
          <g opacity={1 - m.lerp([dr, dr + 20], [0, 0.6])}><MapLabel at={[3.2, 55.6]} text="NORTH SEA" size={56} type={m.lerp([no, no + 16], [0, 1])} /></g>
          <Shelf area={DOGGER} k={m.lerp([dr, dr + 30], [0, 1])} t={m.t} glow={m.pulse(eu + 6, 14)} from={[3, 52]} />
          <Planted at={UK} flag="United Kingdom" k={m.pop(br)} t={m.t} w={140} />
          <MapLabel at={[4.5, 50.3]} text="EUROPE" size={56} k={m.lerp([eu, eu + 10], [0, 1])} />
          <MapPin at={LON} k={m.pop(lo)} r={26} />
          <MapPin at={PAR} k={m.pop(pa)} r={26} />
          <MapLabel at={[-0.13, 52.1]} text="LONDON" size={46} k={m.lerp([lo, lo + 10], [0, 1])} />
          <MapLabel at={[2.35, 48.2]} text="PARIS" size={46} k={m.lerp([pa, pa + 10], [0, 1])} />
          <Crosser go={m.lerp([lo, pa + 6], [0, 1])} t={m.t} />
        </Map>
      </View>
      <Gauge drop={0.125} value={`${depth} M`} k={1} pulse={m.pulse(de + 4, 8)} t={m.t} />
    </Stage>
  );
};
export default Britain;
