import {
  classified,
  commandService,
  lineSchema,
  linesSchema,
  publicAccess,
} from "@r_masseater/plover";
import { Effect, Layer, Redacted, Schema } from "effect";

import { ModelError } from "#/extract-fields/model-error.ts";

import { answered } from "./answered.ts";
import { EndpointSchema, ModelGateway } from "./model-gateway.ts";

/** @hime5 ocr-decide.extract-fields.ask-model.longest-key */
const LONGEST_KEY = 500;

/** @hime5 ocr-decide.extract-fields.ask-model.longest-body */
const LONGEST_BODY = 14_000_000;

/** @hime5 ocr-decide.extract-fields.ask-model.max-body-bytes */
const MAX_BODY_BYTES = 16_000_000;

/** @stability experimental */
export class AskModel extends commandService<AskModel>()({
  access: publicAccess(),
  impact: "reversible",
  args: {
    apiKey: lineSchema({ max: LONGEST_KEY }).pipe(classified("secret")),
    endpoint: EndpointSchema,
    body: linesSchema({ max: LONGEST_BODY }).pipe(classified("pii")),
  },
  success: Schema.Struct({ status: Schema.Finite, text: Schema.String }),
  invalidates: () => [],
  optimistic: false,
  notice: { success: "none" },
  limits: {
    timeout: "30 seconds",
    rateLimit: { requests: 1200, window: "1 minute" },
    maxBodyBytes: MAX_BODY_BYTES,
  },
}) {}

type Asked = ReturnType<AskModel["Service"]>;

/** @stability experimental */
export const gatewayWithKey = (
  ask: AskModel["Service"],
  apiKey: Redacted.Redacted,
): Layer.Layer<ModelGateway, never, Effect.Services<Asked>> =>
  Layer.effect(
    ModelGateway,
    Effect.context<Effect.Services<Asked>>().pipe(
      Effect.map((context) =>
        ModelGateway.of({
          send: (request) =>
            ask({ ...request, apiKey: Redacted.value(apiKey) }).pipe(
              Effect.provideContext(context),
              Effect.catchDefect((defect) =>
                Effect.fail(ModelError.make({ reason: String(defect) })),
              ),
              Effect.flatMap(({ status, text }) => answered(status, text)),
            ),
        }),
      ),
    ),
  );
