// Deck: "पहली चाल, छोटे पहियों वाले इन वैगनों का फ़र्श आम वैगन से नीचे है।"
// The stacked wagon rolls to a stop, seen whole; "पहियों": its two boxes lift off as ghosts and the camera drops to
// its bogie, the small wheels still turning; "वैगनों": a slide along the bare wagon at deck height; "फ़र्श": its low
// deck lights along the edge; "नीचे": an ordinary flat wagon rolls in on the line and buffers up against it, and at
// the joint its deck stands visibly higher, the step held by a yellow bar.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ContainerWagon, GapBar, wagonX } from "../../three/daylight/freight";
import { Cam, camAt, FR, HIGH_WIRE, k01, World } from "./props";

const HEAD = 30;

const Deck: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pahiye = m.at("पहियों", 42);
  const wagon = m.at("वैगनों", 69);
  const farsh = m.at("फ़र्श", 83);
  const neeche = m.at("नीचे", 117);
  const stop = wagonX(HEAD, 0);
  const wx = stop - 4 * (1 - k01(f, -20, 70));
  const lift = 1.6 * k01(f, pahiye - 6, 18);
  const joint = stop + FR.wagonLen / 2 + FR.gap / 2;
  const arrive = k01(f, neeche - 32, 28);
  const ox = stop + FR.wagonLen + FR.gap + 34 * (1 - arrive);
  const pose = camAt(f, [
    { at: 0, pos: [stop + 10, 4.4, 15.5], look: [stop + 0.5, 3.3, 0], fov: 50 },
    { at: pahiye, pos: [stop + 7.6, 1.7, 7.2], look: [stop + 4.6, 0.8, 0], fov: 46 },
    { at: wagon, pos: [stop + 2.5, 3.4, 9.5], look: [stop - 1.5, 1.7, 0], fov: 48 },
    { at: neeche - 24, pos: [joint + 1.2, 2.1, 7.2], look: [joint - 0.3, 1.25, 0], fov: 44 },
  ], 18);
  return (
    <World f={f + 420} look={pose.look} wire={HIGH_WIRE} thick={0.05} every={45}>
      <Cam pose={pose} />
      <ContainerWagon x={wx} roll={wx} seed="cw0" lift={lift} deckGlow={k01(f, farsh, 8)} />
      <ContainerWagon x={wx - FR.wagonLen - FR.gap} roll={wx} seed="cw1" />
      <Punch f={f} hit={neeche - 4} at={[joint, 0.2, 0]} amt={0.02}>
        <ContainerWagon x={ox} roll={ox} deck="high" boxes={0} seed="side" />
      </Punch>
      <GapBar x={joint} z={1.45} y0={FR.lowDeck} y1={FR.highDeck} k={k01(f, neeche, 10)} w={0.8} />
    </World>
  );
};
export default Deck;
