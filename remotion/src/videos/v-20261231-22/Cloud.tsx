// Cloud: "and what escapes is the white cloud you remember from the movies."
// The older carrier's track just after the launch, by day, the jet already climbing far off the bow. "escapes": white
// steam boils up out of the slot along the track behind it. "white": the cloud swells and rolls forward along the deck.
// "cloud": it swallows the deck crew standing by the track in white. "remember": a crewman in a yellow jersey walks out
// of the cloud toward us. "movies": the frame warms to a soft film glow and grain, like a still from a movie.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor, type V3 } from "../../three/index";
import { DeckHand, SteamCat, SteamCloud } from "../../three/Emals";
import { camKeys, DayDeck, EMALS, IllTag, J0, Jet, k01 } from "./props";

const WALK0: V3 = [J0 + 24, 0, 2.6];
const WALK1: V3 = [J0 + 25.5, 0, 9.2];

const A: Record<string, CamAnchor> = {
  slot: { look: [J0 + 18, 0.8, 0], dir: [0.15, 0.32, 1], d: 16 },
  deck: { look: [J0 + 30, 3, 0], dir: [-0.35, 0.35, 1], d: 22 },
  crew: { look: [WALK1[0], 1.25, WALK1[2]], dir: [0.45, 0.12, 1], d: 7 },
};

const Cloud: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const escapes = m.at("escapes", 8);
  const white = m.at("white", 24);
  const cloud = m.at("cloud", 34);
  const remember = m.at("remember", 48);
  const movies = m.at("movies", 72);
  const k = 0.05 + 0.75 * k01(f, escapes - 2, Math.max(20, m.end - escapes), (t) => Math.sqrt(t));
  const roll = 4 + 16 * k01(f, white, 30);
  const walk = k01(f, remember, Math.max(12, m.end - remember), (t) => t);
  const pos: V3 = [WALK0[0] + (WALK1[0] - WALK0[0]) * walk, 0, WALK0[2] + (WALK1[2] - WALK0[2]) * walk];
  const film = k01(f, movies, 10);
  // the jet, already launched, climbing away beyond the bow
  const g = f + 40;
  const jx = EMALS.bow + 6 + g * 1.1, jy = 5 + g * 0.2;
  return (
    <DayDeck f={f} grain={0.04 + 0.12 * film}
      deck={{ tracks: [{ z: 0, trough: false, lamps: 0 }] }}
      overlay={<>
        <IllTag />
        {film > 0.01 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 45%, rgba(255,214,150,${0.12 * film}) 0%, rgba(120,70,20,${0.32 * film}) 100%)`, mixBlendMode: "multiply" }} />}
        {film > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(255,190,110,${0.1 * film})` }} />}
      </>}>
      <Camera3D keys={camKeys(p, A)} seed="v3122-cloud" drift={0.004} />
      <Focus at={A.deck!.look} range={20} />
      <SteamCat piston={EMALS.x1} see={0} f={f} hit={[escapes]} />
      <SteamCloud at={[J0 + 6, 0, 0]} len={46} k={k} roll={roll} rise={8} n={110} size={3.6} seed="v3122-cloud" f={f} />
      <DeckHand position={[J0 + 20, 0, 3.4]} rotY={-Math.PI / 2} jersey="#3f9a4a" crouch={0.2} point={0.1} />
      <DeckHand position={[J0 + 29, 0, -3.8]} rotY={Math.PI / 2} jersey="#3f9a4a" point={0.2} />
      <DeckHand position={[J0 + 16, 0, -4.4]} rotY={Math.PI / 2} jersey="#e9ece8" point={0.1} />
      <DeckHand position={pos} rotY={-Math.PI / 2 + 0.3} jersey="#e8c21e" walk={walk > 0 && walk < 1 ? f * 0.35 : 0} point={0.15} turn={0.2} />
      <group position={[0, 0, 0]}>
        <Jet f={f} x={jx} y={jy} burn={1} bar={0} pitch={0.18} gear={0.3} />
      </group>
    </DayDeck>
  );
};
export default Cloud;
