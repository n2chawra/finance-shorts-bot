// Wait: "Why not just the coil? It must sleep through a vacuum's surge, so heat slips past it."
// Close on the coil in the cut breaker, glowing faintly. "coil": its windings glow, waiting. "sleep": it dims as if
// asleep, a SLEEPS tag on it. "vacuum's": the camera pulls out to the hallway: an upright vacuum on the rug, plugged
// into the socket low on the wall, switches on (its light, its brush roll), and the plaster over the socket's cable opens.
// "surge": a bright pulse runs up the cable in the wall to the panel and through the breaker's coil, which only
// twitches and lets it pass. "slips": back on the whole inside, a dull orange warmth creeps along the copper past the
// sleeping coil, and only the strip beside it starts to curl.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor, type WordCam } from "../../three/index";
import { CordTube, HouseCable, UprightVacuum } from "../../three/HomeWiring";
import { anchors, Breaker, camKeys, HallStage, IllTag, k01, mcbPoint, PathBead, SOCKET, SOCKET_PATH } from "./props";

const VAC: [number, number, number] = [10, -45, -14];

/** opens on the vacuum starting up in the hallway, the wall cable up to the panel in the same frame; a cut on "sleep" into
 * the breaker where the surge passes the sleeping coil; close on the strip as heat slips past */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "hallTall" }, { at: "sleep", size: "medium", on: "inside", move: "cut" }, { at: "slips", size: "close", on: "strip" }];

const Wait: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const coil = m.at("coil", 25);
  const sleep = m.at("sleep", 45);
  const vacuum = m.at("vacuum's", 70);
  const surge = m.at("surge", 90);
  const slips = m.at("slips", 120);
  const A: Record<string, CamAnchor> = {
    ...anchors(),
    /** the hallway wall from the floor to the panel: the vacuum big on the left, its socket, the opened wall, the panel */
    hallTall: { look: [4, -25, -10], dir: [1, 0.14, 0.32], d: 92 },
  };
  const on = k01(f, 3, 5);
  const wake = k01(f, coil - 2, 10) * (1 - k01(f, sleep, 14));
  const pulseU = k01(f, coil - 4, Math.max(8, sleep - coil + 2), (t) => t);
  const through = k01(f, vacuum, Math.max(8, surge - vacuum + 12), (t) => t);
  const warm = k01(f, slips - 2, 26);
  const bend = 0.5 * k01(f, slips + 4, 30);
  const twitch = 0.1 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - surge + 2) / 10)) * Math.PI));
  return (
    <HallStage f={f} dof={f < vacuum ? 0.3 : 0.15} hall={{ socketCut: k01(f, 10, 14), lights: 1, work: 1 }} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A, CAMS)} seed="v2821-wait" />
      <Focus at={f < sleep ? A.hallTall!.look : f < slips ? A.inside!.look : mcbPoint("strip")} range={f < sleep ? 40 : f < slips ? 2.4 : 1.0} />
      <Breaker f={f} open={1} lever={1} bend={bend} heat={0.2 + 0.6 * warm} coilLit={0.15 + 0.3 * wake + 0.6 * twitch * 10} coilDim={0.5 * k01(f, sleep, 12)}
        plunger={twitch} current={0.25 + 0.4 * warm} hotPath={warm > 0.1 ? 1 : 0} stripLit={0.6 * warm} hit={[coil, sleep, slips]} />
      <PathBead u={through} from={0} to={0.9} size={0.1} />
      {/* the vacuum on the rug, its cord to the socket */}
      <group position={VAC} rotation-y={1.1} scale={10}>
        <UprightVacuum on={on} spin={f * 0.8 * on} f={f} />
      </group>
      <CordTube pts={[[SOCKET[0] + 0.6, SOCKET[1] - 0.6, SOCKET[2]], [1, -43, -18.5], [5, -44.6, -18], [VAC[0] - 3.5, -40, VAC[2] - 2.5], [VAC[0] - 1.6, -24, VAC[2] - 1.2]]} r={0.35} lit={0.6 * on} />
      <HouseCable pts={SOCKET_PATH} r={0.45} surge={pulseU > 0 && pulseU < 1 ? pulseU : -1} trail={pulseU > 0 && pulseU < 1 ? 0.8 : 0} warm={warm} warmK={0.6} f={f} />
      <Label3D at={[VAC[0] - 1.5, -18, VAC[2]]} offset={[1.2, 5, 1]} text="VACUUM ON" sub="a big start-up surge" start={6} end={sleep} px={52} color={TECH.white} dot={0.05} />
      <Label3D at={mcbPoint("coilTop")} offset={[-0.45, 0.42, 0.1]} text="SLEEPS" sub="through short surges" start={sleep + 2} end={slips} px={52} color={TECH.cyan} dot={0.012} />
      <Label3D at={mcbPoint("stripTip", { bend })} offset={[0.5, 0.2, 0.1]} text="HEAT" sub="the strip's job" start={slips + 6} px={52} color={TECH.amber} dot={0.012} />
    </HallStage>
  );
};
export default Wait;
