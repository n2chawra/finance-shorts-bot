// Notch: "In the notch, a dot projector sprays them, while a flood light washes your face in infrared you can't see."
// Close on the top of the iPhone from the front (the face's side); "notch": its parts lift out, exploded; "dot":
// the dot projector glows, labelled; "sprays": a fan of dots shoots from it; "flood" (medium): the flood
// illuminator lights, labelled; "washes": a soft wave of light rolls out; "infrared": it turns dim red, tagged;
// "see" (close): the light fades from view, the parts still glowing.
import React, { useMemo } from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, DotCloud, faceDots, IPhone, IR, k01, notchPartAt, NOTCH, q } from "./Parts";

const NotchBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const notch = m.at("notch", 4);
  const dot = m.at("dot", 12);
  const sprays = m.at("sprays", 24);
  const flood = m.at("flood", 36);
  const washes = m.at("washes", 46);
  const infrared = m.at("infrared", 62);
  const see = m.at("see", 76);
  const end = Math.max(m.end, see + 20);
  const open = k01(f, notch, 14);
  const all = useMemo(() => faceDots(0.09, "notch-fan"), []);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, NOTCH[1] - 0.3, NOTCH[2] + 0.4], dir: [0.15, 0.12, 0.98], from: 2.6, to: 2.1, dur: Math.max(10, flood), fov: 40 },
    { at: flood, move: "pullback", look: [-0.15, NOTCH[1] - 0.3, NOTCH[2] + 0.5], dir: [-0.12, 0.14, 0.98], to: 2.6, dur: Math.max(10, see - flood) },
    { at: see, move: "push", look: [0, NOTCH[1] - 0.3, NOTCH[2] + 0.5], dir: [0.1, 0.12, 0.99], to: 2.2, dur: Math.max(10, end - see) },
  ]);
  const wave = f >= washes ? ((f - washes) % 30) / 30 : -1;
  const waveO = k01(f, washes, 6) * (1 - k01(f, see, 14));
  const fl = notchPartAt("flood", open);
  const dp = notchPartAt("dot", open);
  const cm = notchPartAt("cam", open);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={5} fog={{ color: "#04060a", near: 6, far: 20 }}>
        <Camera3D keys={keys} seed="v2922-notch" />
        <IPhone open={open} notch={0.3} screen={0.35} lit={{ dot: k01(f, dot, 6), flood: k01(f, flood, 6) * (1 - 0.6 * k01(f, see, 14)), cam: 0.3 }} />
        {f >= sprays && <DotCloud dots={all} from={dp} k={Math.min(0.55, 0.05 + 0.5 * k01(f, sprays, 16))} show={1} size={0.03} bright={0.9 * (1 - 0.5 * k01(f, see, 14))} />}
        {wave >= 0 && waveO > 0.02 && (
          <mesh position={[fl[0], fl[1], fl[2] + 0.05 + wave * 0.6]} scale={0.05 + wave * 0.35} material={glow(IR, q(waveO * (1 - wave) * 0.8))}>
            <torusGeometry args={[1, 0.04, 8, 48]} />
          </mesh>
        )}
        <Label3D at={dp} offset={[0.25, 0.35, 0.2]} text="dot projector" start={dot + 2} px={50} color={IR} align="center" />
        <Label3D at={fl} offset={[-0.25, -0.4, 0.2]} text="flood light" sub="infrared" start={flood + 2} px={50} color={TECH.white} align="center" />
        <Label3D at={cm} offset={[-0.2, 0.38, 0.2]} text="infrared camera" start={notch + 10} end={flood} px={48} color={TECH.cyan} align="center" />
        <Label3D at={[0, NOTCH[1] + 0.35, NOTCH[2]]} offset={[0, 0.2, 0.2]} text="you can't see it" start={see} px={48} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default NotchBeat;
