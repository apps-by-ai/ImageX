import assert from "node:assert/strict";
import test from "node:test";
import {
  detectQueueLimit,
  fitFilesIntoQueue,
  getQueueLimit,
  getBenchmarkLimit,
  QUEUE_CAPACITY_CONFIG,
} from "../lib/image/queue-capacity.js";

test("hardware detection selects all CPU and RAM capacity tiers", async (t) => {
  const cases = [
    { deviceMemory: 8, hardwareConcurrency: 12, expected: 40 },
    { deviceMemory: 8, hardwareConcurrency: 6, expected: 20 },
    { deviceMemory: 4, hardwareConcurrency: 4, expected: 10 },
    { deviceMemory: 16, hardwareConcurrency: 2, expected: 5 },
  ];

  for (const item of cases) {
    await t.test(`${item.hardwareConcurrency} threads and ${item.deviceMemory} GB`, async () => {
      const limit = await detectQueueLimit(item, async () => {
        assert.fail("Benchmark must not run when deviceMemory is available");
      });
      assert.equal(limit, item.expected);
    });
  }
});

test("benchmark detection selects each encode-time tier and fallback", () => {
  assert.equal(getBenchmarkLimit(149.99), 40);
  assert.equal(getBenchmarkLimit(150), 20);
  assert.equal(getBenchmarkLimit(299.99), 20);
  assert.equal(getBenchmarkLimit(300), 10);
  assert.equal(getBenchmarkLimit(599.99), 10);
  assert.equal(getBenchmarkLimit(600), 5);
  assert.equal(getBenchmarkLimit(Number.NaN), QUEUE_CAPACITY_CONFIG.fallbackLimit);
});

test("uses the JPEG benchmark when deviceMemory is unavailable", async () => {
  let calls = 0;
  const limit = await detectQueueLimit({ hardwareConcurrency: 16 }, async () => {
    calls += 1;
    return 120;
  });

  assert.equal(calls, 1);
  assert.equal(limit, 40);
});

test("persists a successful JPEG benchmark so reloads keep the same queue tier", async () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  let benchmarkCalls = 0;

  const firstLoadLimit = await getQueueLimit({ hardwareConcurrency: 16 }, async () => {
    benchmarkCalls += 1;
    return 120;
  }, storage);

  assert.equal(firstLoadLimit, 40);
  assert.equal(benchmarkCalls, 1);
  assert.equal(values.get("imagex.queue-capacity.benchmark.v1"), "120");

  const reloadedModule = await import("../lib/image/queue-capacity.js?reload-test");
  const reloadedLimit = await reloadedModule.getQueueLimit(
    { hardwareConcurrency: 16 },
    async () => assert.fail("A cached benchmark should be reused after reload"),
    storage,
  );

  assert.equal(reloadedLimit, 40);
});

test("falls back to 10 when capability detection fails", async (t) => {
  await t.test("benchmark rejects", async () => {
    const limit = await detectQueueLimit({}, async () => {
      throw new Error("Canvas encoding unavailable");
    });
    assert.equal(limit, 10);
  });

  await t.test("hardware data is incomplete", async () => {
    const limit = await detectQueueLimit({ deviceMemory: 8 }, async () => {
      assert.fail("Benchmark must not run when deviceMemory exists");
    });
    assert.equal(limit, 10);
  });

  await t.test("deviceMemory exists but is invalid", async () => {
    const limit = await detectQueueLimit({ deviceMemory: Number.NaN, hardwareConcurrency: 16 }, async () => {
      assert.fail("Detection failure should use the configured fallback");
    });
    assert.equal(limit, 10);
  });
});

test("caps mobile devices at 10 regardless of detected capacity", async (t) => {
  await t.test("hardware tier", async () => {
    assert.equal(await detectQueueLimit({
      deviceMemory: 16,
      hardwareConcurrency: 16,
      userAgentData: { mobile: true },
    }), 10);
  });

  await t.test("benchmark tier", async () => {
    assert.equal(await detectQueueLimit({ userAgent: "iPhone" }, async () => 100), 10);
  });
});

test("fits incoming files to available queue slots and reports skipped files", () => {
  const files = ["a", "b", "c", "d"];
  assert.deepEqual(fitFilesIntoQueue(files, 17, 20), {
    accepted: ["a", "b", "c"],
    skippedCount: 1,
  });
  assert.deepEqual(fitFilesIntoQueue(files, 20, 20), {
    accepted: [],
    skippedCount: 4,
  });
});
