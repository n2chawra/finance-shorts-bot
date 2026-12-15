// Straight: "So the new car goes further. On the long straights, every driver's front and rear flaps both lie flat, and
// the drag falls away." High over the long straight at dusk (wide on "above"): the new car alone. "new": it powers
// out onto the straight; "further": it swings into the middle of the track; "straights": a lit strip runs down the straight ahead; "driver's": the helmet turns in the
// cockpit; "front" (medium, from behind and above, the whole car with both wings in shot): the front flaps
// light and swing flat; "rear": the rear flap swings flat; "both" (the camera eases in, close on the rear wing and
// wheels): both lock flat; "drag": the red drag arrow behind
// the car shrinks; "away": it fades and the car pulls away faster.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, F1, Focus, ForceArrows, GlowLine, Stage3D, TECH } from "../../three/index";
import { camKeys, Car, DuskTrack, DUSK, k01, RecTag } from "./props";
import { Trackside } from "./props";

const Straight: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nw = m.at("new", 2);
  const further = m.at("further", 10);
  const straights = m.at("straights", 22);
  const driver = m.at("driver", 34);
  const front = m.at("front", 44);
  const rear = m.at("rear", 54);
  const both = m.at("both", 62);
  const drag = m.at("drag", 80);
  const away = m.at("away", 95);
  let shift = 0;
  for (let x = 0; x < f; x++) shift += 0.35 + 0.3 * k01(x, nw, 14) + 0.35 * k01(x, front, 12) + 0.25 * k01(x, rear, 12) + 0.4 * k01(x, away, 14);
  const fo = k01(f, front, 10);
  const ro = k01(f, rear, 10);
  const dragLen = 1.8 * (1 - 0.75 * k01(f, drag, 16));
  const lead = 0.6 * k01(f, away, 18);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} bloom={0.7} dof={0.35} blur={1} light={0.95} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1421-straight" />
        <Focus at={[0, 0.6, 0]} range={7} />
        <directionalLight position={[5, 7, 3]} intensity={1.6} color="#ffd9b0" castShadow />
        <Trackside shift={shift} lights={0.1} />
        <DuskTrack shift={shift} />
        <GlowLine points={[[3.2, 0.02, 0.9], [24, 0.02, 0.9]]} k={k01(f, straights, 16)} color={TECH.amber} width={6} dashed dash={0.6} gap={0.4} flow={shift} />
        <Car f={f} hit={[nw, front, rear, both]} pos={[lead, 0, 0.6 - 0.6 * k01(f, further, 12)]} front={fo} rear={ro} look={0.35 * k01(f, driver, 8) * (1 - k01(f, driver + 14, 10))} frontLit={k01(f, front, 4) * (1 - k01(f, drag, 10))} rearLit={k01(f, rear, 4) * (1 - k01(f, drag, 10))} spin={-shift / 0.36} />
        <ForceArrows f={f} at={nw} end={away} color="#ff4a3d" width={0.06} forces={[{ from: [lead + F1.rearWing[0] - 0.35, 0.8, 0], dir: [-1, 0, 0], len: dragLen }]} />
      </Stage3D>
    </Freeze>
  );
};
export default Straight;
