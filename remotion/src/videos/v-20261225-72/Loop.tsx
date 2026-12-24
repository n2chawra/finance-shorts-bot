// Loop: "इसीलिए {fact2} मीटर के आर्च के नीचे, आज भी कोई खंभा नहीं।"
// The gorge again, the stays and the crane gone. "इसीलिए": the deck and its steel trestles go up on the closed arch from
// both ends while the camera comes down to the river bank far downstream, low over the water, the whole arch overhead
// and a site board on the bank with the arch's span (from params.fig). "आर्च": the deck's last girder closes at mid-span
// over the crown, sparks as its splices are bolted. "नीचे": one long rise up the river toward the crown, the empty water
// under the arch below. "खंभा": a ghost pillar flickers up from the river to the crown and sinks away on "नहीं": there is
// none. The rise ends close on the crown, the first frame's gap now closed, its keystone glowing gold: the hook's view.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ArchStones, BoltSparks, CamNow, camPath, CH, ChenabWorld, GhostPillar, k01, KC, motion, onGround, SiteBoard } from "./props";
import { faceCam, FLASH, Gorge, type View } from "./shots";

type Params = { fig?: { span?: string } };

const FROM: View = { pos: [0, 300, 1300], look: [0, 250, 0], fov: 46 };
/** low over the river far downstream: the whole arch overhead, the bank and its board in the front */
const BANK: View = { pos: [-8, 10, 1000], look: [0, 230, 0], fov: 50 };
/** halfway up the river: the empty air from the water up to the crown */
const MID: View = { pos: [16, 170, 520], look: [0, 190, 0], fov: 50 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const fig = (p.beat.params as Params).fig ?? {};
  const isiliye = m.at("इसीलिए", 15);
  const aarch = Math.max(m.at("आर्च", 64), isiliye + 20);
  const neeche = Math.max(m.at("नीचे", 74), aarch + 6);
  const koi = Math.max(m.at("कोई", 88), neeche + 8);
  const khamba = Math.max(m.at("खंभा", 94), koi + 4);
  const nahin = Math.max(m.at("नहीं", 103), khamba + 6);
  const pose = camPath(f, [
    KC(0, FROM.pos, FROM.look, FROM.fov),
    KC(Math.max(1, isiliye - 10), BANK.pos, BANK.look, BANK.fov, 32),
    // one long rise from the bank to the crown: the empty river under the arch passing below
    KC(neeche - 4, MID.pos, MID.look, MID.fov, Math.max(16, khamba - neeche + 6)),
    KC(nahin, FLASH.pos, FLASH.look, FLASH.fov, Math.max(14, end - nahin + 1)),
  ], 22, 0.0, end);
  // the two deck runs meet at mid-span on "आर्च"
  const deck = k01(f, 0, Math.max(12, aarch));
  const board = onGround(-14, 962, 5.4);
  return (
    <ChenabWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 8 && pose.pos[2] < 2 ? 2.5 : 18}>
      <CamNow pose={pose} />
      <Gorge f={f} bridge={{ grow: 1, close: 1, stays: 0, deck, jack: 0 }} crane={null}>
        {[-1, 1].map((r) => <BoltSparks key={r} at={[0, CH.top - 2, r * 6.9]} f={f} hit={aarch} len={30} s={12} />)}
        {/* "खंभा": the pillar the eye still looks for, up from the river to the crown, and gone on "नहीं" */}
        <GhostPillar at={[0, 0, 0]} h={338 * Math.max(0.04, k01(f, koi, 12))} r={12} k={k01(f, koi, 4)} gone={k01(f, nahin + 3, 12)} f={f} />
        {/* as the camera reaches the crown, its keystone glows in its place: the first frame's gap, closed */}
        <ArchStones k={0} f={f} keystone={k01(f, nahin + 2, 10) * (1 - k01(f, end - 6, 6))} hit={nahin + 10} />
        <SiteBoard at={board} label="आर्च" text={`${fig.span ?? ""} मीटर`} k={k01(f, Math.max(isiliye + 14, m.at("मीटर", 44) - 10), 10)} yaw={faceCam(board, pose.pos)} w={8} />
      </Gorge>
    </ChenabWorld>
  );
};
export default Loop;
