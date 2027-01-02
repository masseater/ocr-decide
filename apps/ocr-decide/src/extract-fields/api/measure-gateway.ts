import { Config, Effect, Layer, Redacted } from "effect";
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http";
import type { HttpClientResponse } from "effect/http";

import { GATEWAY_ID } from "#/config/index.ts";
import { ModelError } from "#/extract-fields/model-error.ts";

import { answered } from "./answered.ts";
import { PROVIDER, gatewayHeaders, providerHeaders } from "./gateway-headers.ts";
import { ModelGateway } from "./model-gateway.ts";

/** @hime5 ocr-decide.extract-fields.measure-gateway.gateway-origin */
const GATEWAY_ORIGIN = "https://gateway.ai.cloudflare.com/v1";

/** @hime5 ocr-decide.extract-fields.measure-gateway.json */
const JSON_TYPE = "application/json";

/** @hime5 ocr-decide.extract-fields.measure-gateway.settings */
const settings = Config.all({
  account: Config.String("CLOUDFLARE_ACCOUNT_ID"),
  token: Config.Redacted("CLOUDFLARE_API_TOKEN"),
  apiKey: Config.Redacted("OPENROUTER_API_KEY"),
});

const failure = (error: Readonly<{ message: string }>): ModelError =>
  ModelError.make({ reason: error.message });

const read = (response: HttpClientResponse.HttpClientResponse): Effect.Effect<string, ModelError> =>
  response.text.pipe(
    Effect.mapError(failure),
    Effect.flatMap((text) => answered(response.status, text)),
  );

/** @hime5 ocr-decide.extract-fields.measure-gateway.measure-gateway */
export const measureGateway = Layer.effect(
  ModelGateway,
  Effect.gen(function* makeMeasureGateway() {
    const { account, token, apiKey } = yield* settings;
    const client = yield* HttpClient.HttpClient;
    const provider = `${GATEWAY_ORIGIN}/${account}/${GATEWAY_ID}/${PROVIDER}`;
    const headers = {
      ...apiKey.pipe(Redacted.value, providerHeaders),
      ...gatewayHeaders("measure"),
      "cf-aig-authorization": `Bearer ${Redacted.value(token)}`,
    };
    return ModelGateway.of({
      send: ({ endpoint, body }) =>
        HttpClientRequest.post(`${provider}/${endpoint}`).pipe(
          HttpClientRequest.bodyText(body, JSON_TYPE),
          HttpClientRequest.setHeaders(headers),
          client.execute,
          Effect.mapError(failure),
          Effect.flatMap(read),
        ),
    });
  }),
).pipe(Layer.provide(FetchHttpClient.layer));
