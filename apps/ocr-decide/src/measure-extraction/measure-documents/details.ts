import { Schema } from "effect";

import { METHODS } from "#/extract-fields/index.ts";
import type { FieldValue } from "#/extract-fields/index.ts";

import { labelOf } from "./outcome.ts";
import type { Outcome } from "./outcome.ts";

/** @hime5 ocr-decide.measure-extraction.details.field-value-schema */
const FieldValueSchema = Schema.Union([
  Schema.Struct({ status: Schema.Literal("found"), text: Schema.String }),
  Schema.Struct({ status: Schema.Literal("missing") }),
]);

/** @hime5 ocr-decide.measure-extraction.details.values-schema */
const ValuesSchema = Schema.Union([
  Schema.Record(Schema.String, FieldValueSchema),
  Schema.Struct({ failed: Schema.String }),
]);

/** @hime5 ocr-decide.measure-extraction.details.detail-schema */
const DetailSchema = Schema.Struct({
  id: Schema.String,
  method: Schema.Literals(METHODS),
  model: Schema.String,
  seconds: Schema.Finite,
  costUsd: Schema.Finite,
  values: ValuesSchema,
});

/** @hime5 ocr-decide.measure-extraction.details.details-schema */
export const DetailsSchema = Schema.fromJsonString(Schema.Array(DetailSchema), { space: 2 });

export type Detail = typeof DetailSchema.Type;

const isFailure = (values: Detail["values"]): values is Readonly<{ failed: string }> =>
  "failed" in values && typeof values.failed === "string";

export const detailOf = (outcome: Outcome): Detail => {
  const { id, method, model, seconds, costUsd, extraction } = outcome;
  if (extraction.status === "failed") {
    return { id, method, model, seconds, costUsd, values: { failed: extraction.reason } };
  }
  return { id, method, model, seconds, costUsd, values: extraction.value.values };
};

export const outcomeOf = (detail: Detail): Outcome => {
  const { values, ...rest } = detail;
  const base = { ...rest, label: labelOf(rest.model) };
  if (isFailure(values)) {
    return { ...base, extraction: { status: "failed", reason: values.failed } };
  }
  const read: Readonly<Record<string, FieldValue>> = values;
  return {
    ...base,
    extraction: { status: "done", value: { values: read, costUsd: rest.costUsd } },
  };
};
