// Drive: "So crews load at the nose while they unload at the tail, trucks two abreast: nothing turns round, so the plane
// turns round faster."
// The kneeling Galaxy open at both ends, one column of vehicles flowing through it. "crews": ground crew in hi-vis wave
// a tank up the front ramp under the lifted visor; "nose": two trucks follow it in side by side; "unload": the camera
// rises as the skin turns to glass and, at the far end, a truck starts down the rear ramp; "tail": the trucks ahead roll
// off the rear ramp and away; "abreast": over the see-through roof, the trucks ride two side by side down the bay;
// "nothing": a straight green path draws from nose to tail with no turn in it; "plane": the last of a pair clears the
// rear ramp as the next climbs the front; "faster": the whole column speeds up, in at the front, out at the back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, PersonRig, TECH } from "../../three/index";
import { Galaxy, GAL, rampToes } from "../../three/Galaxy";
import { Abrams, ArmyTruck } from "../../three/Convoy";
import { anchors, camKeys, Dawn3D, IllTag, k01, onRamps, Strip, travelled } from "./props";

const SPACING = 10.5;
const LANE = 1.4;

const Drive: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const crews = m.at("crews", 4);
  const nose = m.at("nose", 16);
  const unload = m.at("unload", 30);
  const tail = m.at("tail", 44);
  const abreast = m.at("abreast", 60);
  const nothing = m.at("nothing", 76);
  const faster = m.at("faster", 110);
  const toes = rampToes(1);
  const fy = GAL.floorY - GAL.drop;
  const speed = (g: number) => (g < crews ? 0.06 : 0.13) + 0.12 * k01(g, faster - 2, 14);
  const s = travelled(f, speed);
  const X0 = toes.front + 1.5;
  const see = 0.6 * k01(f, unload - 2, 14);
  const A = anchors(1);
  const slots = Array.from({ length: 18 }, (_, i) => i - 8);
  const wave = (ph: number) => [[-0.25, 0.84, 0.06], [0.33, 1.85 + 0.12 * Math.sin(f / 5 + ph), 0.2]] as [[number, number, number], [number, number, number]];
  return (
    <Dawn3D f={f} overlay={<IllTag top={250} />}>
      <Camera3D keys={camKeys(p, A, [{ sec: 0, size: "medium", on: "noseramp" }, { at: "unload", size: "wide", on: "over" }, { at: "nothing", size: "medium", on: "overbay" }])} seed="v2921-drive" />
      <Focus at={f < tail ? A.noseramp!.look : A.overbay!.look} range={f < tail ? 14 : 50} />
      <Galaxy f={f} kneel={1} visor={1} ramp={1} aft={1} aftRamp={1} bayLit={1} see={see} hit={[nothing, faster]} />
      {slots.map((i) => {
        const x = X0 + i * SPACING - s;
        if (x > 60 || x < -50) return null;
        const r = onRamps(x, 1);
        if (i === 0) {
          return (
            <group key={i} position={[x, r.y, 0]} rotation-z={r.pitch}>
              <Abrams rotation-y={Math.PI} roll={-x} />
            </group>
          );
        }
        return ([1, -1] as const).map((sd) => (
          <group key={`${i}${sd}`} position={[x + (sd > 0 ? 0 : 0.6), r.y, sd * LANE]} rotation-z={r.pitch}>
            <ArmyTruck rotation-y={Math.PI} roll={-x} color={(i + sd) % 3 === 0 ? "#7a7454" : "#6e7150"} />
          </group>
        ));
      })}
      {([1, -1] as const).map((sd) => (
        <PersonRig key={sd} position={[toes.front + 2.5, 0, sd * 4.6]} rotation-y={sd > 0 ? Math.PI : 0} hands={wave(sd)} turn={0.3 * Math.sin(f / 20)} />
      ))}
      {/* the straight path, nose to tail */}
      <Strip a={[toes.front + 4, 0.08, 0]} b={[GAL.front, fy + 0.08, 0]} k={k01(f, nothing - 2, 6)} color="#7dffb0" w={0.5} />
      <Strip a={[GAL.front, fy + 0.08, 0]} b={[GAL.rearX, fy + 0.08, 0]} k={k01(f, nothing + 2, 14)} color="#7dffb0" w={0.5} />
      <Strip a={[GAL.rearX, fy + 0.08, 0]} b={[toes.rear - 6, 0.08, 0]} k={k01(f, nothing + 14, 8)} color="#7dffb0" w={0.5} />
      <Label3D at={[toes.front + 2.5, 1.9, 4.6]} offset={[2.5, 2.2, 2]} text="LOAD" start={crews + 2} end={abreast + 10} px={52} color={TECH.amber} dot={0.1} />
      <Label3D at={[toes.rear, 0.5, 2]} offset={[-2.5, 3.2, 3]} text="UNLOAD" start={unload + 4} px={52} color={TECH.amber} dot={0.12} />
      <Label3D at={[4, fy + 0.2, 0]} offset={[0, 5.5, 3]} text="NO TURNING" start={nothing + 8} px={54} color="#7dffb0" dot={0.12} />
    </Dawn3D>
  );
};
export default Drive;
