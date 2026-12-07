// History: "Fabio Taglioni designed it for Ducati's racers. It first raced in {fact1}, on a tiny bike making {fact3} horsepower."
// An old-time racing paddock at dusk (wide). "Fabio": warm light comes up; "Taglioni": a drafting board with the
// two-cam head drawn in light slides in, his name on a label; "designed": its cams light; "racers": the small silver
// racer rolls onto its stand; "first": a pit board drops in; "raced": the year on the board; "tiny" (medium): the
// camera moves in on the little bike, wheel spinning; "bike": its number plate punches; "horsepower" (close): the
// power figure on the board.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, direct, DraftBoard, FigLabel3D, Label3D, PitBoard, Stage3D, TECH, VintageRacer } from "../../three/index";
import { DUSK, FOG, k01 } from "./props";

type Params = { fig?: { year?: string; hp?: string } };

const History: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const fabio = m.at("fabio", 0);
  const tag = m.at("taglioni", 8);
  const designed = m.at("designed", 18);
  const racers = m.at("racers", 34);
  const first = m.at("first", 46);
  const raced = m.at("raced", 54);
  const tiny = m.at("tiny", 76);
  const bike = m.at("bike", 84);
  const hp = m.at("horsepower", 100);
  const forW = m.at("for", 26);
  const it = m.at("it", 44);
  const on = m.at("on", 70);
  const making = m.at("making", 94);
  const inW = m.at("in", 60);
  const end = Math.max(m.end, hp + 20);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.3, 0.6, 0], dir: [0.15, 0.18, 0.97], from: 9.0, to: 8.6, dur: Math.max(8, raced), fov: 40 },
    { at: raced, move: "push", look: [1.2, 1.0, 0], dir: [0.2, 0.14, 0.97], from: 8.6, to: 7.4, dur: Math.max(10, tiny - raced) },
    { at: tiny, move: "push", look: [0.6, 0.6, 0.2], dir: [0.4, 0.16, 0.9], from: 7.4, to: 6.6, dur: Math.max(10, hp - tiny) },
    { at: hp, move: "push", look: [1.6, 0.8, 0.2], dir: [0.25, 0.1, 0.96], from: 6.6, to: 5.4, dur: Math.max(10, end - hp) },
  ]);
  const warm = k01(f, fabio, 16);
  const board = 0.55 + 0.45 * k01(f, tag, 12);
  const roll = 0.12 * (1 - k01(f, racers, 14));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} light={0.6 + 0.6 * warm} bloom={1} dof={0} blur={1} shadowBox={8} fog={{ ...FOG, color: "#120c0a" }} overlay={<SourceLine p={p} />}>
        <Camera3D keys={keys} seed="v0621-history" />
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, -2]} receiveShadow>
          <planeGeometry args={[40, 20]} />
          <meshStandardMaterial color="#3a3029" roughness={0.95} />
        </mesh>
        <DraftBoard position={[-1.6 - (1 - board) * 2, 2.3, -1.2]} k={board} lit={f >= forW ? 1 : f >= designed ? 0.7 : 0} />
        <VintageRacer f={f} hit={[bike, tiny]} position={[0.4 + roll * 6, 0, 0.2]} spin={f >= on ? (f - on) * 0.35 : -roll * 6} plate={f >= bike ? 0.6 : 0} engine={f >= it ? 0.8 - 0.4 * k01(f, it + 6, 12) : 0.2} />
        <PitBoard position={[1.9, (f >= making && f < making + 10) || (f >= inW && f < inW + 10) ? 0.04 * Math.sin(f * 2.4) : 0, -0.4]} drop={k01(f, first, 10)} />
        {f >= raced && fig.year && <FigLabel3D fig={fig.year} caption="first race" at={[1.9, 2.05, -0.3]} start={raced} count={0} px={92} color={TECH.white} />}
        {f >= hp && fig.hp && <FigLabel3D fig={fig.hp} caption="horsepower" at={[1.9, 1.35, -0.3]} start={hp} count={12} px={96} />}
        <Label3D at={[-1.6, 1.9, -1.2]} offset={[0, -0.55, 0.3]} text="Fabio Taglioni" start={tag} end={racers + 10} px={56} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default History;
