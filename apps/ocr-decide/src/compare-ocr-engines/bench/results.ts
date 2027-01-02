import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { Context, Effect, FileSystem, Layer, Schema, Array as Arr, pipe } from "effect";

import { JaBenchSummarySchema } from "#/compare-ocr-engines/ja-bench-schema.ts";
import type { JaBenchSummary } from "#/compare-ocr-engines/ja-bench-schema.ts";
import { WORKSPACE } from "#/ocr-tooling.ts";

import { fileNameOf } from "./engines.ts";
import type { Engine } from "./engines.ts";
import { JaWildTextPagesSchema, SyntheticPagesSchema } from "./page.ts";
import type { Page } from "./page.ts";
import { ResultsError } from "./results-error.ts";

/** @hime5 ocr-decide.compare-ocr-engines.results.indent */
const INDENT = { space: 2 } as const;

/** @hime5 ocr-decide.compare-ocr-engines.results.root */
const ROOT = WORKSPACE;

/** @hime5 ocr-decide.compare-ocr-engines.results.reading-schema */
const ReadingSchema = Schema.Union([
  Schema.Struct({
    id: Schema.String,
    status: Schema.Literal("done"),
    text: Schema.String,
    seconds: Schema.Finite,
    costUsd: Schema.Finite,
  }),
  Schema.Struct({ id: Schema.String, status: Schema.Literal("failed"), reason: Schema.String }),
]);

/** @hime5 ocr-decide.compare-ocr-engines.results.engine-results-schema */
const EngineResultsSchema = Schema.Struct({
  engine: Schema.String,
  machine: Schema.String,
  readings: Schema.Array(ReadingSchema),
});

/** @hime5 ocr-decide.compare-ocr-engines.results.engine-results-json */
const EngineResultsJson = Schema.fromJsonString(EngineResultsSchema, INDENT);

export type Reading = typeof ReadingSchema.Type;

export type EngineResults = typeof EngineResultsSchema.Type;

export class Results extends Context.Service<
  Results,
  {
    readonly pages: Effect.Effect<readonly Page[], ResultsError>;
    readonly read: (engine: Engine) => Effect.Effect<EngineResults, ResultsError>;
    readonly write: (results: EngineResults) => Effect.Effect<void, ResultsError>;
    readonly writeSummary: (summary: JaBenchSummary) => Effect.Effect<void, ResultsError>;
  }
>()("ocr-decide/compare-ocr-engines/bench/results") {}

const asResultsError = (error: Readonly<{ message: string }>): ResultsError =>
  ResultsError.make({ reason: error.message });

const pathOf = (relative: string): string => new URL(relative, ROOT).pathname;

/** @hime5 ocr-decide.compare-ocr-engines.results.summary */
const SUMMARY = new URL("./src/compare-ocr-engines/ja-bench.json", WORKSPACE).pathname;

/** @hime5 ocr-decide.compare-ocr-engines.results.summary-json */
const SummaryJson = Schema.fromJsonString(JaBenchSummarySchema, INDENT);

/** @hime5 ocr-decide.compare-ocr-engines.results.unread */
const UNREAD: readonly Reading[] = [];

const resultsPath = (engine: string): string => pathOf(`results/${fileNameOf(engine)}`);

const withImage = (page: (typeof JaWildTextPagesSchema.Type)[number]): Page => ({
  ...page,
  image: pathOf(`.cache/images/${page.id}.png`),
});

/** @hime5 ocr-decide.compare-ocr-engines.results.make-results */
const makeResults = Effect.gen(function* makeResults() {
  const fs = yield* FileSystem.FileSystem;
  const synthetic = fs.readFileString(pathOf("data/synthetic.json")).pipe(
    Effect.flatMap(Schema.decodeEffect(SyntheticPagesSchema)),
    Effect.map((pages) =>
      pipe(
        pages,
        Arr.map((page): Page => ({
          id: page.id,
          category: page.category,
          truth: pipe(page.lines, Arr.join("\n")),
          image: pathOf(`data/synthetic/${page.id}.png`),
        })),
      ),
    ),
  );
  const jaWildText = fs.readFileString(pathOf("data/jawildtext.json")).pipe(
    Effect.flatMap(Schema.decodeEffect(JaWildTextPagesSchema)),
    Effect.map((pages) => pipe(pages, Arr.map(withImage))),
  );
  return Results.of({
    pages: Effect.all([synthetic, jaWildText], { concurrency: 1 }).pipe(
      Effect.mapBoth({ onSuccess: (groups) => groups.flat(), onFailure: asResultsError }),
    ),
    read: (engine) =>
      fs.readFileString(resultsPath(engine.id)).pipe(
        Effect.flatMap(Schema.decodeEffect(EngineResultsJson)),
        Effect.catchReason("PlatformError", "NotFound", () =>
          Effect.succeed({ engine: engine.id, machine: "", readings: UNREAD }),
        ),
        Effect.mapError(asResultsError),
      ),
    write: (results) =>
      Schema.encodeEffect(EngineResultsJson)(results).pipe(
        Effect.flatMap((text) => fs.writeFileString(resultsPath(results.engine), `${text}\n`)),
        Effect.mapError(asResultsError),
      ),
    writeSummary: (summary) =>
      Schema.encodeEffect(SummaryJson)(summary).pipe(
        Effect.flatMap((text) => fs.writeFileString(SUMMARY, `${text}\n`)),
        Effect.mapError(asResultsError),
      ),
  });
});

/** @hime5 ocr-decide.compare-ocr-engines.results.results-layer */
export const resultsLayer = Layer.effect(Results, makeResults).pipe(Layer.provide(nodeServices));
