import type { NextConfig } from "next";
import { loadEnvConfig } from "@next/env";
import { resolve } from "node:path";

// One .env at the repo root serves every app and package.
const root = resolve(import.meta.dirname, "../..");
loadEnvConfig(root, process.env.NODE_ENV !== "production");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const transpilePackages = ["@vizamore/core", "@vizamore/db", "@vizamore/auth", "@vizamore/mail", "@vizamore/ui"];

// Route files named *.node.ts(x) only exist where there is a server (file
// downloads, uploads, the dev mailbox); the review build leaves them out.
const serverPageExtensions = ["tsx", "ts", "node.tsx", "node.ts"];

const liveConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: root,
  pageExtensions: serverPageExtensions,
  transpilePackages,
  serverExternalPackages: ["pg", "@prisma/adapter-pg", "nodemailer", "sharp"],
  poweredByHeader: false,
  // The dev-only "N" badge sat on top of the phone tab bar.
  devIndicators: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 80, 85],
    deviceSizes: [390, 640, 828, 1080, 1280, 1600, 1920, 2560],
  },
  experimental: {
    // Messages carry up to five 10 MB files.
    serverActions: { bodySizeLimit: "55mb" },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

/**
 * Review build (DEMO=1, see GITHUB-REVIEW.md): a static export for GitHub
 * Pages. Server actions, data and sessions are swapped for in-browser stand-ins
 * under src/demo, so the site can be clicked through with no backend.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const demoSwaps: [RegExp, string][] = [
  [/[\\/]lib[\\/]actions[\\/](account|careers|enquiry|messages|push|track)(\.ts)?$/, "demo/actions/$1.ts"],
  [/[\\/]lib[\\/]data(\.ts)?$/, "demo/data.ts"],
  [/[\\/]lib[\\/]session(\.ts)?$/, "demo/session.ts"],
];

const demoConfig: NextConfig = {
  output: "export",
  // Next 16 writes the static export into distDir.
  distDir: "out",
  trailingSlash: true,
  basePath: basePath || undefined,
  pageExtensions: ["tsx", "ts"],
  transpilePackages,
  images: { loader: "custom", loaderFile: "./src/demo/image-loader.ts" },
  env: { NEXT_PUBLIC_DEMO: "1", NEXT_PUBLIC_BASE_PATH: basePath },
  webpack(config, { webpack }) {
    const src = resolve(import.meta.dirname, "src");
    config.plugins.push(
      new webpack.NormalModuleReplacementPlugin(/.*/, (res: { request: string; context?: string; createData?: { resource?: string } }) => {
        const target = res.createData?.resource ?? "";
        for (const [re, to] of demoSwaps) {
          const m = target.match(re);
          if (m && res.createData) {
            res.createData.resource = resolve(src, to.replace("$1", m[1] ?? ""));
            return;
          }
        }
      }),
    );
    // No database or mail server on a static host.
    config.resolve.alias = {
      ...config.resolve.alias,
      "@vizamore/db$": resolve(src, "demo/db-stub.ts"),
      "@vizamore/mail$": resolve(src, "demo/db-stub.ts"),
    };
    return config;
  },
};

export default process.env.DEMO === "1" ? demoConfig : liveConfig;
