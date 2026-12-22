/** One of a 3D Short's own models on its turntable (videos/<id>/Model<Name>.tsx, generator/models.py): each frame
 * is another view, drawn by `python -m generator.run models <id>` for the model reviewer. */
import React from "react";
import { VIDEOS } from "../videos/hooks";

export const ModelSheet: React.FC<{ video: string; component: string }> = ({ video, component }) => {
  const Model = VIDEOS[video]?.components[component] as React.FC | undefined;
  if (!video) return null;   // Studio's empty default
  if (!Model) throw new Error(`remotion/src/videos/${video}/${component}.tsx is missing or has no default export`);
  return <Model />;
};
