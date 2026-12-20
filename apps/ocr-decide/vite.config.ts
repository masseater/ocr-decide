import { pathSiteConfig } from "@r_masseater/cloudflare-site/run-tasks";
import { defineConfig, mergeConfig } from "vite-plus";

import { BASE_PATH, COPY } from "./src/config/index.ts";
import { messages } from "./src/messages.ts";

export default mergeConfig(
  pathSiteConfig({
    basePath: BASE_PATH,
    card: { name: COPY.title, description: messages.text("description"), face: "sans" },
  }),
  defineConfig({ test: { isolate: false } }),
);
