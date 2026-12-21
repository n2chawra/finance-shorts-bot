// Shock: "At Mach {fact2}, it holds the shock wave right on the inlet's lip, so the air brakes and squeezes before the
// blades. But if that shock slips out, the whole jet lurches sideways."
// The pod upright in the dark studio, cut open, the cone parked back. The Mach figure on a plate by the inlet. "holds":
// the shock cone snaps on off the tip; "shock": its edge flares; "lip" (close): to where it meets the lip; "brakes": the
// dots bunch and slow; "squeezes": they pack amber; "blades" (medium on the face): the compressor spins up; "slips": a
// ghost shock flickers out ahead of the inlet in red; "lurches" (wide): the pod yaws hard and settles.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, POD, spikeTip, TECH, xray } from "../../three/index";
import { glideKeys, IllTag, k01, POD_R, PodStage, UP2, pulse, up, UP } from "./props";

type Params = { fig?: { mach?: string } };

const Shock: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const mach = m.at("mach", 2);
  const holds = m.at("holds", 20);
  const shock = m.at("shock", 30);
  const brakes = m.at("brakes", 60);
  const squeezes = m.at("squeezes", 70);
  const blades = m.at("blades", 85);
  const slips = m.at("slips", 110);
  const lurches = m.at("lurches", 125);
  const sh = k01(f, holds, 8);
  const ghost = f >= slips && f < lurches + 30 ? (0.5 + 0.5 * Math.sin(f * 1.3)) * (1 - k01(f, lurches + 10, 20)) : 0;
  const d = Math.max(0, f - lurches);
  const sway = f >= lurches ? 0.2 * Math.exp(-d / 14) * Math.sin(d * 0.35) : 0;
  const tip = spikeTip(1);
  return (
    <Freeze frame={f}>
      <PodStage f={f} sway={sway}
        pod={{ soft: true, spike: 1, shock: sh * (1 + 0.3 * pulse(f, shock + 4, 10)), spikeLit: 0.5, compLit: k01(f, blades, 10) * 0.8, burn: 0.5, spin: f * (0.3 + 0.5 * k01(f, blades, 12)) }} hit={[holds, lurches]}
        air={{ f, slow: k01(f, brakes, 12), hot: k01(f, squeezes, 10), bypass: 0, x0: -4.5, size: 0.15, n: 340 }}
        overlay={<><IllTag /><SourceLine p={p} /></>}>
        <Camera3D keys={glideKeys(p, (w: string, fb: number) => m.at(w === "lurches" ? "slips" : w, fb), { ...UP2, mouth: { ...UP2.mouth, d: 16 } } as never, m.end, 40)} seed="v2121-shock" />
        <Focus at={f < blades ? up(0) : f < lurches ? up(1.9) : up(3.6)} range={6} />
        {fig.mach && <FigLabel3D fig={fig.mach} caption="Mach" at={[-2.0, up(1.2)[1], 0.4]} start={mach} count={14} px={100} color={TECH.amber} />}
        {/* the shock slipping out ahead of the inlet */}
        {ghost > 0.05 && (
          <mesh position={[0, up(tip - 1.1)[1] + 0.8 * k01(f, slips, 12), 0]} material={xray("#ff5a5a", 0.4 + 0.5 * ghost)}>
            <coneGeometry args={[(POD.lipR + 0.4) * POD_R, 1.6, 40, 1, true]} />
          </mesh>
        )}
      </PodStage>
    </Freeze>
  );
};
export default Shock;
