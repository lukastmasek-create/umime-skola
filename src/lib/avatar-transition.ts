export const AVATAR_TRANSITIONS = ["auto", "spiral", "bloom", "weave", "cascade"] as const;
export type AvatarTransition = (typeof AVATAR_TRANSITIONS)[number];
export type VoxelMorphStyle = Exclude<AvatarTransition, "auto">;

export function isAvatarTransition(value: unknown): value is AvatarTransition {
  return typeof value === "string" && (AVATAR_TRANSITIONS as readonly string[]).includes(value);
}
