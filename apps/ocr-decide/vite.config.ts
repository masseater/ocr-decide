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
    run: {
      tasks: {
        "invoice:render": "node bin/invoice.ts render",
        "invoice:measure": { command: "node bin/invoice.ts measure", cache: false },
        "invoice:rescore": "node bin/invoice.ts rescore",
        "ja:prepare": "node bin/ja.ts prepare",
        "ja:render": "node bin/ja.ts render",
        "ja:measure": { command: "node bin/ja.ts measure", cache: false },
        "ja:rescore": "node bin/ja.ts rescore",
      },
    },
    test: { isolate: false },
  }),
);
