import { SummarySchema } from "@ocr-decide/measurements/schema";
import summaryJson from "@ocr-decide/measurements/summary";
import { Access, Query } from "@r_masseater/plover";
import { Effect, Schema } from "effect";

/** @stability experimental */
export class GetSummary extends Query.Service<GetSummary>()({
  access: Access.public,
  success: SummarySchema,
  staleTime: "Infinity",
}) {}

/**
 * @hime5 ocr-decide.get-summary.get-summary-layer
 * @stability experimental
 */
export const getSummaryLayer = GetSummary.toLayer(
  Effect.succeed(() => Schema.decodeUnknownEffect(SummarySchema)(summaryJson).pipe(Effect.orDie)),
);
