// Rock: "और लोग नाव-सा डोलते, पर इसका ज़्यादातर हिस्सा पानी में छिपा है।"
// The same plated what-if platform (match), from higher over the south-west, rolling on where the wall beat left it.
// "लोग": the crew at the main deck's rail lurch and grab it, a hard hat rolls away along the deck. "डोलते": in on the
// deck as it rolls like a boat from side to side, the cranes' booms swinging and the flare whipping. "पानी": the plating
// sinks back into the sea and the platform rights itself, the real open legs standing still; the camera dips to the
// waterline. "छिपा": the near sea is cut away and the camera goes under: the legs run on down into dark water, far longer
// than the part above, their bottom out of sight.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, HardHat, k01, KS, MD, motion, SeaWorld } from "./props";
import { Platform, seaT, type View } from "./shots";

const SHOVE: View = { pos: [-58, 24, 92], look: [4, 15, 0], fov: 44 };
const HIGH: View = { pos: [-66, 56, 100], look: [0, 24, 0], fov: 44 };
/** close enough to the crew at the south rail that they read as people grabbing it */
const DECK: View = { pos: [-14, 35, 33], look: [-3, 31, 15], fov: 44 };
const WATER: View = { pos: [18, 1.8, 44], look: [2, -3, 8], fov: 46 };
/** side-on to the cut: the short part above the water, the long legs below it down to the seabed */
const SIDE: View = { pos: [64, -8, 150], look: [2, -20, 0], fov: 48 };

const Rock: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const log = m.at("लोग", 6);
  const dolte = Math.max(m.at("डोलते", 34), log + 10);
  const paani = Math.max(m.at("पानी", 82), dolte + 16);
  const chhipa = Math.max(m.at("छिपा", 100), paani + 10);
  const pose = camPath(f, [
    KS(0, SHOVE.pos, SHOVE.look, SHOVE.fov),
    KS(Math.max(1, log - 6), HIGH.pos, HIGH.look, HIGH.fov, 18),
    KS(dolte, DECK.pos, DECK.look, DECK.fov, 22),
    KS(paani, WATER.pos, WATER.look, WATER.fov, 22),
    KS(chhipa - 4, SIDE.pos, SIDE.look, SIDE.fov, 22),
  ], 22, 0.0, p.beat.frames);
  // rolling like a boat from the wall beat's heel, harder from "डोलते", righted from "पानी"
  const settle = 1 - k01(f, paani - 2, 18);
  // (from the wall beat's last heel, so the match cut doesn't jump)
  const amp = 0.14 + 0.02 * k01(f, dolte - 4, 12);
  const roll = -amp * Math.cos((f / 44) * Math.PI * 2) * settle;
  const sway = Math.max(-1, Math.min(1, roll / 0.12));
  // "लोग": the hard hat comes loose and rolls with the deck
  const hat = 1.5 + 2.8 * (-roll / 0.14);
  return (
    <SeaWorld f={f} look={pose.look} shadowBox={pose.pos[1] < 3 ? 40 : 60}>
      <CamNow pose={pose} />
      <Platform f={f} t={t} wall={1 - k01(f, paani - 2, 16)} roll={roll} shift={0.8 * settle} sway={sway}
        cutSea={k01(f, paani + 4, 14)}
        slew={[1.9 + 0.45 * Math.sin(f * 0.15) * settle, -1.3 + 0.35 * Math.sin(f * 0.12 + 1) * settle]}
        deck={<HardHat at={[-6, MD, 13.5]} roll={hat} f={f} hit={log} />} />
    </SeaWorld>
  );
};
export default Rock;
