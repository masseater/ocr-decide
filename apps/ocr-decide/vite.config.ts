import { pathSiteConfig } from "@r_masseater/cloudflare-site/path-site-config";
import { defineConfig, mergeConfig } from "vite-plus";

import { BASE_PATH, COPY } from "./src/config/index.ts";
import { messages } from "./src/messages.ts";

export default mergeConfig(
  pathSiteConfig({
    basePath: BASE_PATH,
    card: { name: COPY.title, description: messages.text("description"), face: "sans" },
  }),
  defineConfig({
    msch: {
      devDependencies: {
        "plover reads the OpenTelemetry packages as optional peers": { use: ["instrumentation"] },
        "plover renders the pages at build time in Miniflare": { dependencies: ["miniflare"] },
      },
    },
    test: { isolate: false },
  }),
);
