// Steps: "So why build a robot that way? On a warehouse floor, a person carrying a box turns round in steps, and every
// step is a chance to slip or drop it."
// The aisle seen from high up, racks down both sides; a person carrying a box walks down the middle away from us, the
// whole person always in frame. "why": they set off; "build": they lift the box higher; "way": the aisle lights come
// on; "floor": the floor's safety lines light; "carrying": the box comes up to the chest and its outline lights;
// "steps": having stopped, they turn round to face us in five short shuffling steps, each one an eased turn with a print under the landing foot;
// "every": each new print flashes amber; "slip" (the camera eases a little closer): the last foot skids out and the box
// tips in the hands; "drop": it falls out of the hands toward us and lands on its side, edges flashing amber.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CardBox, Focus, Footprints, glow, PalletRack, PersonRig, ShopHall, Stage3D, TECH } from "../../three/index";
import { glide, IllTag, k01, Punch } from "./props";

const N = 5;

const Steps: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const why = m.at("why", 15);
  const build = m.at("build", 21);
  const way = m.at("way", 48);
  const floor = m.at("floor", 87);
  const carrying = m.at("carrying", 122);
  const steps = m.at("steps", 167);
  const every = m.at("every", 194);
  const slip = m.at("slip", 230);
  const drop = m.at("drop", 243);
  const turnEnd = Math.max(steps + 40, slip - 4);
  const stepLen = (turnEnd - steps) / N;
  // the turn goes in N eased steps: each one a quick shuffle, then a beat planted
  let yaw = 0, walk = 0;
  for (let i = 0; i < N; i++) {
    const a = steps + i * stepLen;
    const k = k01(f, a, stepLen * 0.7, Easing.inOut(Easing.quad));
    yaw += (Math.PI / N) * k;
    if (k > 0 && k < 1) walk = (i % 2 === 0 ? 1 : -1) * Math.sin(k * Math.PI) * 1.4;
  }
  // the walk in: from near the camera down the aisle, back to us, arriving just before "steps"
  const wk = k01(f, why - 6, Math.max(40, steps - 8 - (why - 6)), Easing.inOut(Easing.sin));
  const pz = 0.95 * (1 - wk);
  if (wk > 0.01 && wk < 0.995) walk = Math.sin((0.95 * wk) / 0.64 * Math.PI * 2) * 1.0;
  // the box: held low at first, lifted on "build", up at the chest by "carrying" (reachable for the arms)
  const pick = k01(f, build + 4, 22);
  const carry = k01(f, carrying, 16);
  const hy = 0.9 + 0.16 * pick + 0.14 * carry;
  const hz = 0.22 + 0.08 * pick + 0.06 * carry;
  const sk = k01(f, slip, 10, Easing.out(Easing.back(1.4)));
  // one print each time a foot lands while turning, plus the two the person started on (world space, round the person)
  const prints: [number, number, number, number][] = [[-0.1, 0.03, 0, -20], [0.1, 0.03, 0, -20]];
  for (let i = 1; i <= N; i++) {
    const a = (Math.PI * i) / N;
    const side = i % 2 === 0 ? -1 : 1;
    prints.push([-Math.cos(a) * 0.1 * side, Math.sin(a) * 0.1 * side, a, steps + stepLen * (i - 0.3)]);
  }
  // "drop": it slips out of the hands and falls to the floor (gravity: eased in), landing with a small bounce
  const fall = k01(f, drop, 13, Easing.in(Easing.quad));
  const bounce = 0.05 * Math.sin(Math.PI * k01(f, drop + 13, 8));
  const tip = 0.35 * sk * (1 - fall) + (Math.PI / 2) * fall;   // it lands on its side
  const held = hy + 0.14 - 0.08 * sk;
  const boxY = held + (0.2 - held) * fall + bounce;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.85} overlay={<IllTag />}>
        <Camera3D keys={glide([
          { at: 0, look: [0, 0.7, 0.35], dir: [0.3, 1.2, 1], d: 5.0 },
          { at: slip - 6, look: [0, 0.6, 0.05], dir: [0.4, 1.05, 1], d: 4.1, dur: 44 },
        ])} seed="v1721-steps" />
        <Focus at={[0, 0.8, 0]} range={2} />
        <ShopHall lights={0.4 + 0.3 * k01(f, way, 12) + 0.25 * k01(f, floor, 12)} fence={false} cellLight={k01(f, floor, 16)} />
        <PalletRack position={[-0.9, 0, 0]} rotation-y={Math.PI / 2} bays={2} />
        <PalletRack position={[0.9, 0, 0]} rotation-y={-Math.PI / 2} bays={2} />
        <Footprints f={f} prints={prints.slice(0, 2)} color="#ffd27a" />
        <Footprints f={f} prints={prints.slice(2)} color={f >= every ? TECH.amber : "#ffd27a"} />
        {/* "slip": an amber skid streak where the foot slides out; "drop": a ring where the box hits the floor */}
        {sk > 0.02 && <mesh position={[-0.16 - 0.06 * sk, 0.012, 0.06 + 0.09 * sk]} rotation={[-Math.PI / 2, 0, Math.atan2(0.18, 0.12)]} material={glow(TECH.amber, 0.9)}><planeGeometry args={[0.05, 0.08 + 0.2 * sk]} /></mesh>}
        {(() => { const k = k01(f, drop + 12, 16, Easing.out(Easing.cubic)); return k > 0.01 && k < 0.99 ? <mesh position={[0, 0.012, hz + 0.18]} rotation-x={-Math.PI / 2} scale={0.5 + 1.5 * k} material={glow(TECH.amber, Math.round((1 - k) * 10) / 10)}><ringGeometry args={[0.16, 0.2, 40]} /></mesh> : null; })()}
        <Punch f={f} hit={[why, slip, drop]} at={[0, 0.9, 0]} amount={0.03}>
          <group position={[0, 0, pz]} rotation-y={Math.PI + yaw}>
            <PersonRig walk={walk} stride={0.1} slip={sk} turn={-0.2 * sk} hands={[[-0.21, hy, hz], [0.21, hy - 0.12 * sk, hz]]}>
              <group position={[0, boxY, hz + 0.06 + 0.12 * fall]} rotation-z={tip} rotation-x={0.3 * fall}>
                <CardBox size={[0.4, 0.28, 0.3]} outline={Math.max(sk, 0.7 * carry * (1 - k01(f, steps, 12)), k01(f, drop + 12, 3))} color={TECH.amber} />
              </group>
            </PersonRig>
          </group>
        </Punch>
      </Stage3D>
    </Freeze>
  );
};
export default Steps;
