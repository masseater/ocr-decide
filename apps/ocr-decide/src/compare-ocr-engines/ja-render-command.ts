import { Effect, FileSystem, Schema } from "effect";
import { Command } from "effect/cli";

import { htmlOf, SyntheticPagesSchema } from "#/compare-ocr-engines/bench/index.ts";
import { WORKSPACE, launchBrowser, screenshotOf } from "#/ocr-tooling.ts";

/** @hime5 ocr-decide.compare-ocr-engines.ja-render-command.pages-directory */
const PAGES_DIRECTORY = new URL("./data/", WORKSPACE);

/** @hime5 ocr-decide.compare-ocr-engines.ja-render-command.drafts */
const DRAFTS = new URL("./.cache/html/", WORKSPACE);

/** @hime5 ocr-decide.compare-ocr-engines.ja-render-command.one-at-a-time */
const ONE_AT_A_TIME = { concurrency: 1 } as const;

/** @hime5 ocr-decide.compare-ocr-engines.ja-render-command.scale */
const SCALE = { clean: 2, small: 1, degraded: 1 } as const;

/** @hime5 ocr-decide.compare-ocr-engines.ja-render-command.render */
const render = Effect.gen(function* render() {
  const fs = yield* FileSystem.FileSystem;
  const pages = yield* fs
    .readFileString(new URL("./synthetic.json", PAGES_DIRECTORY).pathname)
    .pipe(Effect.flatMap(Schema.decodeEffect(SyntheticPagesSchema)));
  yield* fs.makeDirectory(DRAFTS.pathname, { recursive: true });
  const browser = yield* launchBrowser;
  yield* Effect.forEach(
    pages,
    (page) =>
      Effect.gen(function* screenshot() {
        const draft = new URL(`${page.id}.html`, DRAFTS);
        yield* fs.writeFileString(draft.pathname, htmlOf(page));
        const image = yield* screenshotOf(browser, SCALE[page.condition], (tab) =>
          Effect.promise(() => tab.goto(draft.href)).pipe(
            Effect.andThen(Effect.promise(() => tab.evaluate("document.fonts.ready"))),
          ),
        );
        yield* fs.writeFile(new URL(`synthetic/${page.id}.png`, PAGES_DIRECTORY).pathname, image);
      }).pipe(Effect.withSpan("ocr-ja-bench.render", { attributes: { id: page.id } })),
    ONE_AT_A_TIME,
  );
});

/**
 * @hime5 ocr-decide.compare-ocr-engines.ja-render-command.ja-render
 * @internal
 */
export const jaRender = Command.make("render", {}, () => render.pipe(Effect.scoped));
