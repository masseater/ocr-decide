import { Effect, FileSystem, Schema } from "effect";
import { Command } from "effect/cli";

import { htmlOf, DocumentsSchema } from "#/measure-extraction/measurement/index.ts";
import { WORKSPACE, launchBrowser, screenshotOf } from "#/ocr-tooling.ts";

/** @hime5 ocr-decide.measure-extraction.invoice-render-command.invoices-directory */
const INVOICES_DIRECTORY = new URL("./data/", WORKSPACE);

/** @hime5 ocr-decide.measure-extraction.invoice-render-command.one-at-a-time */
const ONE_AT_A_TIME = { concurrency: 1 } as const;

/** @hime5 ocr-decide.measure-extraction.invoice-render-command.scale */
const SCALE = { clean: 1.5, degraded: 0.75 } as const;

/** @hime5 ocr-decide.measure-extraction.invoice-render-command.render */
const render = Effect.gen(function* render() {
  const fs = yield* FileSystem.FileSystem;
  const documents = yield* fs
    .readFileString(new URL("./documents.json", INVOICES_DIRECTORY).pathname)
    .pipe(Effect.flatMap(Schema.decodeEffect(DocumentsSchema)));
  const browser = yield* launchBrowser;
  yield* Effect.forEach(
    documents,
    (document) =>
      Effect.gen(function* screenshot() {
        const image = yield* screenshotOf(browser, SCALE[document.condition], (page) =>
          Effect.promise(() => page.setContent(htmlOf(document))),
        );
        yield* fs.writeFile(new URL(`${document.id}.png`, INVOICES_DIRECTORY).pathname, image);
      }).pipe(Effect.withSpan("ocr-measure.render", { attributes: { id: document.id } })),
    ONE_AT_A_TIME,
  );
});

/**
 * @hime5 ocr-decide.measure-extraction.invoice-render-command.invoice-render
 * @internal
 */
export const invoiceRender = Command.make("render", {}, () => render.pipe(Effect.scoped));
