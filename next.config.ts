import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import path from "node:path";

function savedDeploymentId() {
  try {
    const updatesDir = path.resolve(process.env.UPDATE_STORAGE_DIR || path.join(process.cwd(), "storage", "updates"));
    const release = JSON.parse(readFileSync(path.join(updatesDir, "current-version.json"), "utf8")) as { version?: unknown };
    return typeof release.version === "string" && release.version.trim() ? release.version.trim() : undefined;
  } catch {
    return undefined;
  }
}

const deploymentId = process.env.NEXT_DEPLOYMENT_ID?.trim()
  || process.env.DEPLOYMENT_VERSION?.trim()
  || process.env.GIT_SHA?.trim()
  || process.env.APP_VERSION?.trim()
  || savedDeploymentId();

const nextConfig: NextConfig = {
  // Detect stale browser bundles during self-hosted rolling updates so Next can
  // hard-reload clients instead of sending actions from the previous release.
  ...(deploymentId ? { deploymentId } : {}),
  // Keep generated metadata in <head> for every user agent (including Lighthouse
  // and browser audits), instead of streaming it into <body> after the first HTML.
  htmlLimitedBots: /.*/,
  // Lets the self-hosted update worker build into a temporary directory and
  // switch the production build only after compilation and migrations succeed.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The gallery's custom loader serves only these responsive widths through
  // the media endpoint, which can return an existing derivative or create an
  // optimized WebP/AVIF fallback for legacy uploads.
  images: {
    deviceSizes: [320, 640, 960, 1280, 1600],
    imageSizes: [320],
    // The homepage hero uses Next Image for its gallery-sized media variant.
    // Keep the optimizer limited to this endpoint/query and local static images.
    localPatterns: [
      { pathname: "/api/media/**", search: "?variant=gallery" },
      { pathname: "/images/**", search: "" },
    ],
  },
  // Keep Turbopack rooted in this project; a parent package-lock.json can otherwise
  // make it watch the user's home directory and fail to resolve the app routes.
  turbopack: { root: process.cwd() },
  experimental: {
    // Keep production startup and build concurrency bounded on the small VPS.
    // Pages are loaded when first requested instead of all being retained at boot.
    cpus: 2,
    preloadEntriesOnStart: false,
    // Reserve more RAM for the live app and database while an update build runs.
    turbopackMemoryLimit: 1536 * 1024 * 1024,
    // Keep compiler artifacts on disk so the update worker can reuse them.
    turbopackFileSystemCacheForBuild: true,
    // Turbopack's persistent dev cache can get corrupted (notably on Windows / paths with spaces),
    // after which every compile panics with `PoisonError` in turbopack_ctx.rs. Disabling it keeps dev stable.
    turbopackFileSystemCacheForDev: false,
  },
  async redirects() {
    const configured = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL;
    if (!configured) return [];
    try {
      const canonical = new URL(/^https?:\/\//i.test(configured) ? configured : `https://${configured}`);
      if (canonical.protocol !== "https:" || !canonical.hostname.includes(".") || canonical.hostname === "localhost") return [];
      const host = canonical.hostname.toLowerCase();
      const alias = host.startsWith("www.") ? host.slice(4) : `www.${host}`;
      const redirects: { source: string; destination: string; permanent: boolean; has: ({ type: "host"; value: string } | { type: "header"; key: string; value: string })[] }[] = [];
      redirects.push({ source: "/:path*", has: [{ type: "host", value: alias }], destination: `${canonical.origin}/:path*`, permanent: true });
      redirects.push({ source: "/:path*", has: [{ type: "host", value: host }, { type: "header", key: "x-forwarded-proto", value: "http" }], destination: `${canonical.origin}/:path*`, permanent: true });
      return redirects;
    } catch {
      return [];
    }
  },
};

export default nextConfig;
