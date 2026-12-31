// Share: "Whoever made you watch Top Gun has been waiting for a steam cloud the Ford's catapult never makes."
// A living room at night, an older man and a kid on the sofa in the TV's glow. "Whoever": the man raises the remote at
// the TV. "watch": on the TV a drawn carrier deck appears (our own drawing). "Top": a jet on the screen rolls up to its
// catapult. "steam": a white puff rises from the screen's catapult. "cloud": it swells into a cloud across the deck.
// "Ford's": the picture flips to the Ford's dark deck, a blue band under its slot. "never": the man leans in, puzzled,
// as the jet on the screen launches and nothing rises.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { SteamCloud } from "../../three/Emals";
import { camKeys, Flash, IllTag, k01, LivingRoom, MAN, pulse, TV, TvPicture } from "./props";

const A: Record<string, CamAnchor> = {
  sofa: { look: [0.6, 1.0, 0.2], dir: [-0.66, 0.21, 0.72], d: 3.3 },
  tv: { look: TV, dir: [1, 0.12, 0.16], d: 5.0 },
  faces: { look: [MAN[0], MAN[1] - 0.05, MAN[2] - 0.35], dir: [-1, 0.1, 0.3], d: 2.6 },
};

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const whoever = m.at("whoever", 3);
  const watch = m.at("watch", 14);
  const top = m.at("top", 22);
  const waiting = m.at("waiting", 38);
  const steam = m.at("steam", 48);
  const cloud = m.at("cloud", 58);
  const ford = m.at("ford", 66);
  const never = m.at("never", 80);
  const pic = k01(f, watch, 8);
  const dry = f >= ford ? 1 : 0;
  const jetX = dry ? 0.12 + 0.88 * k01(f, never, 24, (t) => t * t) : 0.12 * k01(f, top, 14);
  const puff = f >= ford ? 0 : k01(f, steam, Math.max(8, ford - steam), (t) => t);
  return (
    <LivingRoom f={f} glowK={0.4 + 0.6 * pic} arm={k01(f, whoever, 10) - 0.6 * k01(f, waiting, 10)} lean={0.35 * k01(f, waiting, 10) + 0.65 * k01(f, never, 14)} look={[0, -0.05 + 0.08 * k01(f, never, 10)]}
      overlay={<><IllTag /><Flash k={0.3 * pulse(f, ford, 4) + 0.35 * pulse(f, steam, 4)} color="170,200,255" /></>}
      screen={pic > 0.02 ? (
        <TvPicture jetX={jetX} dry={dry} f={f} hit={[watch, ford]}>
          <group scale={pic}>
            <SteamCloud at={[-1.55, 0, -0.15]} len={0.5 + 2.2 * k01(f, cloud, 12)} k={0.15 + 0.8 * puff} roll={0.8} rise={0.6 + 0.6 * k01(f, cloud, 12)} size={0.35 + 0.3 * k01(f, cloud, 12)} n={36} seed="v3122-tv" f={f} opacity={f >= steam && f < ford ? 1 : 0} />
          </group>
        </TvPicture>
      ) : null}>
      <Camera3D keys={camKeys(p, A)} seed="v3122-share" drift={0.003} />
      <Focus at={f < steam ? A.sofa!.look : f < never ? TV : A.faces!.look} range={1.2} />
    </LivingRoom>
  );
};
export default Share;
