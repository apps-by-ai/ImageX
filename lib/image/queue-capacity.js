export const QUEUE_CAPACITY_CONFIG = Object.freeze({
  fallbackLimit: 10,
  mobileLimit: 10,
  benchmarkWidth: 2048,
  benchmarkHeight: 2048,
  benchmarkJpegQuality: 0.8,
  benchmarkTimeoutMilliseconds: 5000,
  hardwareTiers: Object.freeze([
    Object.freeze({ threads: 12, memoryGb: 8, maxImages: 40 }),
    Object.freeze({ threads: 6, memoryGb: 8, maxImages: 20 }),
    Object.freeze({ threads: 4, memoryGb: 4, maxImages: 10 }),
    Object.freeze({ threads: 0, memoryGb: 0, maxImages: 5 }),
  ]),
  benchmarkTiers: Object.freeze([
    Object.freeze({ maxMilliseconds: 150, maxImages: 40 }),
    Object.freeze({ maxMilliseconds: 300, maxImages: 20 }),
    Object.freeze({ maxMilliseconds: 600, maxImages: 10 }),
  ]),
});

let cachedDetection;
const BENCHMARK_CACHE_KEY = "imagex.queue-capacity.benchmark.v1";

function readCachedBenchmark(storage) {
  try {
    const rawValue = storage?.getItem(BENCHMARK_CACHE_KEY);
    if (rawValue === null || rawValue === undefined || rawValue === "") return null;
    const value = Number(rawValue);
    return Number.isFinite(value) && value >= 0 ? value : null;
  } catch {
    return null;
  }
}

function storeBenchmark(storage, milliseconds) {
  try {
    storage?.setItem(BENCHMARK_CACHE_KEY, String(milliseconds));
  } catch {
    // Storage can be disabled; the in-memory promise still prevents repeat work.
  }
}

function getBrowserStorage() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

function isMobileDevice(navigatorLike) {
  if (typeof navigatorLike?.userAgentData?.mobile === "boolean") {
    return navigatorLike.userAgentData.mobile;
  }

  const userAgent = navigatorLike?.userAgent ?? "";
  const isMobileUserAgent = /android|iphone|ipad|ipod|mobile|windows phone/i.test(userAgent);
  const isIPadDesktopUserAgent = navigatorLike?.platform === "MacIntel"
    && (navigatorLike?.maxTouchPoints ?? 0) > 1;
  return isMobileUserAgent || isIPadDesktopUserAgent;
}

function getHardwareLimit(deviceMemory, hardwareConcurrency) {
  if (!Number.isFinite(deviceMemory) || deviceMemory <= 0
    || !Number.isFinite(hardwareConcurrency) || hardwareConcurrency <= 0) return null;
  const tier = QUEUE_CAPACITY_CONFIG.hardwareTiers.find(
    ({ threads, memoryGb }) => hardwareConcurrency >= threads && deviceMemory >= memoryGb,
  );
  const fallbackTier = QUEUE_CAPACITY_CONFIG.hardwareTiers[
    QUEUE_CAPACITY_CONFIG.hardwareTiers.length - 1
  ];
  return tier?.maxImages ?? fallbackTier.maxImages;
}

export function getBenchmarkLimit(milliseconds) {
  if (!Number.isFinite(milliseconds) || milliseconds < 0) return QUEUE_CAPACITY_CONFIG.fallbackLimit;
  const tier = QUEUE_CAPACITY_CONFIG.benchmarkTiers.find(
    ({ maxMilliseconds }) => milliseconds < maxMilliseconds,
  );
  const fallbackTier = QUEUE_CAPACITY_CONFIG.hardwareTiers[
    QUEUE_CAPACITY_CONFIG.hardwareTiers.length - 1
  ];
  return tier?.maxImages ?? fallbackTier.maxImages;
}

export function fitFilesIntoQueue(files, existingCount, limit) {
  const capacity = Math.max(0, limit - existingCount);
  const incoming = Array.from(files);
  return {
    accepted: incoming.slice(0, capacity),
    skippedCount: Math.max(0, incoming.length - capacity),
  };
}

