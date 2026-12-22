import { Command } from "effect/cli";

import { resultsLayer } from "#/compare-ocr-engines/bench/index.ts";
import { writeReport } from "#/compare-ocr-engines/report-bench/index.ts";

/**
 * @hime5 ocr-decide.compare-ocr-engines.ja-rescore-command.ja-rescore
 * @internal
 */
export const jaRescore = Command.make("rescore", {}, () => writeReport).pipe(
  Command.provide(resultsLayer),
);
