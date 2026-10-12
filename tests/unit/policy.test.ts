import assert from "node:assert/strict";
import { test } from "node:test";

import {
  ATTR_AMBIENT,
  ATTR_JS,
  ATTR_MOTION,
  ATTR_STORY_PENDING,
  ATTR_TIER,
  REDUCED_QUERY,
  STORY_QUERY,
  WIDE_QUERY,
  motionBootstrapScript,
  parseStoredAmbient,
  resolveMotionPolicy,
  resolveTier,
  type AmbientPreference,
} from "../../src/lib/motion/policy.ts";

test("sem preferência salva, o ambiente segue o sistema", () => {
  assert.equal(resolveMotionPolicy({ systemReduced: false, stored: null }).ambient, "on");
  assert.equal(resolveMotionPolicy({ systemReduced: true, stored: null }).ambient, "off");
});

test("preferência salva prevalece apenas no eixo ambiente", () => {
  assert.deepEqual(resolveMotionPolicy({ systemReduced: true, stored: "on", wide: true, story: true }), {
    reduced: true,
    ambient: "on",
    tier: "static",
  });
  assert.deepEqual(resolveMotionPolicy({ systemReduced: false, stored: "off", wide: true, story: true }), {
    reduced: false,
    ambient: "off",
    tier: "story",
  });
});

test("tier: reduced ou estreito ⇒ static; ≥768 ⇒ mid; story só com a query do story", () => {
  assert.equal(resolveTier({ systemReduced: true, wide: true, story: true }), "static");
  assert.equal(resolveTier({ systemReduced: false, wide: false, story: false }), "static");
  assert.equal(resolveTier({ systemReduced: false, wide: true, story: false }), "mid");
  assert.equal(resolveTier({ systemReduced: false, wide: true, story: true }), "story");
});

test("valores salvos inválidos são ignorados", () => {
  for (const value of [null, undefined, "", "ON", "true", "1", "off "]) {
    assert.equal(parseStoredAmbient(value), null);
  }
  assert.equal(parseStoredAmbient("on"), "on");
  assert.equal(parseStoredAmbient("off"), "off");
});

type Env = {
  reduced: boolean;
  wide: boolean;
  story: boolean;
  stored: string | null;
  hash?: string;
  navigation?: string;
  storageThrows?: boolean;
  matchMediaThrows?: boolean;
};

function runBootstrap(env: Env) {
  const attrs = new Map<string, string>();
  const fakeWindow = {
    matchMedia: (query: string) => {
      if (env.matchMediaThrows) throw new Error("no matchMedia");
      const matches =
        query === REDUCED_QUERY ? env.reduced : query === WIDE_QUERY ? env.wide : query === STORY_QUERY ? env.story : false;
      return { matches };
    },
    localStorage: {
      getItem: () => {
        if (env.storageThrows) throw new Error("SecurityError");
        return env.stored;
      },
    },
    location: { hash: env.hash ?? "" },
    performance: { getEntriesByType: () => [{ type: env.navigation ?? "navigate" }] },
  };
  const fakeDocument = { documentElement: { setAttribute: (k: string, v: string) => attrs.set(k, v) } };
  new Function("window", "document", motionBootstrapScript)(fakeWindow, fakeDocument);
  return attrs;
}

test("bootstrap inline produz exatamente a mesma política que resolveMotionPolicy", () => {
  for (const reduced of [false, true]) {
    for (const [wide, story] of [[false, false], [true, false], [true, true]] as const) {
      for (const stored of [null, "on", "off", "garbage"]) {
        const attrs = runBootstrap({ reduced, wide, story, stored });
        const expected = resolveMotionPolicy({ systemReduced: reduced, stored: parseStoredAmbient(stored), wide, story });
        assert.equal(attrs.get(ATTR_JS), "");
        assert.equal(attrs.get(ATTR_MOTION), expected.reduced ? "reduced" : "full");
        assert.equal(attrs.get(ATTR_AMBIENT), expected.ambient satisfies AmbientPreference);
        assert.equal(attrs.get(ATTR_TIER), expected.tier);
      }
    }
  }
});

test("bootstrap marca o palco como pendente só no story e só fora da navegação normal sem hash", () => {
  const base = { reduced: false, wide: true, story: true, stored: null };
  assert.equal(runBootstrap(base).has(ATTR_STORY_PENDING), false);
  assert.equal(runBootstrap({ ...base, hash: "#atlas" }).has(ATTR_STORY_PENDING), true);
  assert.equal(runBootstrap({ ...base, navigation: "reload" }).has(ATTR_STORY_PENDING), true);
  assert.equal(runBootstrap({ ...base, navigation: "back_forward" }).has(ATTR_STORY_PENDING), true);
  assert.equal(runBootstrap({ ...base, story: false, hash: "#atlas" }).has(ATTR_STORY_PENDING), false);
});

test("bootstrap não lança com localStorage ou matchMedia indisponíveis", () => {
  const blocked = runBootstrap({ reduced: true, wide: true, story: true, stored: "on", storageThrows: true });
  assert.equal(blocked.get(ATTR_AMBIENT), "off");
  const noMedia = runBootstrap({ reduced: true, wide: true, story: true, stored: null, matchMediaThrows: true });
  assert.equal(noMedia.get(ATTR_MOTION), "full");
  assert.equal(noMedia.get(ATTR_AMBIENT), "on");
  assert.equal(noMedia.get(ATTR_TIER), "static");
});
