// Odds: "Could a random stranger fool it? The odds are less than one in {fact3}."
// A long queue of different clay faces stretching back into the dark in front of the iPhone (wide); "stranger"
// (medium): the first steps up and the dots sweep it; "fool": a red cross, the phone stays locked; "odds": the
// next steps up and is crossed out too, the odds plate appears over the queue (wide); "less": it lands.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, Cross, Head, HEAD, IPhone, IR, k01, NOTCH, Padlock, q } from "./Parts";

const TONES = ["#c9a890", "#8d6a52", "#e2c7b0", "#a7836a", "#5f4536", "#d6b59c", "#b08f78"];
/** queue slot i: 0 is the spot in front of the phone, the rest go back and to the right */
const slot = (i: number): [number, number, number] => (i <= 0 ? [0, 0, 0] : [0.9 + i * 0.75, 0, 1.1 + i * 1.1]);

type Params = { fig?: { odds?: string } };

const Odds: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const stranger = m.at("stranger", 12);
  const fool = m.at("fool", 22);
  const odds = m.at("odds", 40);
  const less = m.at("less", 50);
  const end = Math.max(m.end, less + 30);
  const keys = direct({}, [
    { at: 0, move: "push", look: [1.6, 2.2, 3.6], dir: [0.55, 0.3, -0.78], from: 9.4, to: 8.8, dur: Math.max(10, stranger), fov: 40 },
    { at: stranger, move: "push", look: [0, 2.5, 2.2], dir: [0.7, 0.2, -0.68], to: 5.4, dur: Math.max(10, odds - stranger) },
    { at: odds, move: "pullback", look: [1.8, 2.6, 4.0], dir: [0.6, 0.3, -0.74], to: 9.6, dur: Math.max(12, end - odds) },
  ]);
  // who stands where: the queue moves up by one on "stranger" and again on "odds"
  const step = k01(f, stranger, 12) + k01(f, odds, 12);
  const sweep = (a: number) => (f >= a && f < a + 16 ? 1 : 0);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={8} fog={{ color: "#04060a", near: 8, far: 26 }}>
        <Camera3D keys={keys} seed="v2922-odds" />
        <IPhone notch={0.4 + 0.6 * (sweep(stranger + 6) || sweep(odds + 6))} lit={{ dot: 1, flood: 0.5, cam: 0.5 }} screen={0.3} />
        <Padlock position={[0, 0.95, 0.35]} scale={0.6} open={0} />
        {TONES.map((tone, i) => {
          const at = i - step;
          if (at < -0.6) return null;
          const a = slot(Math.floor(at)), b = slot(Math.ceil(at));
          const t = at - Math.floor(at);
          const pos: [number, number, number] = [a[0] + (b[0] - a[0]) * t, 0, a[2] + (b[2] - a[2]) * t];
          const crossed = (i === 0 && f >= fool) || (i === 1 && f >= odds + 8);
          const gone = i === 0 ? k01(f, odds, 10) : 0;
          return (
            <group key={i} position={[pos[0], 0, pos[2] - gone * 2]}>
              <Head tone={tone} lit={i === 0 ? sweep(stranger + 6) : i === 1 ? sweep(odds + 6) : 0} />
              <Cross position={[0, HEAD[1] + 1.25, HEAD[2]]} k={crossed ? k01(f, i === 0 ? fool : odds + 8, 6) * (1 - gone) : 0} />
            </group>
          );
        })}
        {(sweep(stranger + 6) > 0 || sweep(odds + 6) > 0) && (
          <mesh position={[0, (NOTCH[1] + HEAD[1]) / 2, (NOTCH[2] + HEAD[2] - 0.8) / 2]} rotation-x={Math.PI / 2} material={glow(IR, q(0.25))}>
            <coneGeometry args={[0.7, 2.6, 24, 1, true]} />
          </mesh>
        )}
        {f >= odds && <Label3D at={[2.6, 4.4, 4.6]} offset={[0, 0.55, 0]} text="a stranger's odds: under one in" start={odds + 2} px={50} color={TECH.white} align="center" />}
        {f >= odds && <FigLabel3D fig={fig.odds ?? ""} at={[2.6, 4.4, 4.6]} start={odds + 4} count={Math.max(12, less - odds + 8)} px={100} />}
      </Stage3D>
    </Freeze>
  );
};
export default Odds;
