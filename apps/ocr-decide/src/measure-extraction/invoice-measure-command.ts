import { Effect, Layer } from "effect";
import { Command } from "effect/cli";

import { measureGateway, modelApiLayer } from "#/extract-fields/index.ts";
import {
  measureDocument,
  Results,
  resultsLayer,
} from "#/measure-extraction/measure-documents/index.ts";

/** @hime5 ocr-decide.measure-extraction.invoice-measure-command.one-at-a-time */
const ONE_AT_A_TIME = { concurrency: 1 } as const;

/** @hime5 ocr-decide.measure-extraction.invoice-measure-command.measure */
const measure = Effect.gen(function* measure() {
  const results = yield* Results;
  const documents = yield* results.documents;
  const outcomes = yield* Effect.forEach(
    documents,
    (document) =>
      results.image(document).pipe(Effect.flatMap((image) => measureDocument(document, image))),
    ONE_AT_A_TIME,
  ).pipe(Effect.map((all) => all.flat()));
  yield* results.writeDetails(outcomes);
  yield* results.writeSummary({ outcomes, documents });
});

/** @hime5 ocr-decide.measure-extraction.invoice-measure-command.services */
const services = Layer.mergeAll(modelApiLayer.pipe(Layer.provide(measureGateway)), resultsLayer);

/**
 * @hime5 ocr-decide.measure-extraction.invoice-measure-command.invoice-measure
 * @internal
 */
export const invoiceMeasure = Command.make("measure", {}, () => measure).pipe(
  Command.provide(services),
);
