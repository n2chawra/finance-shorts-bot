// Shaft: "No. That spinning part is a heavy shaft through the wing, so either engine, all {fact4} horsepower, turns both rotors."
// From above the Osprey in plane flight (the right tip at the top of the frame), the left engine dead. "no": the
// slowing left rotor holds on and spins back up; "spinning": the "?" over the hidden bar lifts off; "heavy": the wing
// skin starts to slide away from the right tip; "shaft": the skin is gone tip to tip, one long shaft inside with the
// mid-wing gearbox, picked out in red while the rest goes grey, then back to metal; "wing": the shaft lights and a glow
// runs from the right gearbox; "either": both nacelles go see-through, the right engine glowing, the left one dark;
// "all": the right nacelle's plate counts up its horsepower; "horsepower": the gearboxes light amber; "turns": the glow
// reaches the left gearbox; "both": the camera eases out over the wing as the left rotor turns at full speed beside the
// right, driven through the shaft, and the Osprey flies level.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { AccentAdd, Camera3D, FigLabel3D, Focus, OSP, steel, TECH } from "../../three/index";
import { anchors, Ask, BAR_Q, c01, Dusk3D, IllTag, k01, PATCH, PLATE, rotorAngle, shot, travelled } from "./props";
import { slowL } from "./Quit";

type Params = { fig?: { hp?: string } };

/** The added part for the red accent: the shaft's two runs (just over the real one), drawn until the accent ends. */
const ShaftAccent: React.FC = () => (
  <group>
    {([1, -1] as const).map((sd) => {
      const a = [OSP.shaftX(0.35), OSP.shaftY, sd * 0.35], b = [OSP.shaftX(6.7), OSP.shaftY, sd * 6.7];
      const len = Math.hypot(b[0]! - a[0]!, b[2]! - a[2]!);
      return (
        <group key={sd} position={[(a[0]! + b[0]!) / 2, OSP.shaftY, (a[2]! + b[2]!) / 2]} rotation-y={Math.atan2(b[0]! - a[0]!, b[2]! - a[2]!)}>
          <mesh rotation-x={Math.PI / 2} material={steel("#9aa1a9")}><cylinderGeometry args={[0.1, 0.1, len, 16]} /></mesh>
        </group>
      );
    })}
  </group>
);

const Shaft: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hp = (p.beat.params as Params).fig?.hp ?? "";
  const no = m.at("no", 2);
  const spinning = m.at("spinning", 16);
  const heavy = m.at("heavy", 30);
  const shaft = m.at("shaft", 36);
  const wing = m.at("wing", 50);
  const either = m.at("either", 62);
  const all = m.at("all", 80);
  const horse = m.at("horsepower", 104);
  const turns = m.at("turns", 116);
  const both = m.at("both", 124);
  const travel = travelled(f, () => 2.2);
  // the left rotor comes back up from the Quit beat's slowed state (its "rotor" word was the beat's end)
  const left = (g: number) => Math.min(1, slowL(1e6, 0) + (1 - slowL(1e6, 0)) * k01(g, no, 18));
  const psiL = -rotorAngle(f, left);
  const wipe = k01(f, heavy - 2, Math.max(8, shaft + 6 - heavy));
  const zEdge = 6.6 - 13.2 * wipe;
  const see = (z: number) => Math.max(z > PATCH[0] && z < PATCH[1] ? 0.55 : 0, z > zEdge ? 1 : 0);
  const run = 0.5 * k01(f, wing - 2, Math.max(8, either - wing)) + 0.5 * k01(f, either, Math.max(8, turns - either));
  const A = anchors(0);
  const hold = 30, blend = 18;
  return (
    <Dusk3D f={f} ground={{ kind: "run", y: -40, travel }} bob={0.02}
      overlay={<><IllTag top={250} /><SourceLine p={p} /></>}
      wrapJet={(el) => (
        <AccentAdd f={f} at={shaft} hold={hold} blend={blend} existing={el} added={f < shaft + hold + blend ? <ShaftAccent /> : null} />
      )}
      jet={{ tilt: 0, gear: 0, engL: 0, psiL, blurL: 0.4 + 0.45 * k01(f, no, 18), wingSee: see, shaft: true, shaftSpin: f * 0.5,
        shaftLit: k01(f, wing - 2, 8), shaftRun: c01(run), podSee: 0.7 * k01(f, either - 2, 8), boxLit: k01(f, horse - 2, 8),
        ringL: 0.8 * k01(f, both - 2, 8), ringR: 0.8 * k01(f, both - 2, 8) }} hit={[shaft, both]}>
      {/* the whole wing from above and to the right from the first frame (no crop on the plate), held while the skin wipes
          and the drive runs; one slow ease out on "both" as both rotors' rings light */}
      <Camera3D keys={[shot(A.shaft!, 0, 0.95), shot(A.shaft!, both - 2, 0.95), shot(A.shaft!, both + 30, 1.12)]} seed="v2822-shaft" />
      <Focus at={A.shaft!.look} range={16} />
      <Ask at={BAR_Q} start={-30} end={spinning} px={120} />
      <FigLabel3D fig={hp} caption="HORSEPOWER" at={[PLATE[0], PLATE[1] + 0.9, PLATE[2] + 0.4]} start={all} count={20} face="camera" px={96} color={TECH.amber} />
    </Dusk3D>
  );
};
export default Shaft;
