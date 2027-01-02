import { ploverPathSite } from "@r_masseater/cloudflare-site/path-site";
import { tracedStackProps } from "@r_masseater/cloudflare-site/traced-providers";
import { Stack } from "alchemy";
import { Effect } from "effect";

import { APP_NAME, requireAppPrefix } from "./src/app-name.ts";
import { BASE_PATH } from "./src/config/index.ts";

/** @hime5 ocr-decide.alchemy-run.web-env */
export type WebEnv = Readonly<{ AI: Ai }>;

export default Stack(
  APP_NAME,
  tracedStackProps(),
  Effect.gen(function* stack() {
    const site = yield* ploverPathSite(BASE_PATH);
    yield* site.bind("Models", { bindings: [{ type: "ai", name: "AI" }] });
    yield* requireAppPrefix;
    return { url: site.url };
  }),
);
