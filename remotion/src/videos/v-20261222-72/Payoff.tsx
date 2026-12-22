// Payoff: "विक्रांत पर {fact4} लैंडिंग, हर बार इंजन पूरे ज़ोर पर।"
// Over the stern: "विक्रांत": the camera rises over the carrier's stern; "लैंडिंग": the board on the island shows
// the count; "ज़ोर": another jet, its exhaust blazing at full power, snags a cable and still stops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ArrestWire } from "../../three/daylight/carrier";
import { Glow } from "../../three/daylight/ejection";
import { Cam, camAt, CV, flight, hookPoint, Jet, k01, ride, World } from "./props";
import type { V3 } from "../../three/daylight/stage";

type Params = { fig?: { count?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const count = (p.beat.params as Params).fig?.count ?? "";
  const vik = m.at("विक्रांत", 4);
  const land = m.at("लैंडिंग", 30);
  const zor = m.at("ज़ोर", 70);
  const touch = zor - (CV.wires[0]! + 7.95 + 116) / 1.3;
  const fl = flight(f, touch, 0);
  // rising over the stern; on "लैंडिंग" in to the island's board as the count rolls up; then, as the next jet comes
  // in, the camera hands over to beside its hook: it snags a cable with its exhaust blazing and still stops
  const over = camAt(f, [
    { at: 0, pos: [-200, 30, 60], look: [-80, CV.deck, 0], fov: 44 },
    { at: vik, pos: [-190, 52, 80], look: [-50, CV.deck, -5], fov: 44 },
    { at: land - 6, pos: [-4, CV.deck + 20, 42], look: [4, CV.deck + 9, CV.island.z], fov: 42 },
  ], 26);
  const beside = ride(f, [{ at: 0, pos: [-17, 3.4, 11], look: [-5, 0.6, 0], fov: 42 }], [fl.x, CV.deck, CV.laneZ], 16);
  const u = k01(f, zor - 18, 16);
  const mix = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const pose = { pos: mix(over.pos, beside.pos), look: mix(over.look, beside.look), fov: over.fov + (beside.fov - over.fov) * u };
  return (
    <World f={f + 1260} look={pose.look} eye={pose.pos} board={{ label: "LANDINGS CAUGHT", text: countText(count, k01(f, land, 26)), k: k01(f, land, 10) }}>
      <Cam pose={pose} />
      {CV.wires.map((x, i) => <ArrestWire key={i} x={x} caught={i === 0 && fl.caughtAt !== null ? hookPoint(fl) : null} />)}
      {f > touch - 70 && (
        <Punch f={f} hit={zor} at={[fl.x, CV.deck, CV.laneZ]} amt={0.025}>
          <Jet fl={fl} f={f} hook={1} burner={1} />
          {/* the exhaust blazing back across the deck */}
          {Array.from({ length: 6 }, (_, i) => (
            <Glow key={i} at={[fl.x - 8 - i * 2.4, fl.y + 1.4, CV.laneZ]} s={1.4 + i * 0.6} color={i < 2 ? "#ffb55a" : "#d9d2c4"} o={0.5 * (1 - i / 7)} />
          ))}
        </Punch>
      )}
    </World>
  );
};
export default Payoff;
