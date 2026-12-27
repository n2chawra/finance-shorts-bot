// Gwadar goes back: a whip east to the Arabian Sea, Oman across the Gulf of Oman from Pakistan's coast. On "Oman" Oman
// lights red with a line running round it and the counter calls OMAN; on "Gwadar" the camera dives onto the hammerhead
// port, a pin drops and the old enclave glows gold; on "port" a cargo ship slides in to the quay and the crane swings
// out over it; on "Pakistan" Pakistan's flag runs down its pole, Oman's runs up the next one, the enclave fills Oman's
// red and the camera pulls out across both coasts.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { MapLabel, MapPin, type Fill } from "../../flat/map";
import { Realm } from "../../flat/history";
import { MapStage, On, ease, geoOf } from "./Atlas";
import { Crane, FLAGS, Freighter, LOOKS, Pole } from "./props";

const Gwadar: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ring = geoOf(p).gwadar ?? [];
  const om = m.at("oman", 4), gw = m.at("gwadar", 20), po = m.at("port", 46), pk = m.at("pakistan", 70);
  const colors: Record<string, Fill> = {
    Oman: { fill: "#c8463a", k: m.lerp([om, om + 12], [0, 1]), trace: m.lerp([om, om + 22], [0, 1]), traceColor: "#ffd84a" },
    Pakistan: { ...FLAGS.pakistan!, k: 0.9 },
  };
  const dock = ease((m.t - po + 6) / 24);
  return (
    <MapStage p={p} look={LOOKS.desert} colors={colors} whip={{ at: 8, lon: -1.4, dir: 1 }}>
      <MapLabel at={[57.6, 22.4]} text="OMAN" size={62} k={m.pop(om + 4)} hit={pk} />
      <MapLabel at={[64.6, 28.6]} text="PAKISTAN" size={62} k={m.pop(2)} hit={pk} />
      {ring.length ? <Realm names={["Pakistan"]} within={ring} fill="#ffd84a" k={m.lerp([gw, gw + 14], [0, 1])} opacity={0.75 * (1 - m.lerp([pk, pk + 12], [0, 1]))} hit={gw + 12} /> : null}
      {ring.length ? <Realm names={["Pakistan"]} within={ring} fill="#c8463a" k={m.lerp([pk + 4, pk + 18], [0, 1])} from={[62.33, 25.12]} opacity={0.95} label="GWADAR" labelAt={[61.95, 24.8]} labelSize={54} /> : null}
      <MapPin at={[62.33, 25.13]} k={m.pop(gw)} hit={po} />
      {m.t < pk + 4 ? <MapLabel at={[61.95, 24.8]} text="GWADAR" size={54} k={m.pop(gw + 4)} hit={po} /> : null}
      <On ll={[62.42, 25.07]} draw={(x, y) => <Crane x={x} y={y} s={0.95} t={m.t} swing={m.lerp([po, po + 18], [0, 1])} />} />
      <On ll={[62.52 + 0.5 * (1 - dock), 25.0]} draw={(x, y) => <Freighter x={x} y={y} s={1.05} t={m.t} />} />
      <On ll={[62.08, 25.24]} draw={(x, y) => <Pole x={x} y={y} name="Pakistan" k={m.pop(gw + 2)} raise={1 - m.lerp([pk, pk + 16], [0, 1])} t={m.t} s={0.9} />} />
      <On ll={[62.55, 25.3]} draw={(x, y) => <Pole x={x} y={y} name="Oman" k={m.pop(gw + 6)} raise={m.lerp([pk + 4, pk + 20], [0, 1])} t={m.t} s={0.9} />} />
    </MapStage>
  );
};
export default Gwadar;
