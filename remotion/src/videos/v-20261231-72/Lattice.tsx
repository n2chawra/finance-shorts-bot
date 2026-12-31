// Lattice: "असल में टांगें खुली जाली हैं, लहर बीच से निकल जाती है।"
// Cut to the real platform, low over the swell just off its east end, looking west through the jacket out to the open
// sea. "टांगें": the camera slides in between the legs at the same size. "जाली": close among the X-braces and tubes, mostly
// open water and sky between thin steel; a breaking crest is already coming at them from the west. "बीच": it rolls in and
// passes between the braces, spray bursting off each leg it touches. "निकल": wide from the south: it comes out of the east
// side almost whole, the legs only splashed, the deck above never moving.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, KS, motion, SeaWorld, WaterBurst } from "./props";
import { Platform, seaT, type View } from "./shots";

const OFF: View = { pos: [36, 5.6, 5], look: [-30, 2, 0], fov: 46 };
const INSIDE: View = { pos: [13, 5.6, 2], look: [-30, 2.5, 0], fov: 46 };
const BRACES: View = { pos: [4, 5.4, 4.5], look: [-7, 4.2, -2], fov: 46 };
const OUT: View = { pos: [46, 16, 90], look: [4, 1, 0], fov: 46 };

const Lattice: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const taangen = m.at("टांगें", 12);
  const jaali = Math.max(m.at("जाली", 40), taangen + 10);
  const beech = Math.max(m.at("बीच", 66), jaali + 10);
  const nikal = Math.max(m.at("निकल", 80), beech + 8);
  const pose = camPath(f, [
    KS(0, OFF.pos, OFF.look, OFF.fov),
    KS(taangen, INSIDE.pos, INSIDE.look, INSIDE.fov, 24),
    KS(jaali, BRACES.pos, BRACES.look, BRACES.fov, 20),
    KS(nikal, OUT.pos, OUT.look, OUT.fov, 14),
  ], 22, 0.0, p.beat.frames);
  // the crest: at the west legs on "जाली", between the braces on "बीच", out past the east legs soon after "निकल"
  // (half again its swell speed, so it clears the frame inside the line; it stays under the camera's height)
  return (
    <SeaWorld f={f} look={pose.look} shadowBox={pose.pos[2] > 60 ? 60 : 24}>
      <CamNow pose={pose} />
      <Platform f={f} t={t} hit={jaali} speed={14} wave={0.9}>
        {/* spray bursts off each column of legs the moment the crest reaches it, then it runs on through */}
        {[-19.2, -6, 6, 19.2].map((x, i) => {
          const at = jaali + Math.round(((x + 21) / 14) * p.fps);
          return f >= at && [11.2, -11.2, 0].map((z, j) => (
            <WaterBurst key={`${i}${j}`} at={[x - 0.6, 0.8, z]} t={(f - at) / p.fps} size={j === 2 ? 5 : 8 - i} dir={[0.8, 1, 0]} seed={60 + i * 3 + j} count={j === 2 ? 160 : 280} mist={0.1} murk={0.12} />
          ));
        })}
      </Platform>
    </SeaWorld>
  );
};
export default Lattice;
