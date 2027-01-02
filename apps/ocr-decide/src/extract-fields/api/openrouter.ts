import { Array as Arr, Effect, Layer, Option, Schema, pipe } from "effect";
import { Base64 } from "effect/encoding";

import { ModelError } from "#/extract-fields/model-error.ts";

import { ModelApi } from "./model-api.ts";
import type { Part } from "./model-api.ts";
import { ENDPOINT, ModelGateway } from "./model-gateway.ts";

/** @hime5 ocr-decide.extract-fields.openrouter.question-id */
const QUESTION_ID = "field";

/** @hime5 ocr-decide.extract-fields.openrouter.no-cost */
const NO_COST = 0;

/** @hime5 ocr-decide.extract-fields.openrouter.no-probability */
const NO_PROBABILITY = 0;

type Gateway = ModelGateway["Service"];

/** @hime5 ocr-decide.extract-fields.openrouter.cost */
const Cost = Schema.Finite.pipe(Schema.NullOr, Schema.optional);

/** @hime5 ocr-decide.extract-fields.openrouter.choice-answer */
const ChoiceAnswer = Schema.Struct({
  type: Schema.Literal("choice"),
  choice: Schema.String,
  probabilities: Schema.optional(Schema.Record(Schema.String, Schema.Finite)),
});

/** @hime5 ocr-decide.extract-fields.openrouter.noul-answer */
const NoulAnswer = Schema.Struct({ type: Schema.Literal("noul"), noul: Schema.Finite });

/** @hime5 ocr-decide.extract-fields.openrouter.decisions */
const Decisions = Schema.Struct({
  answers: Schema.Record(Schema.String, Schema.Union([ChoiceAnswer, NoulAnswer])),
  usage: Schema.Struct({ cost: Cost }),
});

/** @hime5 ocr-decide.extract-fields.openrouter.message */
const Message = Schema.Struct({ content: Schema.String.pipe(Schema.NullOr, Schema.optional) });

/** @hime5 ocr-decide.extract-fields.openrouter.completion */
const Completion = Schema.Struct({
  choices: Schema.Array(Schema.Struct({ message: Message })),
  usage: Schema.optional(Schema.Struct({ cost: Cost })),
});

/** @hime5 ocr-decide.extract-fields.openrouter.question */
type Question =
  | Readonly<{ type: "choice"; instructions: string; criteria: Readonly<Record<string, string>> }>
  | Readonly<{ type: "noul"; instructions: string }>;

/** @hime5 ocr-decide.extract-fields.api.openrouter.answer-tag */
type AnswerTag = Readonly<Pick<typeof ChoiceAnswer.Type | typeof NoulAnswer.Type, "type">>;

const isChoice = (answer: AnswerTag): answer is typeof ChoiceAnswer.Type =>
  answer.type === "choice";

const isNoul = (answer: AnswerTag): answer is typeof NoulAnswer.Type => answer.type === "noul";

const costOf = (cost: number | null | undefined): number =>
  Option.fromNullishOr(cost).pipe(Option.getOrElse(() => NO_COST));

const asModelError = (error: Readonly<{ message: string }>): ModelError =>
  ModelError.make({ reason: error.message });

const encodeBody = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const decodeDecisions = Schema.decodeEffect(Schema.fromJsonString(Decisions));

const decodeCompletion = Schema.decodeEffect(Schema.fromJsonString(Completion));

/** @hime5 ocr-decide.extract-fields.openrouter.content */
type Content =
  | Readonly<{ type: "text"; text: string }>
  | Readonly<{ type: "image_url"; image_url: Readonly<{ url: string }> }>;

const toContent = (part: Part): Content => {
  if (part.type === "text") {
    return part;
  }
  return {
    type: "image_url",
    image_url: { url: `data:image/png;base64,${Base64.encode(part.png)}` },
  };
};

