// Crane: "Fire them near the ground and they'd blast dust over the rover. So it hovers, and lowers the rover on {fact5}
// nylon ropes."
// Low over the landing site (medium on "low"). "Fire": a ghost lander sinks low on its plumes; "blast": dust and stones
// fly up over the ghost rover; "dust": the ghost fades out; "hovers" (medium on "hero"): the real stage holds high in
// mid-air; "lowers": the rover drops away beneath it on its ropes; "nylon": the ropes pay out to their full length;
// "ropes" (close): the three ropes light and the count tag lands beside them.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, DescentStage, DustBlast, FigLabel3D, Focus, MARS_SKY, MarsGround, MarsRover, Stage3D, TECH } from "../../three/index";
import { camKeys, Crane, k01, RecTag, ROPE, STAGE_Y } from "./props";

type Params = { fig?: { ropes?: string } };

const CraneBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const fire = m.at("fired", 2);
  const near = m.at("near", 10);
  const blast = m.at("blast", 22);
  const itW = m.at("it", 70);
  const dust = m.at("dust", 34);
  const so = m.at("so", 44);
  const hovers = m.at("hovers", 50);
  const lowers = m.at("lowers", 62);
  const nylon = m.at("nylon", 80);
  const ropes = m.at("ropes", 92);
  const ghostK = k01(f, fire - 2, 6) * (1 - k01(f, m.at("so", 44) - 6, 12));
  const ghostY = 5.6 - 1.4 * k01(f, fire, 12) - 1.4 * k01(f, near, 12);
  const pay = 0.3 + (ROPE - 0.3) * k01(f, lowers, Math.max(20, nylon + 10 - lowers));
  const realK = k01(f, so - 2, 10);
  const sink = 1.6 * (1 - k01(f, so, Math.max(10, hovers - so + 4)));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={MARS_SKY} floor={false} bloom={0.55} dof={0.3} blur={1} light={1} threshold={0.95} fog={{ color: "#c99272", near: 30, far: 160 }} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1321-crane" />
        <Focus at={[0, 3.2, 0]} range={6} />
        <directionalLight position={[8, 12, 5]} intensity={1.6} color="#ffe6c8" castShadow />
        <MarsGround seed="jezero" blown={k01(f, blast, 16) * (1 - k01(f, hovers, 20))} blowAt={[0, 0, 0]} />
        {ghostK > 0.02 && (
          <group position={[0, 0, 0]}>
            <group position={[0, ghostY, 0]}><DescentStage f={f} hit={[fire, blast]} fire={1} plume={2.2} ghost={ghostK} /></group>
            <group position={[0, 0.05, 0]}><MarsRover ghost={ghostK} fold={1} /></group>
            <DustBlast k={k01(f, blast, 8) * ghostK} t={f} reach={4} n={80} seed="gb" color="#b8744a" />
          </group>
        )}
        {realK > 0.02 && <Crane f={f} hit={hovers} roverHit={[lowers, itW, ropes]} stageAt={[0, STAGE_Y + sink, 0]} rope={pay} sway={0.12 * k01(f, lowers, 12) + 0.25 * k01(f, itW, 10)} fire={realK} plume={1.8} ropeLit={k01(f, ropes, 6)} />}
        <DustBlast k={0.4 * realK} t={f} reach={6} seed="cr" />
        {fig.ropes && <FigLabel3D fig={fig.ropes} caption="nylon ropes" at={[1.6, 4.4, 0.9]} start={nylon - 6} count={10} px={100} color={TECH.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default CraneBeat;
