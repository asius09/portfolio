import type { Point } from "./heroGeometry";

export type Pose =
  | "reaching"
  | "grabbing"
  | "launching"
  | "landing"
  | "skidding"
  | "pulling"
  | "releasing"
  | "reacting"
  | "idle"
  | "sleeping";
type Sprite = { src: `/${string}`; height: number };
export type BodyFrame = Sprite & {
  // Points are normalized to the full transparent image, including padding.
  pivot: Point;
  shoulder: Point;
  hand: "open" | "grip" | null;
};
export type HandFrame = Sprite & { wrist: Point; contact: Point };
export type CharacterAssets = {
  poses: Record<Pose, readonly [BodyFrame, ...BodyFrame[]]>;
  hands: Record<"open" | "grip", HandFrame>;
  arm: { skin: string; outline: string; width: number; restLength: number };
};

// Coordinates include the transparent margins in each cropped frame.
function pose(
  name: string,
  height: number,
  pivot: Point,
  shoulder: Point = [0, 0],
  hand: BodyFrame["hand"] = null,
): BodyFrame {
  return { src: `/luffy/${name}.webp`, height, pivot, shoulder, hand };
}
const fly = pose("fly", 100, [0.54, 0.97], [0.71, 0.49], "grip");
const slip = pose("slip", 102, [0.52, 0.98], [0.76, 0.56], "grip");
const pull = pose("pull", 100, [0.53, 0.98], [0.73, 0.44], "grip");
const tumble = pose("tumble", 100, [0.53, 0.98]);
const blush = pose("blush", 102, [0.52, 0.97]);
const idle = pose("idle", 102, [0.5, 0.98]);
export const characterAssets: CharacterAssets = {
  poses: {
    reaching: [{ ...fly, hand: "open" }],
    grabbing: [fly],
    launching: [fly],
    landing: [pull],
    skidding: [slip],
    pulling: [pull],
    releasing: [{ ...pull, hand: "open" }, tumble, tumble],
    reacting: [tumble, blush, blush, blush, blush, idle],
    idle: [idle],
    sleeping: [pose("sit", 84, [0.5, 0.98]), pose("sleep", 80, [0.5, 0.98])],
  },
  hands: {
    open: {
      src: "/luffy/open.webp",
      height: 21,
      wrist: [0.1, 0.66],
      contact: [0.84, 0.44],
    },
    grip: {
      src: "/luffy/grip.webp",
      height: 20,
      wrist: [0.12, 0.55],
      contact: [0.7, 0.52],
    },
  },
  arm: { skin: "#ffc993", outline: "#281715", width: 10, restLength: 31 },
};

export async function decodeFrames(assets: CharacterAssets) {
  const frames = [
    ...Object.values(assets.poses).flat(),
    ...Object.values(assets.hands),
  ];
  const images = new Map<string, HTMLImageElement>();
  for (const { src } of frames) {
    if (images.has(src)) continue;
    const image = new Image();
    image.src = src;
    images.set(src, image);
  }
  await Promise.all(Array.from(images.values(), (image) => image.decode()));
  return images;
}
