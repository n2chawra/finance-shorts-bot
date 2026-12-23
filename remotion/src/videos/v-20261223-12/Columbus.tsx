// Columbus: "And Colombia? It stays too, like British Columbia: both are named after Columbus." Close on Colombia: it
// traces in its flag, rocks as if to leave, and a STAYS stamp slams beside it; on "British" the camera eases out to the
// Americas and British Columbia traces up north in red; on "both" Columbus's ship sails in on the Caribbean and on
// "named" a dashed line runs from it to each namesake; on "Columbus" Columbus himself stands up on deck under his name.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Alive, ImpactRing, Sign, Stamp } from "../../flat/life";
import { Char } from "../../flat/cast";
import { SlideRing } from "../../flat/slidering";
import { Arc, BRITISH_COLUMBIA, On, PinFlag, SEA, Ship, World, mixF } from "./props";

const SHIP: [number, number] = [-62, 20];

const Columbus: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const co = m.at("colombia", 2), st = m.at("stays", 20), br = m.at("british", 34), cl = m.at("columbia", 40), na = m.at("named", 56), cb = m.at("columbus", 68);
  // two sizes only: close on Colombia, then the Americas from "British" on, held while the line explains
  const bo = na - 14;   // "both"
  const f = mixF({ center: [-74, 5], scale: 2100 }, { center: [-92, 30], scale: 540 }, m.lerp([co + 6, na - 2], [0, 1]));
  const rock = m.t < st ? Math.sin(m.t / 2) * 0.35 * m.lerp([co, st], [0, 1]) : 0;
  const sail = m.lerp([bo - 4, na + 6], [0, 1], (q) => 1 - Math.pow(1 - q, 3));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.03 * m.pulse(st + 2, 6)}>
        <World f={f} colors={{ Colombia: { fill: "#fcd116", k: 1, trace: m.lerp([co, co + 18], [0, 1]), lift: Math.max(0, rock) + 0.4 * m.pulse(cl + 2, 8) } }}>
          <SlideRing ring={BRITISH_COLUMBIA} to={[-126, 54]} k={0} lift={m.t >= br ? 0.4 + 0.5 * m.pulse(cl + 4, 8) : 0} fill={m.t >= br ? "#c8102e" : "#e9dcc1"} label={m.t >= br ? "BRITISH COLUMBIA" : undefined} labelSize={46} />
          <MapLabel at={[-73.5, 10.5]} text="COLOMBIA" size={m.t < br ? 70 : 50} hit={co} />
          <PinFlag at={[-74, 5]} flag="Colombia" k={m.pop(co)} t={m.t} w={190 - 90 * m.lerp([co + 6, na - 2], [0, 1])} />
          <PinFlag at={[-112, 57]} flag="Canada" k={m.pop(br + 4)} t={m.t} />
          <On at={[-74, 4]} draw={(x, y) => <ImpactRing x={x} y={y} r={180} p={m.lerp([st, st + 16], [0, 1])} color="#ffffff" flat={0.6} />} />
          <On at={[-66, -7]} draw={(x, y) => <Stamp x={x} y={y} text="STAYS" size={86} k={m.pop(st)} hit={st + 2} />} />
          {/* from Columbus's ship a line to each namesake */}
          <Arc a={SHIP} b={[-74, 6]} k={m.lerp([na - 2, na + 12], [0, 1])} bow={60} color="#ffd84a" width={10} />
          <Arc a={SHIP} b={[-124, 54]} k={m.lerp([na + 2, cb + 4], [0, 1])} bow={200} color="#ffd84a" width={10} />
          <On at={SHIP} draw={(x, y) => (sail > 0 ? (
            <g transform={`translate(${(1 - sail) * 420} 0)`}>
              <Ship x={x} y={y} s={2.3} t={m.t} flag="#aa151b" />
              <Alive x={x + 10} y={y - 4} k={m.pop(cb - 2)} hit={cb + 4} idle={0.8} seed="columbus">
                <Char x={x + 10} y={y - 4} s={135} outfit="suit" top="#5b2a6e" hair="long" hairColor="#d9d2c4" face="happy" armR={m.t > cb ? [150, 165] : [20, 10]} blink />
              </Alive>
              <Sign x={x} y={y - 320} pole={0} h={96} text="COLUMBUS" k={m.pop(cb)} hit={cb + 8} />
            </g>
          ) : null)} />
        </World>
      </View>
    </Stage>
  );
};
export default Columbus;