const decide = Effect.fn(function* decide(
  gateway: Gateway,
  request: Readonly<{ model: string; state: string; question: Question }>,
) {
  const sent = yield* encodeBody({
    model: request.model,
    state: request.state,
    questions: { [QUESTION_ID]: request.question },
  }).pipe(Effect.mapError(asModelError));
  const text = yield* gateway.send({ endpoint: ENDPOINT.decisions, body: sent });
  const body = yield* decodeDecisions(text).pipe(Effect.mapError(asModelError));
  return {
    answer: Option.fromNullishOr(body.answers[QUESTION_ID]),
    costUsd: costOf(body.usage.cost),
  };
});

const choose =
  (gateway: Gateway) =>
  ({
    model,
    state,
    instructions,
    options,
  }: Readonly<{
    model: string;
    state: string;
    instructions: string;
    options: Readonly<Record<string, string>>;
  }>): Effect.Effect<
    Readonly<{ choice: string; probability: number; costUsd: number }>,
    ModelError
  > =>
    decide(gateway, {
      model,
      state,
      question: { type: "choice", instructions, criteria: options },
    }).pipe(
      Effect.flatMap(({ answer, costUsd }) =>
        answer.pipe(
          Option.filter(isChoice),
          Option.match({
            onNone: () => Effect.fail(ModelError.make({ reason: `${model} returned no choice` })),
            onSome: ({ choice, probabilities }) =>
              Effect.succeed({
                choice,
                probability: Option.fromNullishOr(probabilities).pipe(
                  Option.flatMap((all) => Option.fromNullishOr(all[choice])),
                  Option.getOrElse(() => NO_PROBABILITY),
                ),
                costUsd,
              }),
          }),
        ),
      ),
    );

const probability =
  (gateway: Gateway) =>
  ({
    model,
    state,
    instructions,
  }: Readonly<{ model: string; state: string; instructions: string }>): Effect.Effect<
    Readonly<{ probability: number; costUsd: number }>,
    ModelError
  > =>
    decide(gateway, { model, state, question: { type: "noul", instructions } }).pipe(
      Effect.flatMap(({ answer, costUsd }) =>
        answer.pipe(
          Option.filter(isNoul),
          Option.match({
            onNone: () =>
              Effect.fail(ModelError.make({ reason: `${model} returned no probability` })),
            onSome: ({ noul }) => Effect.succeed({ probability: noul, costUsd }),
          }),
        ),
      ),
    );

const generateJson =
  (gateway: Gateway) =>
  ({
    model,
    parts,
    jsonSchema,
  }: Readonly<{ model: string; parts: readonly Part[]; jsonSchema: object }>): Effect.Effect<
    Readonly<{ content: string; costUsd: number }>,
    ModelError
  > =>
    encodeBody({
      model,
      messages: [{ role: "user", content: pipe(parts, Arr.map(toContent)) }],
      response_format: {
        type: "json_schema",
        json_schema: { name: "answer", strict: true, schema: jsonSchema },
      },
    }).pipe(
      Effect.mapError(asModelError),
      Effect.flatMap((body) => gateway.send({ endpoint: ENDPOINT.completions, body })),
      Effect.flatMap((text) => decodeCompletion(text).pipe(Effect.mapError(asModelError))),
      Effect.flatMap((body) =>
        Arr.head(body.choices).pipe(
          Option.flatMap(({ message }) => Option.fromNullishOr(message.content)),
          Option.match({
            onNone: () => Effect.fail(ModelError.make({ reason: `${model} returned no text` })),
            onSome: (content) =>
              Effect.succeed({
                content,
                costUsd: Option.fromNullishOr(body.usage).pipe(
                  Option.map(({ cost }) => costOf(cost)),
                  Option.getOrElse(() => NO_COST),
                ),
              }),
          }),
        ),
      ),
      Effect.withSpan("ocr-decide.openrouter.generate", { attributes: { model } }),
    );

export const modelApiOf = (gateway: Gateway): ModelApi["Service"] =>
  ModelApi.of({
    choose: choose(gateway),
    probability: probability(gateway),
    generateJson: generateJson(gateway),
  });

/** @hime5 ocr-decide.extract-fields.openrouter.model-api-layer */
export const modelApiLayer = Layer.effect(ModelApi, ModelGateway.pipe(Effect.map(modelApiOf)));
