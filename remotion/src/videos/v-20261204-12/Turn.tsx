// "So will it ever stop? One model says that in {ahead} million years, it stops and starts to close." A stop sign plants
// on the ridge; a MODEL tag drops by the counter; the counter runs forward to the figure; the arrows freeze and the ridge
// goes dark; then the arrows flip and point toward each other.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Tag, View, countText, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Arrow, At, Counter, PlateMap, RED, SEA, Sign } from "./props";

type Params = { fig?: { ahead?: string } };

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ahead = (p.beat.params as Params).fig?.ahead ?? "";
  const ev = m.at("ever", 4), st = m.at("stop", 8), mo = m.at("model", 20), sa = m.at("says", 26), ye = m.at("years", 56), sp = m.at("stops", 66), cl = m.at("close", 86);
  const atl = m.at("atlantic", 8), on = m.at("one", 16), mil = m.at("million", 50), ss = m.at("starts", 78), th = m.at("that", 32);
  const flip = m.t >= ss;
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
        <PlateMap cam={{ center: [-36, 36 + m.lerp([0, m.end], [0, -4])], scale: m.lerp([th, th + 20], [620, 680]) + m.lerp([sp, sp + 12], [0, 60]) }} s={{}}>
          <MapLabel at={[-50, 24]} text="ATLANTIC" size={56} k={1 + 0.2 * m.pulse(ev + 4, 8) + 0.2 * m.pulse(atl + 4, 8)} />
          <Arrow at={flip ? [-14, 46] : [-60, 44]} deg={180} k={flip ? 0.5 + 0.5 * m.lerp([ss, cl], [0, 1]) : 1} len={m.t >= sp && !flip ? 120 : 170} color={m.t >= sp && !flip ? "#9a9a9a" : undefined} />
          <Arrow at={flip ? [-60, 44] : [-14, 46]} deg={0} k={flip ? 0.5 + 0.5 * m.lerp([ss, cl], [0, 1]) : 1} len={m.t >= sp && !flip ? 120 : 170} color={m.t >= sp && !flip ? "#9a9a9a" : undefined} />
          <At ll={[-38, 28]}>{(x, y) => <Sign x={x + 10 * m.pulse(on + 4, 6)} y={y} text="STOP" k={m.pop(st)} w={240} size={64} bg={RED} fg="#ffffff" />}</At>
        </PlateMap>
      </View>
      <Counter value={m.t >= sa ? countText(ahead, m.lerp([sa, ye + 6], [0, 1])) : "TODAY"} label="MILLION YEARS FROM NOW" k={1 - 0.12 * m.pulse(mil + 3, 6)} />
      <Tag x={700} y={540} w={220} h={80} text="MODEL" size={48} bg="#ffffff" rot={6} k={m.pop(mo)} />
    </Stage>
  );
};
export default Turn;
