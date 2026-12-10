// semanticSearch posts the request as dmart's /managed/semantic-search body,
// search and facets included (csdmart 1.8.8+), and resolves to the envelope.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Dmart } from "../dist/index.js";

function installServer(answer) {
  const calls = [];
  Dmart.setAxiosInstance({
    defaults: { baseURL: "https://example.test/dmart" },
    post: async (url, body) => {
      calls.push({ url, body });
      return { status: 200, data: answer };
    },
  });
  return calls;
}

test("posts the request and returns the hits and facets", async () => {
  const answer = {
    status: "success",
    records: [{ resource_type: "content", shortname: "iphone", subpath: "/products",
                attributes: { similarity: 0.82, uri: "dmart://shop/products/iphone" } }],
    attributes: { returned: 1, matched: 3,
                  facets: { "payload.body.brand": [{ value: "Apple", count: 2 }, { value: "Oppo", count: 1 }] } },
  };
  const calls = installServer(answer);
  const request = {
    query: "phone with a good camera",
    space_name: "shop",
    mode: "hybrid",
    search: "@payload.body.price:[100 500]",
    facets: ["@payload.body.brand"],
    limit: 5,
  };
  const res = await Dmart.semanticSearch(request);
  assert.equal(calls[0].url, "managed/semantic-search");
  assert.deepEqual(calls[0].body, request);
  assert.equal(res.attributes.matched, 3);
  assert.deepEqual(res.attributes.facets["payload.body.brand"][0], { value: "Apple", count: 2 });
});

test("sends only what was given", async () => {
  const calls = installServer({ status: "success", records: [], attributes: { returned: 0, matched: 0 } });
  await Dmart.semanticSearch({ query: "refunds" });
  assert.deepEqual(calls[0].body, { query: "refunds" });
});
