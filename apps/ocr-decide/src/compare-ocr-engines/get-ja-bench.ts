import { publicAccess, queryService } from "@r_masseater/plover";
import { Effect, Schema } from "effect";

import { JaBenchSummarySchema } from "./ja-bench-schema.ts";
import jaBenchJson from "./ja-bench.json" with { type: "json" };

/** @stability experimental */
export class GetJaBench extends queryService<GetJaBench>()({
  access: publicAccess(),
  success: JaBenchSummarySchema,
  staleTime: "Infinity",
}) {}

/**
 * @hime5 ocr-decide.compare-ocr-engines.get-ja-bench.get-ja-bench-layer
 * @stability experimental
 */
export const getJaBenchLayer = GetJaBench.toLayer(
  Effect.succeed(() =>
    Schema.decodeUnknownEffect(JaBenchSummarySchema)(jaBenchJson).pipe(Effect.orDie),
  ),
);
