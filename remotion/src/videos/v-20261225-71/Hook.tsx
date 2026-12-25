// Hook: "एक ग़लत चोट, और कैलाश मंदिर का ये हाथी कभी वापस नहीं जुड़ता।"
// Frame 0 is the flash from beat 'left': close on the stone elephant half out of the raw basalt, a carver's chisel
// stopped a finger from its trunk, the chips of the last blow hanging in the air, the camera already pushing in. On
// "ग़लत" a cut (a white flash) into the finished court in the morning sun: a carver at the same elephant raises his
// mallet; "चोट": the blow lands low on the trunk and a chip flies off it, a spray of grit with it, and lands on the floor;
// "कैलाश": the camera pulls back and up over the whole temple standing in its pit of rock; "हाथी": down again, medium on
// the chipped elephant, the light scar on its trunk and the chip lying on the floor; "वापस": close, the chip lifts off
// the floor toward the trunk, stops short, trembles and drops back: the gap stays open.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Carver, Chip, ChipBurst, CutFlash, K, Kailasa, KailasaScale, KailasaWorld, k01, motion, Puff, Scar, swingAt } from "./props";
import { BLOW, BLOW_N, CARVER_FEET, CHIP_REST, FLASH, FLASH_CARVE, FlashWork, lerp3, NEAR, NORTH, SCAR_CLOSE, SCAR_MED, STOP, UP_HIGH } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const galat = m.at("ग़लत", 22);
  const chot = Math.max(m.at("चोट", 32), galat + 8);
  const kailash = Math.max(m.at("कैलाश", 52), chot + 12);
  const hathi = Math.max(m.at("हाथी", 91), kailash + 20);
  const vapas = Math.max(m.at("वापस", 110), hathi + 10);
  const cut = galat - 1;

  if (f < cut) {
    // the flash: the carving at its later state, the camera already moving in, the chips drifting in a held moment
    const pose = camPath(f, [K(0, FLASH.pos, FLASH.look, FLASH.fov), K(1, lerp3(FLASH.pos, FLASH.look, 0.12), FLASH.look, FLASH.fov - 2, cut + 6)], 22, 0.02, cut);
    return (
      <KailasaWorld f={f} look={pose.look} shadowBox={3} focus={pose.look}>
        <CamNow pose={pose} />
        <KailasaScale>
          <Kailasa trench={1} carve={FLASH_CARVE} />
          <FlashWork f={f} hit={-6} freeze={-3} />
          <Puff f={f + 10} at={STOP} hit={4} size={0.5} col="#c9bca4" />
        </KailasaScale>
      </KailasaWorld>
    );
  }

  const pose = camPath(f, [
    K(cut, NEAR.pos, NEAR.look, NEAR.fov),
    K(chot - 2, lerp3(NEAR.pos, NEAR.look, 0.1), NEAR.look, NEAR.fov, 10),
    // straight up over the elephant (never through the Nandi mandapa), the whole temple in its pit; straight back down
    K(kailash - 6, UP_HIGH.pos, UP_HIGH.look, UP_HIGH.fov, 18),
    K(hathi - 1, SCAR_MED.pos, SCAR_MED.look, SCAR_MED.fov, 16),
    K(vapas + 4, SCAR_CLOSE.pos, SCAR_CLOSE.look, SCAR_CLOSE.fov, 24),
  ], 22, 0.02, p.beat.frames);
  const high = pose.pos[1] > 4;
  // the blow: the mallet comes down on "चोट"; then the carver draws the chisel back and lowers the mallet
  const swing = f < chot + 4 ? swingAt(f, chot) : 0.25 * k01(f, chot + 4, 12);
  const gap = 0.3 * k01(f, chot + 8, 14);
  // the big chip: off the trunk on the blow, a short arc to the floor; on "वापस" it lifts toward the trunk, stops short,
  // trembles and falls back
  const fly = k01(f, chot, 14);
  const arc = Math.sin(Math.min(1, (f - chot) / 14) * Math.PI) * 0.5;
  let chip: V3 = f < chot ? BLOW : lerp3(BLOW, CHIP_REST, fly);
  if (f >= chot) chip = [chip[0], chip[1] + (f < chot + 14 ? arc : 0), chip[2]];
  const up = k01(f, vapas - 2, 14) * (1 - k01(f, vapas + 18, 9));
  if (up > 0) {
    const toward = lerp3(CHIP_REST, [BLOW[0] + 0.12, BLOW[1] - 0.15, BLOW[2] - 0.35], up * 0.82);
    const tremble = up > 0.75 ? 0.025 * Math.sin(f * 2.1) : 0;
    chip = [toward[0] + tremble, toward[1] + tremble * 0.6, toward[2]];
  }
  // after the blow the carver steps back from the trunk (two short steps, a bob each), out of the close
  const back = k01(f, hathi - 2, 16);
  const feetNow: V3 = [CARVER_FEET[0] - 0.6 * back, 0.03 * Math.abs(Math.sin(back * Math.PI * 2)), CARVER_FEET[2] - 0.9 * back];
  return (
    <KailasaWorld f={f} look={pose.look} shadowBox={high ? 24 : 4} overlay={<CutFlash f={f} at={cut} />} focus={pose.look}>
      <CamNow pose={pose} />
      <KailasaScale>
        <Kailasa trench={1} carve={1} />
        <Carver feet={feetNow} yaw={NORTH} tip={[BLOW[0] - 0.6 * back, BLOW[1] - 0.25 * back, BLOW[2] - 0.9 * back]} gap={gap} swing={swing} crouch={0.15} tilt={0.05} shirt="#e6dcc4" cloth="#b23b2a" />
        <ChipBurst f={f} at={BLOW} hits={[chot]} n={18} dir={[0.3, 0.5, -1]} spread={0.9} speed={2.8} floor={0} size={0.04} seed="hk" />
        <Puff f={f} at={BLOW} hit={chot} size={0.45} />
        <Scar at={BLOW} normal={BLOW_N} s={0.2} k={f >= chot ? 1 : 0} f={f} hit={vapas + 10} />
        {f >= chot && <Chip at={chip} rot={[f >= chot ? (f - chot) * 0.3 * (1 - fly) + 0.4 : 0.4, 0.9, 0.2]} s={0.16} glow={0.35 * up} />}
      </KailasaScale>
    </KailasaWorld>
  );
};
export default Hook;
