import test from "node:test";
import assert from "node:assert/strict";
import register from "./index.js";

test("routing is session-local and preserves explicit constraints and plugins", async () => {
  const hooks = {};
  register({
    registerProvider() {},
    registerCommand(name, command) {
      hooks[name] = command.handler;
    },
    on(name, fn) {
      hooks[name] = fn;
    },
  });
  const ctx = { model: { provider: "tokenlane" }, ui: { notify() {} } };
  const route = hooks.before_provider_request;
  const payload = { provider: { only: ["a"] }, plugins: [{ id: "file-parser" }] };
  assert.equal(route({ payload }, ctx), undefined);
  await hooks.tokenlane("price", ctx);
  assert.deepEqual(route({ payload }, ctx), {
    ...payload,
    provider: { only: ["a"], sort: "price" },
  });
  assert.equal(route({ payload }, { model: { provider: "other" } }), undefined);
  assert.equal(route({ payload: { provider: { order: ["a"] } } }, ctx), undefined);
  hooks.session_start();
  assert.equal(route({ payload }, ctx), undefined);
});
