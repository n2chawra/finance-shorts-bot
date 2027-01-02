// Payoff: "so the weakest steam on the ship turned its fastest propeller, at {fact4} turns a minute,"
// Medium on the turbine's output shaft: "weakest": the last pale steam leaves as the shaft glows gold; "ship" (flash,
// cut under the stern): the gold middle shaft runs out of the hull to its propeller; "fastest": the middle propeller
// spins fast, the wing ones slow beside it; "propeller" (close on it): blades blur, water churns; "minute": the figure
// counts up beside it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, TECH } from "../../three/index";
import { A, Flash, glideKeys, IllTag, k01, props, Room, Sea, splitCams, STERN_AT } from "./props";

type Params = { fig?: { rpm?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const weakest = m.at("weakest", 6);
  const steamW = m.at("steam", 14);
  const ship = m.at("hip", 30);
  const turned = m.at("turned", 38);
  const fastest = m.at("fastest", 44);
  const propeller = m.at("propeller", 64);
  const count = m.at("count", 80);
  const turns = m.at("turns", 92);
  const minute = m.at("minute", 100);
  if (f < ship) {
    return (
      <Freeze frame={f}>
        <Room f={f} hit={[weakest, steamW]} crank={f * 0.09} fire={0.3} bulkhead={1} exhaust={0.5 + 0.5 * k01(f, steamW, 8)}
          turbine={{ open: 1, spin: f * 0.16, rings: 1, blur: 0.8, shaftLit: k01(f, weakest, 8), hit: weakest }} overlay={<IllTag />}>
          <Camera3D keys={glideKeys(splitCams(p, "hip", false), m.at, { shaft: A.shaft }, ship, 24)} seed="v0221-pay-a" />
          <Focus at={A.shaft.look} range={12} />
        </Room>
      </Freeze>
    );
  }
  const pr = props(f, 0.5 + 0.4 * k01(f, turned, 10) + 0.4 * k01(f, fastest, 12));
  return (
    <Freeze frame={f}>
      <Sea f={f} hit={[ship, turned, fastest, propeller, count, turns]} stern={{ wing: pr.wing, mid: pr.mid, midShaft: 1, wingLit: 0.5 * k01(f, turns, 8), midLit: 0.6 + 0.4 * k01(f, fastest, 8), midBlur: 0.5 + 0.5 * k01(f, propeller, 10), hit: [fastest, propeller] }}
        overlay={<><IllTag /><Flash f={f} at={ship} /></>}>
        <Camera3D keys={glideKeys(splitCams(p, "hip", true), m.at, { stern: { ...A.stern3q, d: 16 }, mid: A.mid }, m.end, 40, 40, 30)} seed="v0221-pay-b" />
        <Focus at={f < propeller ? A.stern3q.look : A.mid.look} range={22} />
        {fig.rpm && <FigLabel3D fig={fig.rpm} caption="TURNS A MINUTE" at={[STERN_AT[0] - 1.2, 0.4, 4.2]} start={propeller} count={Math.max(12, count - propeller + 6)} px={104} color={TECH.amber} />}
      </Sea>
    </Freeze>
  );
};
export default Payoff;
