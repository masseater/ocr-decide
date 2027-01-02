import { Effect } from "effect";

import type { ModelApi } from "#/extract-fields/api/index.ts";
import type { Extraction, Field, Fragment } from "#/extract-fields/fragment/index.ts";

import { assignFields } from "./assign.ts";
import type { DecisionModel } from "./assign.ts";
import { extractFromImage, rereadLowConfidence } from "./generate.ts";
import type { ImageError } from "./image-error.ts";
import type { ModelError } from "./model-error.ts";
import type { OcrError } from "./ocr-error.ts";
import { readFragments } from "./ocr.ts";
import type { OcrOptions } from "./ocr.ts";

/** @hime5 ocr-decide.extract-fields.extract.methods-by-name */
export const METHOD = {
  ocrDecision: "ocr-decision",
  ocrRereadDecision: "ocr-reread-decision",
  imageGeneration: "image-generation",
} as const;

export const METHODS = [
  METHOD.ocrDecision,
  METHOD.ocrRereadDecision,
  METHOD.imageGeneration,
] as const;

export type Method = (typeof METHODS)[number];

/** @hime5 ocr-decide.extract-fields.extract.request */
export interface ExtractRequest {
  readonly image: Uint8Array;
  readonly fields: readonly Field[];
  readonly method: Method;
  readonly model: DecisionModel;
  readonly worker: NonNullable<OcrOptions["worker"]>;
}

/** @hime5 ocr-decide.extract-fields.extract.no-cost */
const NO_COST = 0;

const correct = (
  reread: boolean,
  image: Uint8Array,
  fragments: readonly Fragment[],
): Effect.Effect<
  Readonly<{ fragments: readonly Fragment[]; costUsd: number }>,
  ImageError | ModelError,
  ModelApi
> => {
  if (reread) {
    return rereadLowConfidence({ image, fragments });
  }
  return Effect.succeed({ fragments, costUsd: NO_COST });
};

const decide = Effect.fn(function* decide(request: ExtractRequest, reread: boolean) {
  const { image, fields, model, worker } = request;
  const read = yield* readFragments({ image, worker });
  const corrected = yield* correct(reread, image, read);
  const assigned = yield* assignFields({ fragments: corrected.fragments, fields, model });
  const extraction: Extraction = {
    values: assigned.values,
    costUsd: corrected.costUsd + assigned.costUsd,
  };
  return extraction;
});

export const extract = (
  request: ExtractRequest,
): Effect.Effect<Extraction, ImageError | ModelError | OcrError, ModelApi> => {
  if (request.method === METHOD.imageGeneration) {
    return extractFromImage({ image: request.image, fields: request.fields });
  }
  return decide(request, request.method === METHOD.ocrRereadDecision);
};
