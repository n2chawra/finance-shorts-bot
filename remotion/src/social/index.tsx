/** The stills' own small bundle (scripts/social.ts): only src/social/items/*, none of the videos. */
import React from "react";
import { registerRoot, Still } from "remotion";
import "../design/fonts";
import { SIZE, type SocialItem } from "./kit";

type Ctx = { keys(): string[]; (key: string): { default?: SocialItem } };
// must stay a literal require.context call: webpack resolves it at build time
const ctx = (require as unknown as { context: (d: string, deep: boolean, re: RegExp) => Ctx }).context("./items", false, /^\.\/S-[\w-]+\.tsx$/);

const Root: React.FC = () => (
  <>
    {ctx.keys().flatMap((key) => {
      const id = key.slice(2, -4), item = ctx(key).default;
      if (!item) return [];
      return item.slides.map((C, i) => <Still key={`${id}-${i + 1}`} id={`${id}-${i + 1}`} component={C} width={SIZE[item.kind].w} height={SIZE[item.kind].h} />);
    })}
  </>
);
registerRoot(Root);
