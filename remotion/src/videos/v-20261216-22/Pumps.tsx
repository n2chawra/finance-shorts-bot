// Pumps (turn): "So with no tail, how does it lift its nose? The flight engineer moves the weight. Pumps in the front
// tanks push fuel down the belly into a tank in the tail."
// The hero view: "tail": where a normal jet's tailplane would be, a red ghost one blinks with NO TAILPLANE and is gone; "nose": the nose
// sags under a red arc. Cut on "engineer" (with a flash) to the flight engineer's fuel panel, the whole panel in frame:
// the transfer switch flips, and on "weight" the balance needle swings aft. Cut on "Pumps" back to the hero view with
// the skin see-through: the front tanks and their pumps light; "front": the tanks start to drain; the fuel races down
// the belly; "tail": the tail tank fills and is named. The whole plane stays in frame (no zoom).
import React from "react";
import { AbsoluteFill, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CONC, EngineerPanel, Focus, Label3D, Stage3D, TECH, type CamKey } from "../../three/index";
import { HERO, IllTag, k01, NoseArc, pose, pulse, Sky } from "./props";

const Flash: React.FC<{ k: number }> = ({ k }) => (k <= 0.01 ? null : <AbsoluteFill style={{ background: "#ffffff", opacity: 0.55 * k }} />);

const Pumps: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const notail = m.at("notail", 33);
  const nose = m.at("nose", 80);
  const crew = m.at("crew", 103);
  const weight = m.at("weight", 126);
  const pumps = m.at("pumps", 134);
  const front = m.at("front", 157);
  const belly = m.at("belly", 203);
  const tail = m.at("tail", 249);
  const fov = 38;
  const flash = Math.max(pulse(f, crew, 5), pulse(f, pumps, 5));
  if (f >= crew && f < pumps) {
    const keys: CamKey[] = [
      { f: crew, pos: [0.25, 0.9, 9.6], look: [0, -0.05, 0], fov },
      { f: pumps, pos: [0.1, 0.7, 8.8], look: [0.1, -0.05, 0], fov },
    ];
    return (
      <Freeze frame={f}>
        <Stage3D backdrop="dark" floor={false} bloom={0.6} dof={0} light={1.1} overlay={<><IllTag /><Flash k={flash} /></>}>
          <Camera3D keys={keys} seed="v1622-panel" />
          <Focus at={[0, 0, 0]} range={4} />
          <pointLight position={[0, 2.0, 3.0]} intensity={22} distance={8} color="#ffe2bf" />
          <EngineerPanel flip={k01(f, crew + 4, 8)} lit={k01(f, crew + 4, 8)} front={1 - 0.15 * k01(f, weight, 14)} rear={0.1 + 0.15 * k01(f, weight, 14)} needle={0.1 + 0.55 * k01(f, weight - 2, 12, (x) => 1 - Math.pow(1 - x, 3))} />
          <Label3D at={[0, -0.6, 0.15]} offset={[0, -0.9, 0.2]} text="FUEL TRANSFER" start={crew + 4} px={56} color={TECH.cyan} />
          <Label3D at={[0.95, 0.6, 0.15]} offset={[0, 0.9, 0.2]} text="BALANCE" start={weight} px={56} color={CONC.colors.cg} />
        </Stage3D>
      </Freeze>
    );
  }
  const before = f < crew;
  const fp = CONC.front, rp = CONC.rear;
  // back from the panel to the hook's whole-plane view, held: the stream runs the plane's full length in frame
  const keys: CamKey[] = [{ f: 0, ...pose(HERO.look, HERO.dir, HERO.d), fov }];
  const drain = k01(f, front, Math.max(30, m.end - front));
  const ghost = k01(f, notail - 2, 6) * (1 - k01(f, notail + 22, 10)) * (0.75 + 0.25 * Math.cos((f - notail) * 0.9));
  return (
    <Freeze frame={f}>
      <Sky f={f} hit={before ? [notail, nose] : [pumps, front, belly, tail]} high speed={1.3}
        pitch={before ? -0.1 * k01(f, nose - 2, 16) : -0.1 + 0.02 * k01(f, tail, 30)}
        plane={{ see: before ? 0 : 1, shock: 0.35, burn: 1, ghostTail: ghost, ghostTilt: 0, ghostColor: "#ff5a5a", ghostMax: 0.7, dotR: 0.12, pumpScale: 2.2, rearPumpZ: 0.26,
          frontPumps: before ? 0 : k01(f, pumps, 6) * (0.75 + 0.25 * Math.sin(f / 3)), front: 0.95 - 0.55 * drain, flow: k01(f, front, 8), dir: 1,
          rear: 0.06 + 0.5 * k01(f, belly + 10, Math.max(20, m.end - belly - 10)), rearN: f > tail ? 4 : 0 }}
        inPlane={before ? <NoseArc k={k01(f, nose, 14)} /> : null}
        overlay={<><IllTag /><Flash k={flash} /></>}>
        <Camera3D keys={keys} seed="v1622-pumps" />
        <Focus at={before ? [0, 0, 0] : [(fp[0] + fp[1]) / 2, 0, 0]} range={10} />
        {before && <Label3D at={[-4.4, 0.2, -1.2]} offset={[1.6, 0.2, -1.4]} text="NO TAILPLANE" start={notail} end={nose + 10} px={56} color="#ff6a6a" />}
        {!before && <Label3D at={[(fp[0] + fp[1]) / 2, 0, 0.2]} offset={[0, 0.3, 2.2]} text="FRONT TANKS" start={pumps + 3} end={belly + 6} px={58} color={CONC.colors.fuel} />}
        {!before && <Label3D at={[(rp[0] + rp[1]) / 2, 0.1, 0.2]} offset={[0, 0.3, 2.4]} text="TAIL TANK" start={tail} px={58} color={CONC.colors.fuel} />}
      </Sky>
    </Freeze>
  );
};
export default Pumps;
