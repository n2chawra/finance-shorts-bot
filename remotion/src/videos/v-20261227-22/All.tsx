// All: "with all {fact1} characters on one sphere, yet your key never touches it."
// Above the open machine under the lamp: the ball lifted off its post and turning. "all": it rises and turns; "characters":
// push onto the letters as the four bands light one after another; "sphere": a steel tag on its clip swings in, the
// count (params.fig.chars) counting up on it; "key": it settles back on its post and the camera eases back to the keys;
// "never": a key goes down and its stem stops far short of the ball, the gap glowing; "touches": the "?" drops on it.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, GlowLine, TECH, type CamAnchor, type V3 } from "../../three/index";
import { ballAim, charCarrierX, keyIndex, Selectric, TypeBall } from "../../three/Selectric";
import { anchors, Ask, camKeys, DeskStage, Finger, k01, LINE0, selectricPoint, SteelTag } from "./props";

type Params = { fig?: { chars?: string } };

const All: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const all = m.at("all", 9);
  const characters = m.at("characters", 30);
  const sphere = m.at("sphere", 57);
  const key = m.at("key", 87);
  const never = m.at("never", 94);
  const touches = m.at("touches", 102);
  const chars = (p.beat.params as Params).fig?.chars ?? "";
  const cx = charCarrierX(LINE0 + 2);
  const home = selectricPoint("ball", { carrierX: cx });
  const lift = 0.5 * k01(f, all - 6, 16, Easing.out(Easing.cubic)) * (1 - k01(f, key - 4, 14, Easing.inOut(Easing.cubic)));
  const at: V3 = [home[0], home[1] + lift, home[2] + 0.25 * lift];
  const start = ballAim("t", 0)!.rotate;
  const rotate = start + 0.035 * Math.max(0, f - all + 6) * (1 - k01(f, key - 4, 14)) + 0.8 * k01(f, all, 30);
  const tilt = 1.5 + 1.5 * Math.sin(f / 26) * (1 - k01(f, key - 4, 14));
  const band = f >= characters && f < sphere + 18 ? Math.floor((f - characters) / 7) % 4 : -1;
  const A: Record<string, CamAnchor> = {
    ...anchors(cx),
    ball: { look: [home[0], home[1] + 0.46, home[2] + 0.12], dir: [-0.3, 0.3, 1], d: 3.0 },
    letters: { look: [home[0], home[1] + 0.48, home[2] + 0.13], dir: [-0.25, 0.25, 1], d: 3.8 },
    gap: { look: [home[0] + 0.1, 1.3, 0.05], dir: [-0.45, 0.6, 1], d: 3.0 },
  };
  const k = keyIndex("k");
  const keyAt = selectricPoint("key", { key: k });
  const kp = k01(f, never - 6, 8);
  const keyTop: V3 = [keyAt[0], keyAt[1] - 0.05 * kp, keyAt[2]];
  const gapK = k01(f, never, 10);
  return (
    <DeskStage f={f} overlay={<SourceLine p={p} y={230} />}>
      <Camera3D keys={camKeys(p, A)} seed="v2722-all" />
      <Focus at={f < key ? A.ball!.look : A.gap!.look} range={f < key ? 0.9 : 2.2} />
      <Selectric f={f} see={0.5} printed={LINE0 + 2} lines={3} carrierX={cx} ballGhost={1} rotate={0} tilt={0} pressed={k} press={kp} />
      <TypeBall position={at} tilt={tilt} rotate={rotate} litRow={band} f={f} hit={[characters, sphere]} ghost={lift > 0.02 ? 0 : 0} />
      <SteelTag at={[at[0] + 0.12, at[1] + 0.17, at[2] + 0.02]} w={0.22} h={0.13} swing={0.25 * Math.sin((f - sphere) / 8) * Math.exp(-Math.max(0, f - sphere) / 30) * (f >= sphere ? 1 : 0)} />
      <FigLabel3D fig={chars} caption="CHARACTERS" at={[at[0] + 0.33, at[1] + 0.05, at[2] + 0.05]} start={sphere} end={key + 6} px={110} />
      <Finger at={keyAt} press={kp} lift={0.3} />
      <GlowLine points={[[keyTop[0], keyTop[1] + 0.02, keyTop[2]], [(keyTop[0] + home[0]) / 2, (keyTop[1] + home[1]) / 2 + 0.12, (keyTop[2] + home[2]) / 2], [home[0], home[1] - 0.1, home[2] + 0.15]]}
        color={TECH.amber} width={9} k={gapK} dashed flow={f * 0.05} opacity={1} />
      <Ask at={[(keyTop[0] + home[0]) / 2, (keyTop[1] + home[1]) / 2 + 0.28, (keyTop[2] + home[2]) / 2]} start={touches} />
    </DeskStage>
  );
};
export default All;
