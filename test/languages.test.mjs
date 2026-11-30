// csdmart 1.9.0's languages: the codes a translation may hold, and the
// names a user's language may take.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Language, languageCodes } from "../dist/index.js";

test("a translation may hold the 28 codes csdmart 1.9.0 knows", () => {
  assert.equal(languageCodes.length, 28);
  assert.deepEqual(languageCodes.slice(0, 3), ["en", "ar", "ku"]);
  for (const code of ["fr", "de", "zh", "syr"]) assert.ok(languageCodes.includes(code), code);
});

test("Language names the same 28 languages", () => {
  const names = Object.values(Language);
  assert.equal(names.length, 28);
  assert.equal(Language.german, "german");
  assert.equal(Language.syriac, "syriac");
});
