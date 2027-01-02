import { Context, Schema } from "effect";
import type { Effect } from "effect";

import type { ModelError } from "#/extract-fields/model-error.ts";

/** @hime5 ocr-decide.extract-fields.model-gateway.endpoint */
export const ENDPOINT = {
  decisions: "alpha/decisions",
  completions: "v1/chat/completions",
} as const;

export const EndpointSchema = Schema.Literals([ENDPOINT.decisions, ENDPOINT.completions]);

export class ModelGateway extends Context.Service<
  ModelGateway,
  {
    readonly send: (
      request: Readonly<{ endpoint: typeof EndpointSchema.Type; body: string }>,
    ) => Effect.Effect<string, ModelError>;
  }
>()("ocr-decide/extract-fields/api/model-gateway/ModelGateway") {}
