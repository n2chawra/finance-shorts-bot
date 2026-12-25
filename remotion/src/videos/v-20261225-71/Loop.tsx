// Loop: "और {fact2} बाय {fact3} मीटर का ये आँगन भी कभी पहाड़ था। आप होते, तो पहली चोट कहाँ मारते?"
// The same pit (match), rising over the court as the last of the ghost hill thins away on "और". "मीटर": a yellow tape
// runs out along the court floor's whole length; "आँगन": a second runs across its width, and each figure lands on a
// painted board beside its tape (from params.fig); "पहाड़": the court fills back up with ghost rock to the old hilltop; "पहली": the camera dives back down to
// the elephant, the ghost drops away and the real rough rock rises round its legs again, a carver kneeling with his
// chisel rising toward the trunk; "चोट": it stops a finger's width from the trunk, the chips of a blow hanging in the
// air: the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Carver, K, KAILASA, Kailasa, KailasaScale, KailasaWorld, k01, motion, Plate, SourceLine, Tape, ChipBurst } from "./props";
import { COURT_TOP, ELE_MED, FLASH, FLASH_CARVE, FLASH_FEET, FLASH_LEVEL, GhostHill, NORTH, STOP, WIDE } from "./shots";

type Params = { fig?: { len?: string; wid?: string } };
const [EX0, , EZ0] = KAILASA.elephant;

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const fig = (p.beat.params as Params).fig ?? {};
  const aur = m.at("और", 3);
  const meter = Math.max(m.at("मीटर", 35), aur + 10);
  const aangan = Math.max(m.at("आँगन", 59), meter + 10);
  const pahad = Math.max(m.at("पहाड़", 83), aangan + 12);
  const pahli = Math.max(m.at("पहली", 123), pahad + 16);
  const chot = Math.max(m.at("चोट", 131), pahli + 6);
  // the figures are spoken between "और" and "मीटर": each tape runs out and its board lands as its figure is said
  const lenAt = Math.round(aur + 0.25 * (meter - aur)), widAt = Math.round(aur + 0.7 * (meter - aur));
  // the dive back to the first frame gets at least 20 frames
  const dive = Math.min(pahli - 6, end - 30);
  const pose = camPath(f, [
    K(0, WIDE.pos, WIDE.look, WIDE.fov),
    K(aur, COURT_TOP.pos, COURT_TOP.look, COURT_TOP.fov, 26),
    K(pahad, [-60, 100, -92], [2, 8, 0], 48, 22),
    // down over the elephant (never through the Nandi mandapa), then in to the first frame
    K(dive - 12, [-24, 30, 9], [EX0, 3, EZ0], 46, 14),
    K(dive, ELE_MED.pos, ELE_MED.look, ELE_MED.fov, 14),
    K(chot, FLASH.pos, FLASH.look, FLASH.fov, Math.max(10, end - chot - 4)),
  ], 22, 0.02, end);
  // the ghost hill: the payoff's last thins away, then fills the court again on "पहाड़", then drops for the real rock
  const ghost = 0.2 * (1 - k01(f, aur, 14)) + 0.36 * k01(f, pahad - 2, 10) * (1 - k01(f, pahli - 2, 14));
  const fill = f < pahad - 2 ? 1 : k01(f, pahad - 2, 26) * (1 - 0.9 * k01(f, pahli - 2, 14));
  const carve = 1 - (1 - FLASH_CARVE) * k01(f, pahli - 4, 16);
  const tapes = 1 - k01(f, dive, 10);
  const rise = k01(f, pahli - 4, chot - pahli + 4);
  return (
    <KailasaWorld f={f} look={pose.look} focus={pose.look} shadowBox={pose.pos[1] > 6 ? 26 : 3} overlay={<SourceLine p={p} />}>
      <CamNow pose={pose} />
      <KailasaScale>
        <Kailasa trench={1} carve={carve} />
        <GhostHill opacity={ghost} fill={Math.max(0.02, fill)} f={f} hit={pahad} />
        {tapes > 0.01 && (
          <group>
            {/* the length along the open north side of the court (the south cliff hides the south side from above) */}
            <Tape a={[-40, 0, 20.2]} b={[40, 0, 20.2]} k={k01(f, lenAt - 6, 16) * tapes} w={1.1} f={f} hit={meter} />
            <Tape a={[39.2, 0, 22]} b={[39.2, 0, -22]} k={k01(f, widAt - 6, 12) * tapes} w={1.1} f={f} hit={aangan} />
            <Plate at={[-6, 2, 19.3]} text={`${fig.len ?? ""} मीटर`} w={17} ry={Math.PI} rx={-1.2} f={f} hit={lenAt + 4} out={dive} punch={meter} bg="#f4d24a" />
            <Plate at={[36.4, 2.2, -2]} text={`${fig.wid ?? ""} मीटर`} w={11.5} ry={Math.PI} rx={-1.2} f={f} hit={widAt + 4} out={dive} punch={aangan} bg="#f4d24a" />
          </group>
        )}
        {/* back to the first frame: the carver kneels on the rock again, the chisel rising to a finger from the trunk */}
        {f >= pahli - 4 && (
          <group>
            <Carver feet={FLASH_FEET} yaw={NORTH} tip={STOP} gap={0.02 + 0.45 * (1 - rise)} swing={1.25 * rise + 0.2 * (1 - rise)} crouch={0.95} tilt={-0.1 - 0.5 * (1 - rise)} shirt="#ece3cf" cloth="#b8452a" />
            <ChipBurst f={f} at={STOP} hits={[chot - 1]} n={22} dir={[0.4, 0.7, -1]} spread={0.8} speed={3.4} floor={FLASH_LEVEL} freeze={chot} slow={0.05} size={0.07} seed="fl" />
          </group>
        )}
      </KailasaScale>
    </KailasaWorld>
  );
};
export default Loop;
