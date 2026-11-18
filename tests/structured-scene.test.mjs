import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const viteRequire = createRequire(require.resolve("vite/package.json"));
const { build } = viteRequire("esbuild");

async function loadStructuredScene() {
  const bundle = await build({
    entryPoints: ["src/utils/structuredScene.ts"],
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    plugins: [{
      name: "test-mocks",
      setup(plugin) {
        plugin.onResolve({ filter: /^\.\.\/domain\/groups$/ }, () => ({
          path: "groups",
          namespace: "mock",
        }));
        plugin.onLoad({ filter: /.*/, namespace: "mock" }, () => ({
          contents: `
            export const CHARACTER_GROUPS = [1, 2, 3].map(id => ({ id }));
          `,
          loader: "js",
        }));
      },
    }],
  });
  return import(
    `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}#${Math.random()}`
  );
}

const {
  moveGroupInScene,
  nextTurn,
  previousTurn,
  resetRounds,
  startScene,
} = await loadStructuredScene();

const scene = {
  active: false,
  round: 1,
  turnGroup: null,
  roundGroups: [],
  groupOrder: [1, 2, 3],
  customGroups: [],
  deletedGroups: [],
};

test("starting uses selection order and refills only its first group", () => {
  const change = startScene(scene, [3, 1, 2, 3, 99]);

  assert.deepEqual(change.scene.roundGroups, [3, 1, 2]);
  assert.equal(change.scene.turnGroup, 3);
  assert.deepEqual(change.scene.groupOrder, []);
  assert.deepEqual(change.refillGroupIds, [3]);
});

test("advancing and going back refill only the group receiving the turn", () => {
  const active = startScene(scene, [1, 2, 3]).scene;

  const second = nextTurn(active);
  assert.equal(second.scene.turnGroup, 2);
  assert.deepEqual(second.refillGroupIds, [2]);

  const third = nextTurn(second.scene);
  assert.equal(third.scene.turnGroup, 3);
  assert.deepEqual(third.refillGroupIds, [3]);

  const firstNextRound = nextTurn(third.scene);
  assert.equal(firstNextRound.scene.round, 2);
  assert.equal(firstNextRound.scene.turnGroup, 1);
  assert.deepEqual(firstNextRound.refillGroupIds, [1]);

  const back = previousTurn(firstNextRound.scene);
  assert.equal(back.scene.round, 1);
  assert.equal(back.scene.turnGroup, 3);
  assert.deepEqual(back.refillGroupIds, [3]);
});

test("resetting rounds refills only the first group", () => {
  const active = {
    ...scene,
    active: true,
    round: 4,
    turnGroup: 3,
    roundGroups: [1, 2, 3],
    groupOrder: [],
  };

  const change = resetRounds(active);
  assert.equal(change.scene.round, 1);
  assert.equal(change.scene.turnGroup, 1);
  assert.deepEqual(change.refillGroupIds, [1]);
});

test("moving the active group out refills the group that receives its turn", () => {
  const active = {
    ...scene,
    active: true,
    turnGroup: 2,
    roundGroups: [1, 2, 3],
    groupOrder: [],
  };

  const change = moveGroupInScene(active, 2, "outside", null);
  assert.equal(change.scene.turnGroup, 3);
  assert.deepEqual(change.refillGroupIds, [3]);
});
