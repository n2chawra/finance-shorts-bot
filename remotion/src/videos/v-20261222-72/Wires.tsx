// Wires: "डेक पर {fact2} स्टील तार तने हैं, काँटा एक में फँसता है।"
// Low on the landing lane looking aft: "डेक": the camera skims down to the deck; "स्टील": the cables lift on their
// springs one after another; "तने": a board at the deck edge shows the count; "फँसता": the jet thunders in, its
// hook hits the deck, skips the first cable and snags the second, which bows forward into a V.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ArrestWire } from "../../three/daylight/carrier";
import { SiteBoard } from "../../three/daylight/viaduct";
import { Cam, camAt, CV, flight, hookPoint, Jet, k01, ride, World } from "./props";
import type { V3 } from "../../three/daylight/stage";

type Params = { fig?: { n?: string } };

const Wires: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const n = (p.beat.params as Params).fig?.n ?? "";
  const deck = m.at("डेक", 2);
  const steel = m.at("स्टील", 30);
  const tane = m.at("तने", 48);
  const phas = m.at("फँसता", 85);
  // the jet catches wire 1 (the second) right on "फँसता"
  const touch = phas - (CV.wires[1]! + 7.95 - (-116)) / 1.3;
  const fl = flight(f, touch, 1);
  // from the bow side of the cables, looking aft across all three as they rise; then, as the jet thunders in, the
  // camera hands over to a view beside its hook, so the snag on the second cable and its bow into a V are close
  const across = camAt(f, [
    { at: 0, pos: [-72, CV.deck + 5, CV.laneZ + 16], look: [-97, CV.deck + 1.2, CV.laneZ - 12], fov: 42 },
    { at: steel - 4, pos: [-77, CV.deck + 2.6, CV.laneZ + 12], look: [-96, CV.deck + 1.0, CV.laneZ - 12], fov: 42 },
  ], 18);
  const beside = ride(f, [{ at: 0, pos: [-16, 2.6, 9], look: [-7.5, 0.2, 0], fov: 40 }], [fl.x, CV.deck, CV.laneZ], 16);
  const u = k01(f, phas - 22, 18);
  const mix = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const pose = { pos: mix(across.pos, beside.pos), look: mix(across.look, beside.look), fov: across.fov + (beside.fov - across.fov) * u };
  return (
    <World f={f + 540} look={pose.look} eye={pose.pos} overlay={<SourceLine p={p} />}>
      <Cam pose={pose} />
      {CV.wires.map((x, i) => (
        <ArrestWire key={i} x={x} lift={k01(f, steel + i * 5, 10)} caught={i === 1 && fl.caughtAt !== null ? hookPoint(fl) : null} hot={i === 1 ? k01(f, phas, 4) * (1 - k01(f, phas + 20, 14)) : 0} />
      ))}
      <SiteBoard at={[-94, CV.deck, CV.laneZ - CV.laneHalf - 4]} label="CABLES" text={n} k={k01(f, tane, 10)} yaw={0.5} w={7} />
      {f > touch - 140 && (
        <Punch f={f} hit={phas} at={[fl.x, CV.deck, CV.laneZ]} amt={0.025}>
          <Jet fl={fl} f={f} hook={1} burner={1} bounce={f > touch && f < touch + 8 ? 0.4 : 0} />
        </Punch>
      )}
    </World>
  );
};
export default Wires;
