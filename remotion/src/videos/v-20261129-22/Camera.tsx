// Camera: "An infrared camera photographs the dots, and where each one lands shows how close that patch of skin is."
// The infrared camera's own view from the notch (medium): the face under its grid of dots; "camera": a lens flash;
// "photographs" (close): the dot photo sharpens; "lands" (medium): the camera swings round to the side of the
// face, where the dots on the nose sit nearer the phone than those on the cheeks; "close": near dots turn amber;
// "patch": a depth bracket from nose to cheek; "skin": far dots turn violet.
import React, { useMemo } from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bracket3D, Camera3D, direct, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, DotCloud, faceDots, Head, HEAD, HR, IPhone, IR, k01, NOTCH, q } from "./Parts";

const CameraBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const camera = m.at("camera", 10);
  const photographs = m.at("photographs", 20);
  const lands = m.at("lands", 44);
  const close = m.at("close", 56);
  const patch = m.at("patch", 66);
  const skin = m.at("skin", 76);
  const end = Math.max(m.end, skin + 20);
  const all = useMemo(() => faceDots(), []);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, HEAD[1] - 0.05, HEAD[2] - 0.6], dir: [0.03, 0.05, -1], from: 2.7, to: 2.55, dur: Math.max(10, photographs), fov: 40 },
    { at: photographs, move: "push", look: [0, HEAD[1] + 0.0, HEAD[2] - 0.6], dir: [0.07, 0.05, -1], to: 2.4, dur: Math.max(10, lands - photographs) },
    { at: lands, move: "orbit", center: [0, HEAD[1], HEAD[2] - 0.6], radius: 3.4, height: HEAD[1] + 0.4, from: -Math.PI / 2 + 0.1, to: -0.25, dur: 18 },
    { at: lands + 18, move: "push", look: [0, HEAD[1], HEAD[2] - 0.6], dir: [0.95, 0.12, -0.28], to: 3.1, dur: Math.max(10, end - lands - 18) },
  ]);
  const depth = 0.55 * k01(f, close, 10) + 0.45 * k01(f, skin, 10);
  const flash = f >= camera && f < camera + 8 ? 1 - (f - camera) / 8 : 0;
  const noseZ = HEAD[2] - HR[2] - 0.26;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={{ color: "#04060a", near: 6, far: 22 }}
        overlay={f >= camera && f < lands ? (
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
            {[[110, 260, 1, 1], [970, 260, -1, 1], [110, 1220, 1, -1], [970, 1220, -1, -1]].map(([x, y, sx, sy], i) => (
              <path key={i} d={`M ${x} ${y! + 90 * sy!} L ${x} ${y} L ${x! + 90 * sx!} ${y}`} stroke={IR} strokeWidth={8} fill="none" />
            ))}
            <circle cx={170} cy={340} r={16} fill={IR} opacity={Math.floor(f / 10) % 2 ? 1 : 0.3} />
            <text x={205} y={357} fill="#ffffff" fontFamily="Poppins" fontWeight={700} fontSize={50}>INFRARED CAMERA</text>
          </svg>
        ) : null}>
        <Camera3D keys={keys} seed="v2922-camera" />
        <IPhone notch={0.5} lit={{ dot: 0.8, flood: 0.4, cam: 0.6 + 0.4 * flash }} screen={0.2} />
        <Head tone={f < lands ? "#2c2a2e" : "#d9cfc4"} />
        <DotCloud dots={all} depth={depth} size={0.05} bright={f < lands ? 1.4 : 0.75 + 0.25 * k01(f, photographs, 8)} />
        {flash > 0 && (
          <mesh position={NOTCH} material={glow("#ffffff", q(flash))}>
            <sphereGeometry args={[0.12, 16, 10]} />
          </mesh>
        )}
        {f >= patch && <Bracket3D from={[0.05, HEAD[1] - 0.1, noseZ]} to={[0.05, HEAD[1] - 0.1, HEAD[2] - HR[2] * 0.55]} side={[0, 1, 0]} start={patch} />}
                <Label3D at={[0, HEAD[1] - 0.12, noseZ]} offset={[0.3, -0.55, -0.3]} text="near" start={close + 2} px={56} color={TECH.amber} align="center" />
        <Label3D at={[0.55, HEAD[1] + 0.1, HEAD[2] - HR[2] * 0.5]} offset={[0.3, 0.5, 0.2]} text="far" start={skin + 2} px={56} color={TECH.violet} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default CameraBeat;
