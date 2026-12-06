// Redline (turn): "With both cams in charge, that little engine kept its valves in step all the way to {fact4} revs a minute."
// The small silver racer strapped on a test dyno, a big tachometer over it (medium). The 1956 engine had three
// camshafts, so its head is shown only as a glowing head pulsing cyan and amber in step, never as the modern
// two-lobe layout. "With": the rollers start; "both"/"cams": the head pulses cyan then amber; "charge": the bike
// punches; "little"/"engine": it shakes, its exhaust glows; "valves" (close): the camera pushes onto the head,
// pulsing in a steady beat; "kept"/"step": a green ring of light at the head; "all": the rollers blur; "way": the dial
// punches; "revs": the needle climbs, the figure counting up; "minute" (medium): back to bike and dial.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DESMO, direct, Dyno, FigLabel3D, glow, Stage3D, Tacho3D, TECH, VintageRacer } from "../../three/index";
import { BACK, FOG, k01 } from "./props";

type Params = { fig?: { rpm?: string } };
const HEADP: [number, number, number] = [0.02, 1.2, 0];

const Redline: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const withW = m.at("with", 0);
  const both = m.at("both", 6);
  const cams = m.at("cams", 12);
  const charge = m.at("charge", 20);
  const little = m.at("little", 30);
  const engine = m.at("engine", 36);
  const valves = m.at("valves", 46);
  const kept = m.at("kept", 50);
  const step = m.at("step", 56);
  const all = m.at("all", 64);
  const way = m.at("way", 70);
  const revs = m.at("revs", 80);
  const minute = m.at("minute", 92);
  const end = Math.max(m.end, minute + 16);
  const rate = f >= revs ? 2.2 : f >= cams ? 3.2 : 5;
  const beat = Math.floor(f / rate) % 2;
  const shake = f >= little ? 0.015 * Math.sin(f * 2.1) : 0;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.1, 0.9, 0], dir: [0.3, 0.16, 0.94], from: 7.4, to: 7.0, dur: Math.max(8, valves), fov: 40 },
    { at: valves, move: "push", look: [HEADP[0], HEADP[1] - 0.2, 0], dir: [0.3, 0.12, 0.95], from: 7.0, to: 3.4, dur: 14 },
    { at: minute, move: "pullback", look: [0.1, 1.0, 0], dir: [0.3, 0.14, 0.94], from: 3.4, to: 7.2, dur: Math.max(12, end - minute) },
  ]);
  const ring = f >= kept ? 1 - k01(f, step + 8, 18) : 0;
  const pulse = f >= both ? (beat ? DESMO.open : DESMO.close) : null;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v0621-redline" />
        <Dyno position={[0, -0.22, 0]} spin={f >= withW ? f * (f >= all ? 0.6 : 0.3) : 0} lit={k01(f, withW, 10) * 0.5} />
        <group position={[0, shake, 0]}>
          <VintageRacer f={f} hit={[charge, engine, way]} spin={f * (f >= all ? 0.6 : 0.3)} engine={0} />
          {pulse && (
            <mesh position={HEADP} material={glow(pulse, 0.9)}>
              <boxGeometry args={[0.4, 0.16, 0.38]} />
            </mesh>
          )}
          {f >= engine && (
            <mesh position={[-1.25, 0.95, 0.2]} rotation-z={Math.PI / 2} material={glow(TECH.amber, Math.round((0.5 + 0.3 * Math.sin(f / 3)) * 10) / 10)}>
              <cylinderGeometry args={[0.06, 0.09, 0.16, 12]} />
            </mesh>
          )}
        </group>
        {ring > 0.05 && (
          <mesh position={[HEADP[0], HEADP[1], 0.25]} material={glow(TECH.lime, Math.round(ring * 10) / 10)}>
            <torusGeometry args={[0.32, 0.025, 8, 32]} />
          </mesh>
        )}
        <Tacho3D f={f} hit={[way, revs, minute]} position={[0.1, 2.55, -0.3]} needle={0.15 + 0.8 * k01(f, revs - 6, 22)} mark={0.95} color={TECH.amber} lit={k01(f, revs, 8)} r={0.6} />
        {f >= revs && fig.rpm && <FigLabel3D fig={fig.rpm} caption="revs a minute" at={[0.1, 2.55, 0.3]} start={revs} count={18} px={84} />}
      </Stage3D>
    </Freeze>
  );
};
export default Redline;
