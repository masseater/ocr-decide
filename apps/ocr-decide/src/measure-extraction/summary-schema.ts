import { Schema } from "effect";

import { METHODS } from "#/extract-fields/index.ts";

const MethodSchema = Schema.Literals(METHODS);

/** @hime5 ocr-decide.measure-extraction.summary-schema.rate-map-schema */
const RateMapSchema = Schema.Record(Schema.String, Schema.Finite);

/** @hime5 ocr-decide.measure-extraction.summary-schema.run-schema */
const RunSchema = Schema.Struct({
  method: MethodSchema,
  model: Schema.String,
  label: Schema.String,
  accuracy: Schema.Finite,
  byField: RateMapSchema,
  byGroup: RateMapSchema,
  secondsPerDocument: Schema.Finite,
  usdPerDocument: Schema.Finite,
  failed: Schema.Finite,
});

/** @hime5 ocr-decide.measure-extraction.summary-schema.summary-schema */
export const SummarySchema = Schema.Struct({
  generatedAt: Schema.String,
  documents: Schema.Finite,
  generatorModel: Schema.String,
  cutoff: Schema.Finite,
  rereadBelow: Schema.Finite,
  fields: Schema.Array(Schema.Struct({ id: Schema.String, label: Schema.String })),
  groups: Schema.Array(Schema.Struct({ id: Schema.String, label: Schema.String })),
  runs: Schema.Array(RunSchema),
});

export type Method = typeof MethodSchema.Type;

export type Run = typeof RunSchema.Type;

export type Summary = typeof SummarySchema.Type;
