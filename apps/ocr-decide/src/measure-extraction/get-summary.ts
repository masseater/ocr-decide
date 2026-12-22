import { publicAccess, queryService } from "@r_masseater/plover";
import { Effect, Schema } from "effect";

import { SummarySchema } from "./summary-schema.ts";
import summaryJson from "./summary.json" with { type: "json" };

/** @stability experimental */
export class GetSummary extends queryService<GetSummary>()({
  access: publicAccess(),
  success: SummarySchema,
  staleTime: "Infinity",
}) {}

/**
 * @hime5 ocr-decide.measure-extraction.get-summary.get-summary-layer
 * @stability experimental
 */
export const getSummaryLayer = GetSummary.toLayer(
  Effect.succeed(() => Schema.decodeUnknownEffect(SummarySchema)(summaryJson).pipe(Effect.orDie)),
);
