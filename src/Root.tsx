import React from "react";
import { Composition, staticFile } from "remotion";
import { loadFonts } from "./fonts";
import { MapVideo } from "./Video";
import type { Story } from "./types";

loadFonts();

const loadStory = async (props: any): Promise<Story> => props.story ?? (await fetch(staticFile("story.json")).then((r) => r.json()));

export const Root: React.FC = () => (
  <>
  <Composition
    id="MapLong"
    component={MapVideo as any}
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={Math.ceil(564 * 30)}
    defaultProps={{ story: null as unknown as Story }}
    calculateMetadata={async ({ props }) => {
      const story = await loadStory(props);
      return { props: { story }, durationInFrames: Math.ceil(story.durationSec * 30) };
    }}
  />
  <Composition
    id="MapShort"
    component={MapVideo as any}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={300}
    defaultProps={{ story: null as unknown as Story }}
    calculateMetadata={async ({ props }) => {
      const story: Story = (props as any).story ?? (await fetch(staticFile("story.json")).then((r) => r.json()));
      return {
        props: { story },
        ...(story.aspect === "16:9" ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 }),
        fps: story.fps ?? 30,
        durationInFrames: Math.ceil(story.durationSec * (story.fps ?? 30)),
      };
    }}
  />
  </>
);
