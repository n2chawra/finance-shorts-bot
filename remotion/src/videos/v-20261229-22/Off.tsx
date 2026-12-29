// Off: "engines off, on purpose, until it's nearly at the ground."
// The hook's shot above the clouds. "engines" (the first word): the camera pushes straight in on the tail, the three
// Raptor bells under the skirt with the last orange heat fading off their rims. "off": the bells go fully dark, a wisp
// of vapour trailing off them, no flame anywhere. "purpose": the camera eases back to the whole flat ship, still falling,
// and a "?" lands on its belly (it stays open until Belly). "until": the marker on the altitude pole beside it starts
// sliding down, fast. "ground": far below, through a gap in the deck, the landing pad shows as a tiny lit ring.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AltPole, Camera3D, Focus, glow, Label3D, TECH, type CamAnchor } from "../../three/index";
import { twitch } from "./Hook";
import { Ask, camKeys, FLAT, k01, keys, pulse, Ship, Sky3D, Streaks } from "./props";

const A: Record<string, CamAnchor> = { ship: FLAT.ship, bay: { look: FLAT.bay.look, dir: [-1, 0.45, 0.85], d: 70 } };

/** The "?" on the belly, shared with Belly. */
export const BELLY_Q: [number, number, number] = [6, -7.5, 2];

const Off: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const engines = m.at("engines", 2);
  const off = m.at("off", 10);
  const purpose = m.at("purpose", 26);
  const until = m.at("until", 40);
  const nearly = m.at("nearly", 54);
  const ground = m.at("ground", 66);
  // a cloud layer rushes up past the ship from "nearly"
  const deck = k01(f, nearly - 2, 16);
  const hot = 0.7 * (1 - k01(f, engines, Math.max(6, off - engines + 4)));
  const vapour = k01(f, off, 8) * (1 - k01(f, purpose + 10, 20));
  const rise = 4 + f * 0.9;
  // the pole marker slides down from "until"
  const mark = keys(f, [[until - 2, 0.82], [p.beat.frames, 0.82 - (p.beat.frames - until) * 0.006]], (t) => t);
  const ring = k01(f, ground - 2, 10);
  const [fr, fl] = twitch(f, 2);
  let cams = camKeys(p, A);
  if (cams.length >= 3 && cams[1]!.f <= 2 && !cams[1]!.cut) cams = [{ ...cams[2]!, f: 0, ease: undefined }, ...cams.slice(3)];
  const flash = pulse(f, 0, 5);
  return (
    <Sky3D f={f} rise={rise % 60} dark={0.25}
      overlay={flash > 0.05 ? <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: flash * 0.8 }} /> : undefined}>
      <Camera3D keys={cams} seed="v2922-off" />
      <Focus at={f < purpose ? FLAT.bay.look : FLAT.ship.look} range={f < purpose ? 26 : 40} />
      <Ship hit={[engines, off]} up={0.02 * Math.sin(f / 13)} ship={{ f, fore: fr, aft: fl, hot, detail: f < purpose + 20 ? "full" : "simple" }} />
      {/* vapour wisps trailing off the dark bells */}
      {vapour > 0.02 && [0, 1, 2].map((i) => (
        <mesh key={i} position={[-18.5 - ((f * 0.25 + i * 1.3) % 4), 0.6 * i - 0.6, 0.8 * i - 0.8]} scale={1.2 + ((f * 0.04 + i * 0.3) % 1.4)}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshBasicMaterial color="#f2f6fa" transparent opacity={Math.round(vapour * 4) / 10} depthWrite={false} />
        </mesh>
      ))}
      <Streaks f={f} speed={2.6} r={34} n={46} />
      {deck > 0 && deck < 1 && [0, 1, 2, 3, 4].map((i) => (
        <mesh key={`deck${i}`} position={[-24 + i * 12, -60 + deck * 120 + (i % 2) * 6, 6 - i * 3]} scale={[14, 5, 10]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshBasicMaterial color="#eef3f8" transparent opacity={Math.round(0.85 * Math.sin(Math.PI * deck) * 10) / 10} depthWrite={false} />
        </mesh>
      ))}
      <group position={[-6, -95, -38]}><AltPole h={120} mark={mark} k={k01(f, until - 6, 8)} /></group>
      {/* the pad far below, a tiny lit ring through a gap in the clouds */}
      {ring > 0.02 && <mesh position={[30, -260, -40]} rotation-x={-Math.PI / 2} material={glow(TECH.amber, Math.round(ring * 10) / 10)}><ringGeometry args={[7, 9.5, 40]} /></mesh>}
      <Label3D at={FLAT.bay.look} offset={[-4, 6, 4]} text="ENGINES OFF" start={off} end={purpose} px={64} color={TECH.white} dot={0.2} />
      <Ask at={BELLY_Q} start={purpose + 2} px={130} />
    </Sky3D>
  );
};
export default Off;
