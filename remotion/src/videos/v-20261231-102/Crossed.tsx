// Crossed: "Through the skin, his hands turn the wheel left while his foot pushes the right pedal,"
// Close on the nose: on "skin" the nose skin clears like glass (the reveal), the two pilots at their controls inside; on
// "his hands" the camera eases in beside the captain, wheel and pedals both in frame; on "wheel" the wheel turns left,
// lit orange; on "left" the left aileron tips up, lit; then the camera rises behind the left wing, high, the glass jet
// whole below it: the raised orange aileron big in front, the tail behind; on "right" the rudder swings right, lit; on
// "pedal" the right pedal goes fully down, the rudder at its stop.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { B767 } from "../../three/daylight/b767";
import { Glow } from "../../three/daylight/ejection";
import { A, aim, camKeys, IllTag, Jet, jetPt, k01, PrairieStage } from "./props";

const mid = (a: readonly number[], b: readonly number[], k = 0.5): [number, number, number] => [a[0]! + (b[0]! - a[0]!) * k, a[1]! + (b[1]! - a[1]!) * k, a[2]! + (b[2]! - a[2]!) * k];

const Crossed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const skin = m.at("skin", 10);
  const wheel = m.at("wheel", 28);
  const left = m.at("left", 40);
  const pedal = m.at("pedal", 62);
  const right = m.at("right", 76);
  // the controls: from neutral, each on its word, eased with a little settle
  const turn = k01(f, wheel, 14), ail = k01(f, left, 16), foot = Math.max(0.6 * k01(f, right - 8, 12), k01(f, pedal, 8)), rud = k01(f, right, 18);
  const wide = k01(f, 78, 30);
  // the skin clears on "skin"; once the camera is out on the wing it comes back part way, so the jet reads as a jet
  const see = k01(f, skin, 15) * (1 - 0.85 * wide);
  const ailAt = jetPt(B767.aileronAt), rudAt = jetPt(B767.rudderAt);
  const C: Record<string, CamAnchor> = {
    ...A,
    nose: { look: jetPt([B767.cockpit[0] - 1.5, B767.cockpit[1] - 0.6, 0]), dir: jetPt([0.5, 0.28, -0.82]), d: 26 },
    // beside the captain, outside the glass: hands on the wheel and feet on the pedals in one frame
    wheel: { look: jetPt(mid(B767.wheelAt, B767.pedalAt, 0.45)), dir: jetPt([0.45, 0.3, -0.84]), d: 7 },
    // high behind the tail: the raised left aileron out on the left, the rudder swinging in the middle
    top: aim(jetPt([-92, 27, -6]), mid(ailAt, rudAt, 0.8), 2.1),
  };
  return (
    <PrairieStage f={f} alt={320 - f * 0.6} slide={900 + f * 2} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, C)} seed="v102-crossed" />
      <Focus at={f < 78 ? jetPt(B767.wheelAt) : mid(ailAt, rudAt)} range={f < 78 ? 4 : 40} />
      <Jet f={f + 300} slip={1} see={see} lit={k01(f, wheel, 10)} hit={[wheel, left, right]}
        wheel={turn} aileron={ail} pedal={foot} rudder={rud}>
        {/* the moving surfaces glow as they move, so the eye goes from the wheel out to the wing and back to the tail */}
        {f >= left && <Glow at={B767.aileronAt} s={9 * k01(f, left, 10)} color="#ff7a1a" o={0.75} />}
        {f >= right && <Glow at={B767.rudderAt} s={9 * k01(f, right, 10)} color="#ff7a1a" o={0.75} />}
        {f >= wheel && f < 90 && <Glow at={B767.wheelAt} s={0.6 * k01(f, wheel, 8)} color="#ff7a1a" o={0.6} />}
      </Jet>
    </PrairieStage>
  );
};
export default Crossed;
