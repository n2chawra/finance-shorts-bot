// Spots: "Every letter was written in that coating as tiny magnetic spots, in rings. So how do you read just one?"
// Close over the chosen disk's face (close on "face"). "letter": a ring lights; "written": spots appear along it;
// "coating": they stream past as it turns; "magnetic": they flash; "rings" (medium): pulled back, one ring of many;
// "read" (medium on the stack side): the whole stack; "one": the chosen disk lights in the middle of the stack.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Focus, glow, Stage3D, TECH } from "../../three/index";
import { calmKeys, Drive, HOT, k01, pulse, RecTag, ROOM, TOPI, TY } from "./props";

const Spots: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const letter = m.at("letter", 2);
  const written = m.at("written", 12);
  const magnetic = m.at("magnetic", 36);
  const rings = m.at("rings", 56);
  const read = m.at("read", 80);
  const one = m.at("one", 96);
  const spin = f * 0.12;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ROOM} floor={false} bloom={0.6} dof={0.35} blur={1} light={1} threshold={0.94} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={calmKeys(p, m.at, undefined, 40)} seed="v1322-spots" drift={0.01} />
        <Focus at={[0.1, TY, 0.15]} range={1} />
        <directionalLight position={[3, 5, 4]} intensity={1.5} color="#fff1dc" />
        <pointLight position={[0.6, 1.0, 0.8]} intensity={4} color="#cfe3ff" />
        <Drive f={f} spin={spin} cabinet={false} armY={0.05} hot={f < read ? TOPI : HOT} track={k01(f, letter, 12) * (1 - k01(f, read, 8))} spots={k01(f, written, 10) * (1 + 0.5 * pulse(f, magnetic + 4, 10))} diskLit={f >= read ? 0.5 + 0.5 * k01(f, one, 8) : 0} hit={[magnetic, one]} />
        {f >= rings && Array.from({ length: 6 }, (_, i) => {
          const k = k01(f, rings + i * 2, 6) * (1 - k01(f, read, 12));
          const r = 0.09 + i * 0.035;
          return k > 0.02 && Math.abs(r - 0.22) > 0.012 ? (
            <mesh key={i} position={[0, TY + 0.0035, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, 0.6 * k)}><ringGeometry args={[r - 0.004, r + 0.004, 96]} /></mesh>
          ) : null;
        })}
      </Stage3D>
    </Freeze>
  );
};
export default Spots;
