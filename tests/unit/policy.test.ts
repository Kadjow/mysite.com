import assert from "node:assert/strict";
import { test } from "node:test";

import {
  ATTR_AMBIENT,
  ATTR_JS,
  ATTR_MOTION,
  motionBootstrapScript,
  parseStoredAmbient,
  resolveMotionPolicy,
  type AmbientPreference,
} from "../../src/lib/motion/policy.ts";

test("sem preferência salva, o ambiente segue o sistema", () => {
  assert.deepEqual(resolveMotionPolicy({ systemReduced: false, stored: null }), { reduced: false, ambient: "on" });
  assert.deepEqual(resolveMotionPolicy({ systemReduced: true, stored: null }), { reduced: true, ambient: "off" });
});

test("preferência salva prevalece apenas no eixo ambiente", () => {
  assert.deepEqual(resolveMotionPolicy({ systemReduced: true, stored: "on" }), { reduced: true, ambient: "on" });
  assert.deepEqual(resolveMotionPolicy({ systemReduced: false, stored: "off" }), { reduced: false, ambient: "off" });
});

test("mudança do sistema com a página aberta", () => {
  assert.equal(resolveMotionPolicy({ systemReduced: false, stored: null }).ambient, "on");
  assert.equal(resolveMotionPolicy({ systemReduced: true, stored: null }).ambient, "off");
  assert.equal(resolveMotionPolicy({ systemReduced: true, stored: "on" }).ambient, "on");
});

test("valores salvos inválidos são ignorados", () => {
  for (const value of [null, undefined, "", "ON", "true", "1", "off "]) {
    assert.equal(parseStoredAmbient(value), null);
  }
  assert.equal(parseStoredAmbient("on"), "on");
  assert.equal(parseStoredAmbient("off"), "off");
});

type Env = { reduced: boolean; stored: string | null; storageThrows?: boolean; matchMediaThrows?: boolean };

function runBootstrap(env: Env) {
  const attrs = new Map<string, string>();
  const fakeWindow = {
    matchMedia: () => {
      if (env.matchMediaThrows) throw new Error("no matchMedia");
      return { matches: env.reduced };
    },
    localStorage: {
      getItem: () => {
        if (env.storageThrows) throw new Error("SecurityError");
        return env.stored;
      },
    },
  };
  const fakeDocument = { documentElement: { setAttribute: (k: string, v: string) => attrs.set(k, v) } };
  new Function("window", "document", motionBootstrapScript)(fakeWindow, fakeDocument);
  return attrs;
}

test("bootstrap inline produz exatamente a mesma política que resolveMotionPolicy", () => {
  for (const reduced of [false, true]) {
    for (const stored of [null, "on", "off", "garbage"]) {
      const attrs = runBootstrap({ reduced, stored });
      const expected = resolveMotionPolicy({ systemReduced: reduced, stored: parseStoredAmbient(stored) });
      assert.equal(attrs.get(ATTR_JS), "");
      assert.equal(attrs.get(ATTR_MOTION), expected.reduced ? "reduced" : "full");
      assert.equal(attrs.get(ATTR_AMBIENT), expected.ambient satisfies AmbientPreference);
    }
  }
});

test("bootstrap não lança com localStorage ou matchMedia indisponíveis", () => {
  const blocked = runBootstrap({ reduced: true, stored: "on", storageThrows: true });
  assert.equal(blocked.get(ATTR_AMBIENT), "off");
  const noMedia = runBootstrap({ reduced: true, stored: null, matchMediaThrows: true });
  assert.equal(noMedia.get(ATTR_MOTION), "full");
  assert.equal(noMedia.get(ATTR_AMBIENT), "on");
});
