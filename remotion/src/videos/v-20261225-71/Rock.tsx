// Rock: "क्योंकि ये हाथी, ये पुल, ये पूरा मंदिर, एक ही पहाड़ है।"
// The same court, picking up on the chipped elephant (match). "क्योंकि": a glowing seam runs from the open scar on the
// trunk down the trunk and the leg into the floor: the elephant and the ground are one stone; "हाथी": the elephant
// glows the warm colour of raw rock, the gap on its trunk still dark; "पुल": the camera rises to the stone bridge from
// the gateway and the glow runs on along its deck, then along the next one, no seam, no joint; "मंदिर": up the temple's
// wall the glow climbs to the tower; "पहाड़": pulled out wide, the temple, the pit's walls and the hill above glow as
// one piece of rock.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Chip, GhostCopy, GlowPath, K, Kailasa, KailasaScale, KailasaWorld, KAILASA, k01, motion, Scar } from "./props";
import { BLOW, BLOW_N, CHIP_REST, ele, ELE_MED, HILL_WIDE, SCAR_CLOSE } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const [EX, , EZ] = KAILASA.elephant;
const ORIGIN: V3 = BLOW;
/** the seam from the scar down the trunk to its tip, over the pedestal's edge and on across the floor */
const TIP = ele(0, 0.07, 1.07);
const SEAM: V3[] = [BLOW, [TIP[0], TIP[1] + 0.05, TIP[2] - 0.2], [BLOW[0] + 0.3, 0.92, BLOW[2] - 0.5], [BLOW[0] + 0.2, 0.03, BLOW[2] - 1.2], [BLOW[0] - 2.5, 0.03, BLOW[2] - 2.8]];
/** the two bridges' decks: gateway to Nandi mandapa, Nandi mandapa to the main temple */
const DECK = KAILASA.bridgeGate[1] + 0.15;
const BRIDGE1: V3[] = [[-40.6, DECK, 0], [-36.7, DECK, 0], [-32.8, DECK, 0]];
const BRIDGE2: V3[] = [[-23.2, DECK, 0], [-20.3, DECK, 0], [-17.4, DECK, 0]];

const Rock: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kyonki = m.at("क्योंकि", 3);
  const hathi = Math.max(m.at("हाथी", 19), kyonki + 8);
  const pul = Math.max(m.at("पुल", 35), hathi + 10);
  const mandir = Math.max(m.at("मंदिर", 59), pul + 12);
  const pahad = Math.max(m.at("पहाड़", 83), mandir + 12);
  // picking up where the hook left the camera (close on the scar), out to the whole elephant, then up the north side
  // of the court (clear of the Nandi mandapa) to the gateway bridge, the tower, and out over the hill
  const pose = camPath(f, [
    K(0, SCAR_CLOSE.pos, SCAR_CLOSE.look, SCAR_CLOSE.fov),
    K(hathi - 3, ELE_MED.pos, ELE_MED.look, ELE_MED.fov, 16),
    K(pul - 5, [-34, 24, 21], [-33, 6, 0], 46, 18),
    K(mandir - 4, [-14, 30, 19], [14, 20, 0], 46, 20),
    K(pahad - 4, HILL_WIDE.pos, HILL_WIDE.look, HILL_WIDE.fov, 20),
  ], 22, 0.02, p.beat.frames);
  // the glow spreading out from the elephant through one rock: the elephant, the bridges, the temple, the hill
  const radius = 0.5 + 6 * k01(f, hathi - 3, 14) + 18 * k01(f, pul - 2, 18) + 42 * k01(f, mandir - 2, 22) + 110 * k01(f, pahad - 2, 18);
  const glow = k01(f, kyonki, 8);
  return (
    <KailasaWorld f={f} look={pose.look} focus={pose.look} shadowBox={pose.pos[1] > 8 ? 26 : 5}>
      <CamNow pose={pose} />
      <KailasaScale>
        <Kailasa trench={1} carve={1} />
        <GhostCopy opacity={0.5 * k01(f, hathi - 4, 6)} add origin={ORIGIN} radius={radius} edge={2.5} front={1.0} fill={0.1} inside={0.1} color="#ff9a3a" f={f} hit={pahad}>
          <Kailasa trench={1} carve={1} />
        </GhostCopy>
        <GlowPath pts={SEAM} k={k01(f, kyonki, 14)} r={0.025} color="#ffa030" f={f} hit={hathi} />
        <GlowPath pts={BRIDGE1} k={k01(f, pul - 1, 14)} r={0.35} color="#ffc070" f={f} hit={pul + 12} />
        <GlowPath pts={BRIDGE2} k={k01(f, pul + 9, 12)} r={0.35} color="#ffc070" f={f} hit={mandir} />
        {/* the gap stays open: the scar dark against the glowing stone, the chip still on the floor */}
        <Scar at={BLOW} normal={BLOW_N} s={0.2} k={1} f={f} hit={hathi} />
        <Chip at={CHIP_REST} rot={[0.4, 0.9, 0.2]} s={0.16} />
      </KailasaScale>
    </KailasaWorld>
  );
};
export default Rock;
