import assert from "node:assert/strict";
import test from "node:test";
import { AVATARS } from "./avatars.ts";
import { buildAvatarFigure, getAvatarForms, getProfileAvatarForms } from "./voxel-forms.ts";

test("every profile avatar starts with a plane, boat and car and retains its themed forms", () => {
  for (const id of new Set(AVATARS.map((avatar) => avatar.id))) {
    const forms = getProfileAvatarForms(id);
    assert.deepEqual(forms.slice(0, 3).map((form) => form.kind), ["plane", "ship", "car"], id);
    for (const themed of getAvatarForms(id) ?? []) assert.ok(forms.includes(themed), `${id}: ${themed.kind}`);
  }
});

for (const head of ["round", "box", "ghost"] as const) {
  test(`voxel avatar with a ${head} head places both eyes on its visible front`, () => {
    const { cells } = buildAvatarFigure({
      head, bg: "#37548a", skin: "#e6b58c", ears: "", eyes: "", mouth: "",
    });

    const dark = cells.filter((cell) => cell.c === "#16132b");
    const eyeY = Math.max(...dark.map((cell) => cell.y));
    for (const side of [-1, 1]) {
      const eye = dark.find((cell) => cell.y === eyeY && Math.sign(cell.x) === side);
      assert.ok(eye);
      assert.ok(eye.z > 0 && eye.z <= (head === "box" ? 4.25 : 5.25));
      assert.ok(!cells.some((cell) => cell.x === eye.x && cell.y === eye.y && cell.z > eye.z));
    }
  });
}
