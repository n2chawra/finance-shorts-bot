// Hook: "Apple's iPhone fires invisible dots at your face."
// A dark room, a 3/4 view from beside the iPhone, which stands facing a clay head (medium). Frame 0: Apple's logo
// over the room, the notch already glowing; "fires": a cone of faint red dots sprays out of the notch;
// "invisible": they dim to a ghostly glow, tagged infrared; "dots" (wide): the camera pulls back as they land
// across the face; "face": the face lights dot by dot.
import React, { useMemo } from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Photo } from "../../studio/photo";
import { Camera3D, direct, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, DotCloud, faceDots, Head, HEAD, IPhone, IR, k01, NOTCH } from "./Parts";

export const OPEN_LOOK: [number, number, number] = [0, 2.5, 2.3];
export const OPEN_DIR: [number, number, number] = [0.36, 0.2, -0.91];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fires = m.at("fires", 14);
  const invisible = m.at("invisible", 26);
  const dots = m.at("dots", 40);
  const face = m.at("face", 50);
  const end = Math.max(m.end, face + 20);
  const all = useMemo(() => faceDots(), []);
  const keys = direct({}, [
    { at: 0, move: "push", look: OPEN_LOOK, dir: OPEN_DIR, from: 5.6, to: 5.2, dur: Math.max(8, dots), fov: 40 },
    { at: dots, move: "pullback", look: [0, 2.4, 2.0], dir: [0.42, 0.22, -0.88], to: 6.6, dur: Math.max(10, face - dots + 4) },
    { at: face + 4, move: "push", look: [0, 2.55, 2.4], dir: [0.38, 0.2, -0.9], to: 5.4, dur: Math.max(10, end - face - 4) },
  ]);
  const fly = 0.6 + 0.4 * k01(f, fires, Math.max(8, dots - fires));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={6} fog={{ color: "#04060a", near: 9, far: 26 }}
        overlay={
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
            <g transform={`translate(540, ${360 + 5 * Math.sin(f * 0.08)})`}><Photo name="apple" s={170} t={f / 30} /></g>
          </svg>
        }>
        <Camera3D keys={keys} seed="v2922-hook" />
        <IPhone notch={0.6 + 0.4 * k01(f, fires, 6)} lit={{ dot: 1, flood: 0.4, cam: 0.4 }} screen={0.25} />
        <Head lit={k01(f, face, 10)} />
        <DotCloud dots={all} k={fly} show={0.6 + 0.4 * k01(f, face, 12)} depth={0} size={0.05} bright={0.55 + 0.45 * (1 - k01(f, invisible, 8) * 0.5)} />
        <Label3D at={[NOTCH[0], NOTCH[1], NOTCH[2]]} offset={[0.3, 0.5, -0.4]} text="iPhone" start={-20} end={dots + 4} px={58} color={TECH.white} align="center" />
        <Label3D at={[0.4, HEAD[1] - 0.3, 1.6]} offset={[0.4, -0.5, -0.2]} text="infrared dots" sub="invisible to you" start={invisible} px={54} color={IR} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
