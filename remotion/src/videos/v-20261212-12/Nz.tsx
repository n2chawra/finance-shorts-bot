// Payoff: "And New Zealand lands right on top of Spain, its two islands across Spain and Portugal." New Zealand traces in
// its flag, flips through the Earth with the camera riding along, lands on Spain (which flashes in its flag) as the
// camera pushes in close on Iberia, the two islands' outlines glow one after another, and Portugal flashes under the tip.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Antipode, antipodeAt } from "../../flat/antipode";
import { FILL, GeoMap, HOME, SEA, flagged, hopCam, inOut } from "./props";

const IBERIA = { center: [-5, 39] as [number, number], scale: 1250 };

const Nz: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ne = m.at("new", 2), ze = m.at("zealand", 10), sp = m.at("spain", 40), tw = m.at("two", 64), po = m.at("portugal", 84);
  // one flight from "New" to "Spain": the camera hops back and over with it and comes down close on Iberia as it
  // lands (out once, in once), so Spain fills the frame on its word
  const k = m.lerp([ne, sp], [0, 1], inOut);
  const ride = hopCam(HOME["New Zealand"]!, k, 330, 230, IBERIA.scale);
  const land = antipodeAt(HOME["New Zealand"]!, 1);
  const cam = { center: [ride.center[0] + (IBERIA.center[0] - land[0]) * k - 16 * (1 - k), ride.center[1] + (IBERIA.center[1] - land[1]) * k + 6 * (1 - k)] as [number, number], scale: ride.scale };
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <GeoMap w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale}
          colors={{
            "New Zealand": flagged("New Zealand", ne, m.t, { k: m.lerp([ze, ze + 10], [1, 0.3]) }),
            Spain: flagged("Spain", sp, m.t, { flag: "Spain", k: m.lerp([sp - 4, sp + 6], [0.4, 1]) }),
            Portugal: flagged("Portugal", po, m.t, { flag: "Portugal", k: m.lerp([po - 4, po + 6], [0.3, 1]) }),
          }}>
          <Antipode name="New Zealand" k={k} fill={FILL["New Zealand"]} flag="New Zealand" hit={tw} edge="#ffd84a" detail="50m" />
          <MapLabel at={[-3.5, 44.6]} text="SPAIN" size={60} k={m.pop(sp + 6)} />
          <MapLabel at={[-12.6, 40.2]} text="PORTUGAL" size={50} k={m.pop(po)} />
          <MapLabel at={[-2.5, 34.6]} text="NEW ZEALAND" size={52} k={m.pop(tw)} />
        </GeoMap>
      </View>
    </Stage>
  );
};
export default Nz;
