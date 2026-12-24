// Light: "But which way? Each wheel has two sensors, set a little out of step, so one always sees the flash first."
// Extreme close on one slotted wheel in its detector block, big in the dark studio: the light on one side, two sensors
// side by side on the other. "which": the wheel turns one way, then the other, a "?" over it. "way": two arrows, one
// each way. "Each": the beam through a slot. "two" (extreme on the sensors): the block turns see-through, both sensors
// ringed. "sensors": each window lights as a slot passes. "little": the second lights a moment after the first. "step":
// a bracket shows the second sitting a little further round. "always": the wheel turns steadily; two traces draw below.
// "sees": the first sensor's flash leads. "first" (close on the traces): the leading trace lights up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, MOUSE, TECH } from "../../three/index";
import { angleFrom, Arrow3, Ask, BigDetector, bigSensor, BY, camKeys, dpt, k01, q, RecTag, STUDIO, StudioStage, Traces } from "./props";

/** the wheel's speed (radians a frame) in this beat; the payoff goes on from its last frame */
export function lightSpeed(t: number, ev: { which: number; each: number; sensors: number; always: number }): number {
  if (t < ev.which) return 0.02;
  if (t < ev.each) return 0.06 * Math.cos((t - ev.which) * 0.2);
  if (t < ev.sensors) return 0;
  if (t < ev.always) return 0.012;
  return 0.03;
}

const Light: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const which = m.at("which", 12);
  const way = m.at("way", 20);
  const each = m.at("each", 28);
  const two = m.at("two", 53);
  const sensors = m.at("sensors", 61);
  const little = m.at("little", 75);
  const step = m.at("step", 110);
  const always = m.at("always", 134);
  const sees = m.at("sees", 142);
  const first = m.at("first", 167);
  const ev = { which, each, sensors, always };
  const angleAt = angleFrom((t) => lightSpeed(t, ev));
  const angle = angleAt(f);
  const a = bigSensor(0), b = bigSensor(1);
  const br = k01(f, step, 10);
  const top = dpt(0, BY + 4.4, 1.5);
  return (
    <StudioStage f={f} overlay={<><RecTag /><Traces f={f} angleAt={angleAt} from={always - 70} k={k01(f, always, 10)} y={1130} lead={0} leadK={k01(f, sees, 8)} /></>} motes={[0, 2.6, 0]} floor={false}>
      <Camera3D keys={camKeys(p, STUDIO)} seed="v2422-light" drift={0.003} />
      <Focus at={f < two ? dpt(0, BY, 0) : a} range={3} />
      <BigDetector f={f} hit={[two, step, first]} angle={angle} see={0.6 + 0.3 * k01(f, two, 10)} hiA={k01(f, two, 8) * (1 - k01(f, step + 20, 10)) + k01(f, first, 6)} hiB={k01(f, two + 4, 8) * (1 - k01(f, step + 20, 10))} />
      <Ask at={[top[0], top[1] + 0.3, top[2]]} start={which} end={two} px={120} />
      <Arrow3 at={[top[0] - 0.25, top[1], top[2]]} dir={[-1, 0, 0]} len={0.8} k={k01(f, way, 8) * (1 - k01(f, two, 8))} color={TECH.cyan} r={0.05} />
      <Arrow3 at={[top[0] + 0.25, top[1], top[2]]} dir={[1, 0, 0]} len={0.8} k={k01(f, way, 8) * (1 - k01(f, two, 8))} color={TECH.amber} r={0.05} />
      {/* the bracket between the two sensors: they sit a little further round from each other than one slot */}
      {br > 0.02 && (
        <group>
          {[a, b].map((s, i) => <mesh key={i} position={[s[0], s[1] + 0.32, s[2] + 0.1]} material={glow(TECH.white, q(0.9 * br))} userData={{ noClip: true }}><boxGeometry args={[0.02, 0.18, 0.02]} /></mesh>)}
          <mesh position={[(a[0] + b[0]) / 2, a[1] + 0.4, a[2] + 0.1]} material={glow(TECH.white, q(0.9 * br))} userData={{ noClip: true }}><boxGeometry args={[Math.abs(a[0] - b[0]) * br, 0.02, 0.02]} /></mesh>
        </group>
      )}
      <Label3D at={a} offset={[0.45, -0.35, 0.3]} text="A" start={two} px={70} color={MOUSE.colors.litA} />
      <Label3D at={b} offset={[-0.45, -0.35, 0.3]} text="B" start={two + 4} px={70} color={MOUSE.colors.litB} />
      <Label3D at={dpt(0, BY, -2.4)} offset={[-0.7, 0.55, 0]} text="LIGHT" start={each} end={two} px={58} color={MOUSE.colors.led} />
      <Label3D at={[(a[0] + b[0]) / 2, a[1] + 0.4, a[2]]} offset={[0, 0.35, 0.2]} text="OUT OF STEP" start={step} end={always + 10} px={52} color={TECH.white} align="center" />
    </StudioStage>
  );
};
export default Light;
