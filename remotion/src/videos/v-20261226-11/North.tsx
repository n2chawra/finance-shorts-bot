// Beat "North" of v-20261226-11 on the Europe map stage (Atlas.tsx): its layers and camera come from the beat's params.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { EraScene } from "./Atlas";
import { LOOKS } from "./props";

const North: React.FC<SceneProps> = (p) => <EraScene p={p} look={LOOKS.today} />;
export default North;
