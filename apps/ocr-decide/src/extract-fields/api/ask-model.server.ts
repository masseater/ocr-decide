import { env } from "cloudflare:workers";
import { Effect, Schema } from "effect";

import { GATEWAY_ID } from "#/config/index.ts";
import { ModelError } from "#/extract-fields/model-error.ts";

import { AskModel } from "./ask-model.ts";
import { PROVIDER, gatewayHeaders, providerHeaders } from "./gateway-headers.ts";
import type { EndpointSchema } from "./model-gateway.ts";

/** @hime5 ocr-decide.extract-fields.ask-model.bad-gateway */
const BAD_GATEWAY = 502;

const decodeBody = Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown));

const failure = (cause: unknown): ModelError => ModelError.make({ reason: String(cause) });

const relayed = Effect.fn(function* relayed(
  apiKey: string,
  endpoint: typeof EndpointSchema.Type,
  body: string,
) {
  const query = yield* decodeBody(body).pipe(Effect.mapError(failure));
  const response = yield* Effect.tryPromise({
    try: (signal) =>
      env.AI.gateway(GATEWAY_ID).run(
        { provider: PROVIDER, endpoint, headers: providerHeaders(apiKey), query },
        { extraHeaders: gatewayHeaders("demo"), signal },
      ),
    catch: failure,
  });
  const text = yield* Effect.tryPromise({ try: () => response.text(), catch: failure });
  return { status: response.status, text };
});

/**
 * @hime5 ocr-decide.extract-fields.ask-model.live
 * @stability experimental
 */
export const AskModelLive = AskModel.toLayer(({ apiKey, endpoint, body }) =>
  relayed(apiKey, endpoint, body).pipe(
    Effect.match({
      onSuccess: (answer) => answer,
      onFailure: ({ reason }) => ({ status: BAD_GATEWAY, text: reason }),
    }),
  ),
);
