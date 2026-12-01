// Catch: "The catch: a corner the game never showed has to be guessed, so it can smear."
// The racing picture big (medium). "catch": the camera swings to the car; "corner" (close): the patch behind the car
// lights as the car moves off it; "never": it is marked unseen; "guessed": cyan pixels fill it with a guess; "smear"
// (medium): the guessed pixels streak sideways.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, PixelFrame, Stage3D, TECH } from "../../three/index";
import { BACK, Dust, k01, paintAt } from "./props";

const S = 3.2, RES = 32;

const Catch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const catchW = m.at("catch", 2);
  const corner = m.at("corner", 16);
  const never = m.at("never", 28);
  const guessed = m.at("guessed", 44);
  const smear = m.at("smear", 60);
  const end = Math.max(m.end, smear + 24);
  const car = 0.35 + 0.3 * k01(f, corner, 24);
  // the patch the car uncovers: where it was at the start, behind it now
  const patch = (i: number, j: number) => {
    const u = (i + 0.5) / RES, v = (j + 0.5) / RES;
    return Math.abs(u - 0.35) < 0.11 && v > 0.17 && v < 0.38 && f >= corner + 10 ? 1 : 0;
  };
  const smearK = Math.max(k01(f, guessed + 8, 10), k01(f, smear, 10));
  const paint = (u: number, v: number): [number, number, number] => {
    if (f >= guessed && Math.abs(u - 0.35) < 0.11 && v > 0.17 && v < 0.38) {
      const streak = smearK * (Math.sin(v * 80) * 0.5 + 0.5);
      return [0.35 + 0.4 * streak, 0.3 + 0.1 * streak, 0.35 + 0.2 * streak];
    }
    return paintAt(car)(u, v);
  };
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.9, 0], dir: [0.1, 0.1, 0.99], from: 5.6, to: 5.2, dur: Math.max(10, corner), fov: 40 },
    { at: corner, move: "push", look: [-S / 2 + 0.35 * S, 1.9 - S / 2 + 0.27 * S, 0], dir: [0.1, 0.1, 0.99], to: 3.2, dur: Math.max(10, smear - corner) },
    { at: smear, move: "pullback", look: [-S / 2 + 0.35 * S, 1.5, 0], dir: [0.1, 0.12, 0.99], to: 3.8, dur: Math.max(10, end - smear) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1.1} dof={0} blur={1} shadowBox={6} fog={{ color: "#05070f", near: 9, far: 26 }}>
        <Camera3D keys={keys} seed="v120123-catch" />
        <Dust f={f} seed="catch" />
        <PixelFrame position={[0, 1.9, 0]} res={RES} size={S} paint={paint} gap={0} glowK={0.25} gen={(i, j) => (f >= corner + 10 && f < guessed + 8 ? patch(i, j) * 0.9 : 0)} />
        <Label3D at={[-S / 2 + 0.35 * S, 1.9 - S / 2 + 0.38 * S, 0.1]} offset={[-0.2, 0.5, 0.2]} text="never seen" start={never} end={guessed + 6} px={54} color={TECH.white} align="center" />
        <Label3D at={[-S / 2 + 0.35 * S, 1.9 - S / 2 + 0.38 * S, 0.1]} offset={[-0.2, 0.5, 0.2]} text="guessed" start={guessed + 6} px={56} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Catch;
