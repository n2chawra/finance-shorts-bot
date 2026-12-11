// Beach: "And at Ryde there's no harbour: it drives straight up the beach, with more than {fact3} passengers carried."
// The beach at Ryde (medium), the craft already running in. "Ryde": it nears the shore; "harbour": a ghost harbour
// wall rises in red and fades; "drives": it leaves the water and climbs the sand; "straight": sand and spray blow
// out; "beach" (wide on the pad and terminal): it settles on the pad; "more": the waiting passengers step forward;
// "passengers": the counter on the terminal counts up; "carried": they walk out to the craft.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Beach as Shore, Camera3D, Crowd3D, FigLabel3D, Focus, HOVER, Sea, Stage3D, TECH, TerminalBoard } from "../../three/index";
import { camKeys, Craft, DUSK, k01, RecTag } from "./props";

const SLOPE = 0.06;
const groundY = (x: number) => Math.max(0, (x - HOVER.shore) * SLOPE + 0.05);

const Beach: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { pax?: string } }).fig ?? {};
  const harbour = m.at("harbour", 16);
  const drives = m.at("drives", 30);
  const straight = m.at("straight", 38);
  const beach = m.at("beach", 50);
  const more = m.at("more", 80);
  const pax = m.at("passengers", 90);
  const carried = m.at("carried", 110);
  const runIn = k01(f, 0, Math.max(20, beach + 6), (t) => t);
  const x = 5.5 + 6.4 * runIn;
  const settle = k01(f, beach + 10, 16);
  const wall = k01(f, harbour, 6) * (1 - k01(f, harbour + 22, 10));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} bloom={0.6} dof={1} blur={1} light={0.85} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1122-beach" />
        <Focus at={[x, 0.8, 0]} range={5} />
        <directionalLight position={[4, 7, 8]} intensity={1.4} color="#ffd9b0" />
        <Sea t={f} chop={0.45} gloss={0.35} />
        <Shore lights={0.9} />
        {wall > 0.02 && (
          <group position={[HOVER.shore + 0.5, 0, 0]}>
            <mesh position={[0, 0.8 * wall, 0]}><boxGeometry args={[0.5, 1.6 * wall, 7]} /><meshBasicMaterial color="#ff5a5a" transparent opacity={0.45 * wall} depthWrite={false} /></mesh>
            <mesh position={[0, 1.6 * wall + 0.02, 0]}><boxGeometry args={[0.52, 0.04, 7]} /><meshBasicMaterial color="#ff8080" toneMapped={false} transparent opacity={wall} /></mesh>
          </group>
        )}
        <Craft f={f} hit={[drives, beach]} pos={[x, groundY(x), 0]} lift={1 - 0.75 * settle} fan={f * 1.1 * (1 - settle)} props={f * 1.1 * (1 - settle)} spray={f >= straight ? 1 - settle : 0.7} air={1 - settle} bob={false} />
        <group position={[14.2 + 0.5 * k01(f, more, 20) - 1.4 * k01(f, carried, 30), groundY(14) + 0.02, 1.4]}>
          <Crowd3D count={10} area={[1.4, 0.8]} height={0.5} seed="ryde-pax" mood="stand" />
        </group>
        <TerminalBoard position={[16.5, 1.55, 0.08]} w={1.9} h={0.9} lit={k01(f, pax, 6)} />
        {fig.pax && <FigLabel3D fig={fig.pax} caption="passengers" at={[16.5, 1.6, 0.2]} start={pax} count={20} px={104} color={TECH.amber} plate={false} />}
      </Stage3D>
    </Freeze>
  );
};
export default Beach;
