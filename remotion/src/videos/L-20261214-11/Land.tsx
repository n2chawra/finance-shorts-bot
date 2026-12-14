// "Every Country vs 5 Real Map Rules": round three (land): Egypt's outline carried as the measuring stick, the smaller countries cracking. The game map and its acts come from the beat's params (props.tsx).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Extras, GameMap, LOOKS, MapActs, atOf, kOf, type Any } from "./props";
import { RoundSign, SurvivorPlate } from "../../flat/eliminate";

const Land: React.FC<SceneProps> = (p) => {
  const P = p.beat.params as Any;
  const acts: Any[] = P.acts ?? [];
  const look = LOOKS.land!;
  return (
    <GameMap p={p} look={look} over={(m) => (
      <g>
        {/* the round's rule on its hanging sign: swings in, jolts and is marked on the rule's word */}
        {acts.filter((a) => a.do === "sign").map((a, i) => (
          <RoundSign key={`s${i}`} x={140} y={34} round={a.round} rule={a.rule} k={kOf(m, a.at, 16)} hit={atOf(m, a.hit)}
            out={a.out ? atOf(m, a.out) : undefined} color={a.color} size={52} maxW={980} />
        ))}
        <Extras m={m} p={p} acts={acts} />
      </g>
    )}>
      {(m, field) => (
        <g>
          <MapActs m={m} acts={acts} fig={P.fig} gold={look.gold} field={field} />
          {/* a country's name plate: pops in on its name, punches on its word, leaves when the next idea comes */}
          {acts.filter((a) => a.do === "plate").map((a, i) => (
            <SurvivorPlate key={`p${i}`} name={a.name} text={a.text} k={kOf(m, a.at, 10)} hit={a.hit ? atOf(m, a.hit) : atOf(m, a.at)}
              out={a.out ? atOf(m, a.out) : undefined} dy={a.dy ?? -120} size={a.size ?? 52} />
          ))}
        </g>
      )}
    </GameMap>
  );
};
export default Land;
