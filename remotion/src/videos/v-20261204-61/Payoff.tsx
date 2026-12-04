// "तो कानून ने कहा: {fact3} साल तक हैदराबाद दोनों की राजधानी रहेगा। एक शहर, दो स्टेट्स की राजधानी।" A law book drops
// open on "कानून" and a stamp thumps on "कहा"; a board shows the years on "साल"; on "दोनों" a green arrow from Telangana and
// a blue one from Andhra swing into Hyderabad's star; the star grows and glows on "एक"; the camera eases back on "शहर"
// and both states' tags pin onto the one star on "स्टेट्स".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AP, AP_C, AT, Arrow, CountBoard, F, LawBook, MapView, OnMap, Star, TG, TG_C, lerpFrame } from "./props";

type Params = { fig?: { years?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const kn = m.at("kanoon", 4), kh = m.at("kaha", 14), sl = m.at("saal", 30), dn = m.at("donon", 50), ek = m.at("ek", 76), sh = m.at("shahar", 86), st = m.at("states", 98);
  const frame = lerpFrame(lerpFrame(F.empty, F.hyd, m.lerp([sl - 4, sl + 20], [0, 0.7])), F.both, m.lerp([sh, sh + 28], [0, 1]));
  const states: Record<string, StateFx> = {
    [TG]: { fill: TG_C, lift: 0.4 + 0.4 * m.pulse(dn + 2, 12) },
    [AP]: { fill: AP_C, lift: 0.4 + 0.4 * m.pulse(dn + 8, 12) },
  };
  const grow = m.lerp([ek, ek + 12], [0, 1]);
  const bookOut = 1 - m.lerp([sh, sh + 14], [0, 1]);
  return (
    <Stage p={p} bg="#1a2c48" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(ek + 2, 8)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT[TG]!}>{(tx, ty) => (
            <OnMap at={AT.hyd!}>{(hx, hy) => <Arrow x1={tx + 80} y1={ty - 60} x2={hx + 40} y2={hy - 40} k={m.lerp([dn, dn + 14], [0, 0.85])} color={TG_C} />}</OnMap>
          )}</OnMap>
          <OnMap at={AT[AP]!}>{(ax, ay) => (
            <OnMap at={AT.hyd!}>{(hx, hy) => <Arrow x1={ax + 60} y1={ay} x2={hx + 40} y2={hy + 40} k={m.lerp([dn + 6, dn + 20], [0, 0.85])} color={AP_C} />}</OnMap>
          )}</OnMap>
          <OnMap at={AT.hyd!}>{(x, y) => <><Glow x={x} y={y} r={150 * grow} color="#ffd84a" o={0.7 * grow} /><Star x={x} y={y} r={48 + 26 * grow + 3 * m.wave(40, 1)} k={1} /></>}</OnMap>
          <StateTag state={TG} at={AT.hyd} text="तेलंगाना" k={m.pop(st, 10)} size={50} dy={-140} bg={TG_C} fg="#ffffff" />
          <StateTag state={AP} at={AT.hyd} text="आंध्र प्रदेश" k={m.pop(st + 5, 10)} size={50} dy={130} bg={AP_C} fg="#ffffff" />
        </MapView>
      </View>
      {bookOut > 0 ? <LawBook x={540} y={380} k={m.pop(kn, 12) * bookOut} stamp={m.lerp([kh, kh + 6], [0, 1])} t={m.t} s={0.85} /> : null}
      <CountBoard x={760} y={1150} k={m.pop(sl, 12)} label="साल तक" value={fg?.years ?? ""} fill="#7a2f2a" />
    </Stage>
  );
};

export default Payoff;
