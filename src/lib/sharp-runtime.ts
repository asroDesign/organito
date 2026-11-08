type Sharp = typeof import("sharp");

let sharpPromise: Promise<Sharp> | undefined;

/** Load the native image engine only for image work and bound its caches/threads. */
export function getSharp(): Promise<Sharp> {
  if (!sharpPromise) {
    sharpPromise = import("sharp").then((loaded) => {
      const sharp = (loaded as unknown as { default: Sharp }).default;
      const configuredConcurrency = Number(process.env.SHARP_CONCURRENCY) || 2;
      const configuredCacheMb = Number(process.env.SHARP_CACHE_MB) || 32;
      sharp.concurrency(Math.max(1, Math.min(4, configuredConcurrency)));
      sharp.cache({ memory: Math.max(8, Math.min(128, configuredCacheMb)), files: 0, items: 50 });
      return sharp;
    });
  }
  return sharpPromise;
}
