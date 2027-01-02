import { assert, it } from "@effect/vitest";
import { Array as Arr, Effect, Ref, Schema, String as Str, pipe } from "effect";

import { ModelError } from "#/extract-fields/model-error.ts";

import type { ModelApi } from "./model-api.ts";
import { ENDPOINT, ModelGateway } from "./model-gateway.ts";
import { modelApiOf } from "./openrouter.ts";

type Sent = Parameters<ModelGateway["Service"]["send"]>[0];

/** @hime5 ocr-decide.extract-fields.openrouter.test.decider */
const DECIDER = "typesafe/jev-1.13";

/** @hime5 ocr-decide.extract-fields.openrouter.test.encoded-picture */
const PICTURE = { bytes: new TextEncoder().encode("png"), address: "data:image/png;base64,cG5n" };

const encode = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const decode = Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown));

const unsendable = (error: Readonly<{ message: string }>): ModelError =>
  ModelError.make({ reason: error.message });

const answering = (sent: Ref.Ref<readonly Sent[]>, answer: unknown): ModelApi["Service"] =>
  modelApiOf(
    ModelGateway.of({
      send: (request) =>
        Ref.update(sent, (all) => [...all, request]).pipe(
          Effect.andThen(encode(answer)),
          Effect.mapError(unsendable),
        ),
    }),
  );

const askedOf = Effect.fn(function* askedOf(sent: Ref.Ref<readonly Sent[]>) {
  const requests = yield* Ref.get(sent);
  return yield* Effect.forEach(
    requests,
    ({ endpoint, body }) => decode(body).pipe(Effect.map((asked) => ({ endpoint, asked }))),
    { concurrency: 1 },
  );
});

it.effect("asks the decisions endpoint and reads the probability of the choice", () =>
  Effect.gen(function* body() {
    const sent = yield* Ref.make<readonly Sent[]>([]);
    const api = answering(sent, {
      answers: { field: { type: "choice", choice: "l1", probabilities: { l0: 0.1, l1: 0.9 } } },
      usage: { input_tokens: 10, output_tokens: 1, cost: 0.002 },
    });
    const chosen = yield* api.choose({
      model: DECIDER,
      state: "a\nb",
      instructions: "the total",
      options: { l0: "a", l1: "b" },
    });
    assert.deepStrictEqual(chosen, { choice: "l1", probability: 0.9, costUsd: 0.002 });
    const asked = yield* askedOf(sent);
    assert.deepStrictEqual(asked, [
      {
        endpoint: ENDPOINT.decisions,
        asked: {
          model: DECIDER,
          state: "a\nb",
          questions: {
            field: { type: "choice", instructions: "the total", criteria: { l0: "a", l1: "b" } },
          },
        },
      },
    ]);
  }),
);

it.effect("sends the picture as a data address and returns the text of the answer", () =>
  Effect.gen(function* body() {
    const sent = yield* Ref.make<readonly Sent[]>([]);
    const api = answering(sent, {
      choices: [{ message: { content: "{}" } }],
      usage: { cost: 0.01 },
    });
    const generated = yield* api.generateJson({
      model: "google/gemini-3.5-flash-lite",
      parts: [{ type: "png", png: PICTURE.bytes }],
      jsonSchema: { type: "object" },
    });
    assert.deepStrictEqual(generated, { content: "{}", costUsd: 0.01 });
    const requests = yield* Ref.get(sent);
    const holdsPicture = pipe(
      requests,
      Arr.every(
        ({ endpoint, body: text }) =>
          endpoint === ENDPOINT.completions && Str.includes(PICTURE.address)(text),
      ),
    );
    assert.isTrue(holdsPicture);
  }),
);

it.effect("fails when the answer has no text", () =>
  Effect.gen(function* body() {
    const sent = yield* Ref.make<readonly Sent[]>([]);
    const api = answering(sent, { choices: [] });
    const failed = yield* api
      .generateJson({ model: "unread", parts: [], jsonSchema: {} })
      .pipe(Effect.flip);
    assert.strictEqual(failed.reason, "unread returned no text");
  }),
);
