// Dmart.append sends one `append` record to managed/request: `lines` for a
// jsonl attachment, `rows` for a csv one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Dmart, RequestType, ResourceType } from "../dist/index.js";

function installServer(answer) {
  const posts = [];
  Dmart.setAxiosInstance({
    defaults: { baseURL: "https://example.test/dmart" },
    post: async (url, body) => {
      posts.push({ url, body });
      return { status: 200, data: answer };
    },
  });
  return posts;
}

test("append sends lines as one append record", async () => {
  const answer = {
    status: "success",
    records: [{ resource_type: "data_asset", shortname: "events", subpath: "/logs",
      attributes: { appended: 2, length: 24, checksum: "ab" } }],
  };
  const posts = installServer(answer);
  const res = await Dmart.append("demo", "/logs", "events", ResourceType.data_asset,
    { lines: [{ a: 1 }, "two"] });
  assert.deepEqual(res, answer);
  assert.equal(posts.length, 1);
  assert.equal(posts[0].url, "managed/request");
  assert.deepEqual(posts[0].body, {
    space_name: "demo",
    request_type: RequestType.append,
    records: [{ resource_type: "data_asset", subpath: "/logs", shortname: "events",
      attributes: { lines: [{ a: 1 }, "two"] } }],
  });
  assert.equal(RequestType.append, "append");
});

test("append sends csv rows as they are", async () => {
  const posts = installServer({ status: "success", records: [] });
  await Dmart.append("demo", "/people", "list", ResourceType.csv, { rows: [["sara", 2], ["omar", null]] });
  assert.deepEqual(posts[0].body.records[0].attributes, { rows: [["sara", 2], ["omar", null]] });
});
