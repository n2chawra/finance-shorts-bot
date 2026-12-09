// "क्योंकि नॉर्थ-ईस्ट जाने वाली सड़कें और रेल लाइनें, सब इसी पट्टी से गुज़रती हैं।" An arrow runs east on "जाने", a road
// draws through the strip with a truck on "सड़कें", a railway with a train on "रेल", the camera pushes in on "सब", both
// come out into Assam on "गुज़रती".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { Neighbour } from "../../flat/india";
import { F, MapView, NE, Strip, Train, Truck, lerpFrame, mainland, northeast, type LL } from "./props";

const ROAD: LL[] = [[86.6, 25.6], [87.95, 26.02], [88.14, 26.4], [88.32, 26.69], [88.7, 26.66], [89.3, 26.52], [90.4, 26.35], [91.7, 26.15]];
const RAIL: LL[] = [[86.6, 25.4], [87.92, 25.9], [88.1, 26.32], [88.26, 26.62], [88.72, 26.56], [89.4, 26.42], [90.5, 26.22], [91.75, 26.05]];

const Raasta: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ja = m.at("jaane", 2), sd = m.at("sadak", 10), rl = m.at("rail", 20), sb = m.at("sab", 30), gz = m.at("guzarti", 40);
  const mid = { center: [88.4, 26.55] as [number, number], scale: F.corridor.scale * 0.95 };
  const a = lerpFrame(F.east, mid, m.lerp([ja, ja + 18], [0, 1]));
  const b = lerpFrame(a, F.narrow, m.lerp([sb - 2, sb + 14], [0, 1]));
  const frame = lerpFrame(b, F.neighbours, m.lerp([gz, gz + 18], [0, 1]));
  const states = { ...mainland(1), ...northeast(Object.fromEntries(NE.map((n) => [n, 1]))) };
  const road = m.lerp([sd, gz + 24], [0.05, 1]), rail = m.lerp([rl, gz + 26], [0.05, 1]);
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.55}>
          <Neighbour name="Nepal" fill="#cdbb9e" flag="Nepal" flagK={0.35} />
          <Neighbour name="Bangladesh" fill="#cdbb9e" flag="Bangladesh" flagK={0.35} />
          <Strip k={1} glow={0.2} t={m.t} />
          {ja <= m.t ? <MapRoute via={[[85.5, 25.2], [88.2, 26.5], [93.5, 26.3]]} k={m.lerp([ja, ja + 20], [0, 1])} color="#ffffff" width={8} /> : null}
          {sd <= m.t ? <MapRoute via={ROAD} k={road} color="#f4a261" width={14} dash={false} mover={(x, y, r) => <Truck x={x} y={y} rot={r} t={m.t} />} /> : null}
          {rl <= m.t ? <MapRoute via={RAIL} k={rail} color="#6d9dc5" width={12} mover={(x, y, r) => <Train x={x} y={y} rot={r} />} /> : null}
          <MapLabel at={[91.4, 26.55]} text="असम" size={56} k={m.pop(gz, 10)} hit={gz} />
        </MapView>
      </View>
    </Stage>
  );
};

export default Raasta;
