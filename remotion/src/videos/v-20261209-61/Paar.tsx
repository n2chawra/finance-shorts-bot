// "और उस पार कौन? सिक्किम, असम, अरुणाचल, नागालैंड, मणिपुर, मिज़ोरम, त्रिपुरा और मेघालय।" The northeast beyond the strip,
// grey at first: each state paints in its own colour with its tag on its name, in a loop from Sikkim to Meghalaya.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag } from "../../flat/india";
import { MapPin } from "../../flat/map";
import { F, MapView, NE, NE_FILL, Strip, lerpFrame, mainland, northeast } from "./props";

const EV: Record<string, string> = { Sikkim: "sikkim", Assam: "assam", "Arunachal Pradesh": "arunachal", Nagaland: "nagaland", Manipur: "manipur", Mizoram: "mizoram", Tripura: "tripura", Meghalaya: "meghalaya" };

const PIN: Record<string, [number, number]> = { Sikkim: [88.45, 27.55], Assam: [92.6, 26.3], "Arunachal Pradesh": [94.3, 28.0], Nagaland: [94.4, 26.1], Manipur: [93.85, 24.7], Mizoram: [92.8, 23.3], Tripura: [91.7, 23.75], Meghalaya: [91.3, 25.5] };

const Paar: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = Object.fromEntries(NE.map((n, i) => [n, m.at(EV[n]!, 10 + i * 12)]));
  const ng = w["Nagaland"]!, mg = w["Meghalaya"]!;
  const close = { center: [93.6, 25.9] as [number, number], scale: F.ne.scale * 1.3 };
  const a = lerpFrame(F.ne, close, m.lerp([ng - 2, ng + 14], [0, 1]));
  const frame = lerpFrame(a, F.ne, m.lerp([mg - 4, mg + 12], [0, 1]));
  const ks = Object.fromEntries(NE.map((n) => [n, m.lerp([w[n]!, w[n]! + 10], [0, 1])]));
  const states = { ...mainland(1), ...northeast(ks) };
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <Strip k={1} glow={0.2} t={m.t} />
          {NE.map((n) => <MapPin key={`p${n}`} at={PIN[n]!} k={m.pop(w[n]!, 10)} hit={w[n]!} r={18} color="#ffffff" />)}
          {NE.map((n) => <StateTag key={n} state={n} k={m.pop(w[n]! - 4, 10)} size={48} bg={NE_FILL[n]} fg="#ffffff" dy={-50} />)}
        </MapView>
      </View>
    </Stage>
  );
};

export default Paar;
