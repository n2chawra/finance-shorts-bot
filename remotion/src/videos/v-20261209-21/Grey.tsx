// Grey: "But without the filter, the camera can't tell colours apart, so the picture turns black and white."
// On the sensor's pixel grid (close). "without": infrared rays rain onto the grid; "tell": the red, green and blue
// pixels all light the same; "colours": their colours drain to one grey; "picture" (medium): the phone rises; "black":
// its picture is the yard and the cat in black and white; "white": the night-mode badge.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, GlowLine, Label3D, PixelGrid, Stage3D, TECH, type V3 } from "../../three/index";
import { camKeys, k01, PhoneFeed, SKY } from "./props";

const DROPS: V3[] = Array.from({ length: 9 }, (_, i) => [((i * 37) % 9) * 0.27 - 1.08, 0, ((i * 5) % 9) * 0.27 - 1.08]);

const Grey: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const without = m.at("without", 4);
  const camW = m.at("camera", 18);
  const tell = m.at("tell", 30);
  const col = m.at("colours", 44);
  const pic = m.at("picture", 66);
  const black = m.at("black", 84);
  const white = m.at("white", 96);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY.studio} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={4}
        overlay={<><PhoneFeed k={k01(f, pic, 12)} ir={0.4 + 0.6 * k01(f, black, 10)} dark={1} cat={0.55} badge={k01(f, white, 8)} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0921-grey" />
        <PixelGrid f={f} hit={[tell, col]} lit={0.3 + 0.7 * k01(f, tell, 10)} grey={k01(f, col, 18)} />
        {DROPS.map((d, i) => (
          <GlowLine key={i} points={[[d[0] - 0.4, 2.4, d[2] - 0.3], [d[0] - 0.2, 1.2, d[2] - 0.15], [d[0], 0.1, d[2]]]} color="#ff2a3a" width={5}
            k={k01(f, (i < 5 ? without : camW) + (i % 5) * 2, 14)} dashed flow={f * 0.04} />
        ))}
        <Label3D at={[-0.9, 0.12, -0.9]} offset={[0.2, 0.7, 0]} text="colour pixels" start={without} end={col} px={58} color={TECH.white} />
        <Label3D at={[0.6, 0.12, 0.6]} offset={[0.3, 0.6, 0]} text="all the same grey" start={col + 8} px={58} color={TECH.white} />
      </Stage3D>
    </Freeze>
  );
};
export default Grey;
