// Refuse: "चोर नई SIM डालता है, पर ब्लॉक फ़ोन कहीं नहीं चलता।"
// The thief's room under a bare bulb: "चोर": he tears open a new SIM packet; "SIM": the SIM slides into the phone's
// tray and the screen lights; "ब्लॉक": the phone's bead flies out of the window toward the tower, comes back red;
// "नहीं": the signal bars cross out, NO SERVICE.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bead, Phone, ROOM, SimCard } from "../../three/daylight/imei";
import type { V3 } from "../../three/daylight/stage";
import { arc, camAt, k01, lerp3, Room } from "./props";

const Refuse: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const thief = m.at("चोर", 2);
  const sim = m.at("SIM", 18);
  const block = m.at("ब्लॉक", 40);
  const no = m.at("नहीं", 62);
  const phoneAt: V3 = [ROOM.phone[0] + 0.05, ROOM.phone[1] + 0.006, ROOM.phone[2]];
  const tear = k01(f, thief, 10);
  const slide = k01(f, sim, 12);
  const simFrom: V3 = [ROOM.packet[0] + 0.01, ROOM.packet[1] + 0.01, ROOM.packet[2]];
  const trayAt: V3 = [phoneAt[0] + 0.065, phoneAt[1] + 0.006, phoneAt[2] - 0.045];
  const out = k01(f, block, 16);
  const back = k01(f, block + 18, 14);
  const win: V3 = [ROOM.window[0], ROOM.window[1], ROOM.window[2] + 0.05];
  const beadAt = back > 0 ? lerp3(win, phoneAt, back) : arc(phoneAt, win, out, 0.3);
  const pose = camAt(f, [
    { at: 0, pos: [0.45, 1.25, 0.75], look: [-0.08, 0.74, 0.05], fov: 38 },
    { at: sim, pos: [0.22, 0.98, 0.32], look: [phoneAt[0], phoneAt[1], phoneAt[2]], fov: 34 },
    { at: block + 5, pos: [-0.6, 1.5, 1.6], look: [0.4, 1.05, -0.5], fov: 44 },
    { at: no, pos: [0.25, 1.05, 0.4], look: [phoneAt[0], phoneAt[1], phoneAt[2]], fov: 34 },
  ], 18);
  return (
    <Room f={f} pose={pose} tear={tear} focus={f >= no ? phoneAt : null}>
      <Punch f={f} hit={no} at={phoneAt} amt={0.12}><Phone at={phoneAt} rot={[-Math.PI / 2, 0, 0]} tray={f < sim ? 1 : 1 - slide} sim={f >= sim + 12 || slide > 0 ? "#e8343f" : null}
        screen={f >= sim + 10 ? 1 : 0.15} mode={f >= no ? "nosignal" : "home"} modeK={k01(f, no, 8)} /></Punch>
      {f >= thief + 8 && f < sim + 1 && <SimCard at={lerp3(simFrom, [simFrom[0], simFrom[1] + 0.05, simFrom[2]], k01(f, thief + 8, 8))} rot={[-Math.PI / 2, 0, 0.3]} color="#e8343f" s={2} />}
      {f >= sim && slide < 1 && <SimCard at={lerp3([simFrom[0], simFrom[1] + 0.05, simFrom[2]], trayAt, slide)} rot={[-Math.PI / 2, 0, 0]} color="#e8343f" s={2 - slide} />}
      {f >= block && back < 1 && <Bead at={beadAt} r={back > 0 ? 0.05 - 0.035 * back : 0.012 + 0.04 * out} color={back > 0 ? "#ff4040" : "#7ff3ff"} />}
    </Room>
  );
};
export default Refuse;
