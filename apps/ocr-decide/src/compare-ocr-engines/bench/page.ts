import { Schema } from "effect";

import { CategoryIdSchema } from "#/compare-ocr-engines/ja-bench-schema.ts";
import type { CategoryId } from "#/compare-ocr-engines/ja-bench-schema.ts";
import { SCAN_CONDITIONS } from "#/scan-conditions.ts";

/** @hime5 ocr-decide.compare-ocr-engines.page.page-conditions */
const PAGE_CONDITIONS = [...SCAN_CONDITIONS, "small"] as const;

/** @hime5 ocr-decide.compare-ocr-engines.page.synthetic-page-schema */
const SyntheticPageSchema = Schema.Struct({
  id: Schema.String,
  category: CategoryIdSchema,
  font: Schema.String,
  writing: Schema.Literals(["horizontal", "vertical"]),
  condition: Schema.Literals(PAGE_CONDITIONS),
  tilt: Schema.optional(Schema.Finite),
  lines: Schema.Array(Schema.String),
});

/** @hime5 ocr-decide.compare-ocr-engines.page.synthetic-pages-schema */
export const SyntheticPagesSchema = SyntheticPageSchema.pipe(Schema.Array, Schema.fromJsonString);

/** @hime5 ocr-decide.compare-ocr-engines.page.ja-wild-text-page-schema */
const JaWildTextPageSchema = Schema.Struct({
  id: Schema.String,
  category: CategoryIdSchema,
  truth: Schema.String,
});

/** @hime5 ocr-decide.compare-ocr-engines.page.ja-wild-text-pages-schema */
export const JaWildTextPagesSchema = JaWildTextPageSchema.pipe(Schema.Array, Schema.fromJsonString);

export type SyntheticPage = typeof SyntheticPageSchema.Type;

/** @hime5 ocr-decide.compare-ocr-engines.page.page */
export interface Page {
  readonly id: string;
  readonly category: CategoryId;
  readonly truth: string;
  readonly image: string;
}
