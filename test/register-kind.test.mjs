// passkeyRegisterChallenge sends `kind` as dmart's `?kind=` (1.8.2+), and
// nothing when it is left out.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Dmart } from "../dist/index.js";

function installServer() {
  const calls = [];
  Dmart.setAxiosInstance({
    defaults: { baseURL: "https://example.test/dmart" },
    post: async (url, body, config) => {
      calls.push({ url, body, params: config?.params });
      return { status: 200, data: { status: "success", attributes: { challenge_id: "c1", options: {} } } };
    },
  });
  return calls;
}

test("kind goes in the query string", async () => {
  const calls = installServer();
  const challenge = await Dmart.passkeyRegisterChallenge({ totp: "123456" }, "security-key");
  assert.equal(challenge.challenge_id, "c1");
  assert.equal(calls[0].url, "user/passkeys/register-options");
  assert.deepEqual(calls[0].params, { kind: "security-key" });
  assert.deepEqual(calls[0].body, { totp: "123456" });
});

test("no kind, no query string", async () => {
  const calls = installServer();
  await Dmart.passkeyRegisterChallenge({ totp: "123456" });
  assert.equal(calls[0].params, undefined);
});