export function runJpegEncodeBenchmark(documentLike = globalThis.document) {
  return new Promise((resolve, reject) => {
    let canvas;
    let settled = false;
    let timeoutId;
    const finish = (error, elapsed) => {
      if (settled) return;
      settled = true;
      globalThis.clearTimeout(timeoutId);
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
      if (error) reject(error);
      else resolve(elapsed);
    };

    try {
      canvas = documentLike?.createElement("canvas");
      if (!canvas) throw new Error("Canvas is unavailable");

      canvas.width = QUEUE_CAPACITY_CONFIG.benchmarkWidth;
      canvas.height = QUEUE_CAPACITY_CONFIG.benchmarkHeight;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("Canvas encoding is unavailable");

      const image = context.createImageData(canvas.width, canvas.height);
      const pixels = image.data;
      let seed = 0x12345678;
      for (let index = 0; index < pixels.length; index += 4) {
        seed ^= seed << 13;
        seed ^= seed >>> 17;
        seed ^= seed << 5;
        pixels[index] = seed & 0xff;
        pixels[index + 1] = (seed >>> 8) & 0xff;
        pixels[index + 2] = (seed >>> 16) & 0xff;
        pixels[index + 3] = 0xff;
      }
      context.putImageData(image, 0, 0);

      const startedAt = globalThis.performance.now();
      timeoutId = globalThis.setTimeout(
        () => finish(new Error("JPEG encode benchmark timed out")),
        QUEUE_CAPACITY_CONFIG.benchmarkTimeoutMilliseconds,
      );
      canvas.toBlob((blob) => {
        const elapsed = globalThis.performance.now() - startedAt;
        if (!blob || blob.type !== "image/jpeg") {
          finish(new Error("JPEG encoding failed"));
          return;
        }
        finish(null, elapsed);
      }, "image/jpeg", QUEUE_CAPACITY_CONFIG.benchmarkJpegQuality);
    } catch (error) {
      finish(error);
    }
  });
}

export async function detectQueueLimit(
  navigatorLike = globalThis.navigator,
  benchmark = runJpegEncodeBenchmark,
) {
  const mobile = isMobileDevice(navigatorLike);
  let limit = QUEUE_CAPACITY_CONFIG.fallbackLimit;

  try {
    if (navigatorLike && "deviceMemory" in navigatorLike) {
      if (!Number.isFinite(navigatorLike.deviceMemory)) {
        return mobile ? Math.min(limit, QUEUE_CAPACITY_CONFIG.mobileLimit) : limit;
      }
      limit = getHardwareLimit(navigatorLike.deviceMemory, navigatorLike.hardwareConcurrency)
        ?? QUEUE_CAPACITY_CONFIG.fallbackLimit;
    } else {
      limit = getBenchmarkLimit(await benchmark());
    }
  } catch {
    limit = QUEUE_CAPACITY_CONFIG.fallbackLimit;
  }

  return mobile ? Math.min(limit, QUEUE_CAPACITY_CONFIG.mobileLimit) : limit;
}

export function getQueueLimit(
  navigatorLike = globalThis.navigator,
  benchmark = runJpegEncodeBenchmark,
  storage = getBrowserStorage(),
) {
  if (!cachedDetection) {
    const hasDeviceMemory = navigatorLike && "deviceMemory" in navigatorLike;
    if (hasDeviceMemory) {
      cachedDetection = detectQueueLimit(navigatorLike, benchmark);
    } else {
      const cachedBenchmark = readCachedBenchmark(storage);
      cachedDetection = cachedBenchmark !== null
        ? detectQueueLimit(navigatorLike, async () => cachedBenchmark)
        : Promise.resolve().then(benchmark).then((milliseconds) => {
          storeBenchmark(storage, milliseconds);
          return detectQueueLimit(navigatorLike, async () => milliseconds);
        }).catch(() => detectQueueLimit(navigatorLike, async () => {
          throw new Error("JPEG encode benchmark failed");
        }));
    }
  }
  return cachedDetection;
}
