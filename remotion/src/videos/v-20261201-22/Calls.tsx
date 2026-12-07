// Calls: "Enough for {fact3} phone calls at once. So what crosses that same ocean today?"
// A telephone exchange at night, a tall board of call lamps (medium). "Enough": the lamps light row by row; "phone": a
// handset on the desk lights; "calls": the counter over the board counts up; "once" (wide): the whole board lit as the
// camera pulls back; "crosses": the lamps go dark from the top; "ocean": a sea-blue wash; "today" (close): the camera
// pushes into the last lit lamp.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, CallBoard, Camera3D, direct, FigLabel3D, glow, mat, Stage3D, TECH } from "../../three/index";
import { DARK_BACK, k01, SourcePill } from "./props";

type Params = { fig?: { calls?: string } };

const Calls: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const enough = m.at("enough", 2);
  const phone = m.at("phone", 20);
  const calls = m.at("calls", 30);
  const once = m.at("once", 50);
  const crosses = m.at("crosses", 70);
  const ocean = m.at("ocean", 86);
  const today = m.at("today", 100);
  const end = Math.max(m.end, today + 20);
  const lit = k01(f, enough, Math.max(16, once - enough)) * (1 - 0.97 * k01(f, crosses, Math.max(10, today - crosses)));
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 3.2, 0], dir: [0.2, 0.1, 0.97], from: 7.4, to: 6.8, dur: Math.max(10, once), fov: 40 },
    { at: once, move: "pullback", look: [0, 2.5, 0], dir: [0.3, 0.15, 0.94], to: 9.6, dur: Math.max(10, today - once) },
    { at: today, move: "push", look: [0, 2.8, 0], dir: [0.2, 0.12, 0.97], to: 8.0, dur: Math.max(10, end - today) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DARK_BACK} floor="reflect" bloom={1.1} dof={0} blur={1} shadowBox={8} fog={{ color: "#05070f", near: 10, far: 30 }}
        overlay={f >= calls ? <SourcePill text="Data: IEEE Milestone · Dec 1988" top={1230} /> : null}>
        <Camera3D keys={keys} seed="v120122-calls" />
        {[-3.4, 0, 3.4].map((x, i) => (
          <CallBoard key={x} position={[x, 0, i === 1 ? 0 : -0.6]} lit={Math.max(lit, 0.04)} f={f + i * 13} />
        ))}
        {/* the operator's desk and handset */}
        <Block size={[3.0, 0.15, 1.2]} preset="clay" color="#4a3a2c" position={[0, 0.9, 1.4]} />
        <mesh position={[0.6, 1.05, 1.4]} material={f >= phone ? glow(TECH.amber, 0.6) : mat("glossy", "#2b2f39")}><boxGeometry args={[0.7, 0.14, 0.22]} /></mesh>
        {f >= ocean && (
          <mesh position={[0, 2.2, 0.3]} material={glow("#2f7dbf", Number((0.25 * k01(f, ocean, 10)).toFixed(1)))}><boxGeometry args={[10.4, 4.6, 0.02]} /></mesh>
        )}
        {f >= calls && <FigLabel3D fig={fig.calls ?? ""} caption="calls at once" at={[0, 6.0, 0.3]} start={calls + 2} count={Math.max(14, once - calls + 6)} px={110} end={today + 4} />}
      </Stage3D>
    </Freeze>
  );
};
export default Calls;
