import { publicAccess, commandService, lineSchema } from "@r_masseater/plover";
import { Array as Arr, Duration, Effect, Layer, Schema, pipe } from "effect";
import { FetchHttpClient, HttpClient } from "effect/http";

import {
  AskModel,
  INVOICE_FIELDS,
  extract,
  gatewayWithKey,
  modelApiLayer,
} from "#/extract-fields/index.ts";
import { SourceSchema, WAYS, linesOf, pictureBytes } from "#/extract/extraction/index.ts";

import { RunPanelMessage } from "./messages.ts";

/** @hime5 ocr-decide.run-extract.unknown-way */
const UNKNOWN_WAY = { message: "unknown way" } as const;

const reasonOf = (error: Readonly<{ message: string; reason?: string }>): string =>
  error.reason ?? error.message;

/** @stability experimental */
export class RunExtract extends commandService<RunExtract>()({
  impact: "reversible",
  invalidates: () => [],
  access: publicAccess(),
  args: {
    source: SourceSchema,
    apiKey: Schema.Redacted(lineSchema({ max: 500 })),
    way: lineSchema({ max: 100 }),
  },
  success: RunPanelMessage,
  mode: "switch",
  optimistic: false,
  notice: { success: "none" },
}) {}

/**
 * @hime5 ocr-decide.run-extract.run-extract-layer
 * @stability experimental
 */
export const runExtractLayer = RunExtract.toLayer(
  Effect.gen(function* build() {
    const client = yield* HttpClient.HttpClient;
    const ask = yield* AskModel;
    return Effect.fn(
      function* run({ source, apiKey, way }) {
        const found = yield* pipe(
          WAYS,
          Arr.findFirst(({ key }) => key === way),
          Effect.fromOption,
          Effect.mapError(() => UNKNOWN_WAY),
        );
        const bytes = yield* pictureBytes(source).pipe(
          Effect.provideService(HttpClient.HttpClient, client),
        );
        const context = yield* modelApiLayer.pipe(
          Layer.provide(gatewayWithKey(ask, apiKey)),
          Layer.build,
        );
        const { default: workerPath } = yield* Effect.promise(
          () => import("./ocr-worker.ts?worker&url"),
        );
        const [elapsed, { values, costUsd }] = yield* extract({
          image: bytes,
          fields: INVOICE_FIELDS,
          method: found.method,
          model: found.model,
          worker: { workerPath, workerBlobURL: false },
        }).pipe(Effect.timed, Effect.provideContext(context));
        return linesOf({ values, costUsd, seconds: Duration.toSeconds(elapsed) });
      },
      Effect.scoped,
      Effect.match({
        onSuccess: (lines) => RunPanelMessage.SucceededExtract({ lines }),
        onFailure: (error) => RunPanelMessage.FailedExtract({ reason: reasonOf(error) }),
      }),
    );
  }),
);

/**
 * @hime5 ocr-decide.run-extract.run-extract-live
 * @stability experimental
 */
export const runExtractLive = runExtractLayer.pipe(Layer.provide(FetchHttpClient.layer));
