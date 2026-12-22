import { Effect, Array as Arr, pipe } from "effect";
import { Command } from "effect/cli";

import { outcomeOf, Results, resultsLayer } from "#/measure-extraction/measure-documents/index.ts";

/** @hime5 ocr-decide.measure-extraction.invoice-rescore-command.rescore */
const rescore = Effect.gen(function* rescore() {
  const results = yield* Results;
  const documents = yield* results.documents;
  const details = yield* results.details;
  yield* results.writeSummary({
    outcomes: pipe(
      details,
      Arr.map((detail) => outcomeOf(detail)),
    ),
    documents,
  });
});

/**
 * @hime5 ocr-decide.measure-extraction.invoice-rescore-command.invoice-rescore
 * @internal
 */
export const invoiceRescore = Command.make("rescore", {}, () => rescore).pipe(
  Command.provide(resultsLayer),
);
