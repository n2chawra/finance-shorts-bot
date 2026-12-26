// Station: "सामने की ट्रेन? इंजन उसे देख नहीं सकता, स्टेशन का कवच देखता है:"
// Cut to low in the fog by the line. "सामने": the camera rises out of the fog, high over the line: the far train's
// headlight far up the same rails, the near train far down them, a wall of white between. "इंजन": the near engine's
// headlight reaches forward along the rails and dies into the white long before the far train. "स्टेशन": the camera
// swings down onto the small wayside station between them, its lattice radio tower over the Kavach room. "कवच": the
// room's near wall turns see-through and the station Kavach racks light up, module by module.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, FOG, FogLamp, k01, KavachWorld, motion, RACKS_AT } from "./props";
import { headA, K, Line, rel, stPt } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const Station: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const saamne = m.at("सामने", 2);
  const engine = Math.max(m.at("इंजन", 30), saamne + 14);
  const station = Math.max(m.at("स्टेशन", 70), engine + 16);
  const kavach = Math.max(m.at("कवच", 92), station + 12);
  const a = -150 + 0.4 * f;
  const b = 150 - 0.4 * f;
  const pose = camPath(f, [
    K(0, [-34, 4.5, 26], [-10, 3.5, 0], 50),
    // "सामने": up and back over the near train: it runs along the bottom of the frame, the line ahead vanishing into
    // the white, the far train only a glow up the same rails
    K(saamne, rel(a, [-26, 12, 5]), rel(a, [70, 0, -0.5]), 40, 30),
    K(engine + 6, rel(a, [-21, 9, 4]), rel(a, [80, 1.2, -0.5]), 38, 30),
    // "स्टेशन": across the line from the station: the building, the Kavach room and the lattice tower over them
    K(station, stPt([3, 5, 25]), stPt([9, 8.5, -2]), 54, 14),
    // "कवच": in toward the room: its near wall turns see-through and the racks light up, the tower sending
    K(kavach, stPt([5.5, 3.8, 15.5]), stPt([6.8, 2.6, -2.5]), 46, 22),
  ], 22, 0, p.beat.frames);
  // the fog range follows the camera: thick at the line, thinner from high up
  const hi = Math.min(1, Math.max(0, (pose.pos[1] - 6) / 60));
  const fog = { near: FOG.line.near + (FOG.high.near - FOG.line.near) * hi, far: FOG.line.far + (FOG.high.far - FOG.line.far) * hi };
  const ha = headA(a);
  // "इंजन": A's beam pushes ahead along the rails as a run of glows, each dimmer, dying into the white
  const reach = k01(f, engine - 2, 26);
  const die = k01(f, engine + 26, 24);
  const beam = Array.from({ length: 7 }, (_, i) => {
    const u = (i + 1) / 7;
    const k = Math.min(1, Math.max(0, reach * 7 - i)) * (1 - u * 0.85) * (1 - die * (0.4 + 0.6 * u));
    return { at: [ha[0] + 6 + u * 70, ha[1] - 1.2 - u * 1.4, 0] as V3, k, s: 5 + u * 9 };
  });
  return (
    <KavachWorld f={f} look={pose.look} fog={fog} shadowBox={pose.pos[1] > 40 ? 60 : 16}>
      <CamNow pose={pose} />
      <Line f={f} a={{ x: a, beam: 1, lamp: 1, lampS: 7 }} b={{ x: b, beam: 1, lamp: 1, lampS: 16 }}
        station={{ roomOpen: k01(f, kavach - 4, 14), racks: k01(f, kavach + 2, 18), waves: k01(f, station + 4, 12) }} sigHalo={0.5}>
        {/* "कवच": the Kavach room wakes: its racks glow through the opened wall */}
        <FogLamp id="room" at={stPt([RACKS_AT[0], RACKS_AT[1] + 0.2, RACKS_AT[2] + 0.6])} k={0.75 * k01(f, kavach, 10)} s={3.4} color="#5fe0ff" flare={0} f={f} hit={kavach} xray />
        {beam.map((g, i) => <FogLamp key={i} id={`beam${i}`} at={g.at} k={0.7 * g.k} s={g.s} color="#fff0c8" flare={0} f={f} hit={engine + i * 3} />)}
      </Line>
    </KavachWorld>
  );
};
export default Station;
