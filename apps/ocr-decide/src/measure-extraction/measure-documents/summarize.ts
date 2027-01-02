import { Array as Arr, Number as Num, Option, Record as Rec, pipe } from "effect";

import { INVOICE_FIELDS } from "#/extract-fields/index.ts";
import { KINDS, truthOf, isCorrect } from "#/measure-extraction/measurement/index.ts";
import type { Document, FieldId } from "#/measure-extraction/measurement/index.ts";
import type { Run } from "#/measure-extraction/summary-schema.ts";
import { SCAN_CONDITIONS } from "#/scan-conditions.ts";

import type { Outcome } from "./outcome.ts";

/** @hime5 ocr-decide.measure-extraction.summarize.kind-labels */
const KIND_LABELS = { receipt: "レシート", invoice: "請求書" } as const;

/** @hime5 ocr-decide.measure-extraction.summarize.condition-labels */
const CONDITION_LABELS = { clean: "", degraded: "（劣化）" } as const;

/** @hime5 ocr-decide.measure-extraction.summarize.unmeasured */
const UNMEASURED = 0;

/** @hime5 ocr-decide.measure-extraction.summarize.field-ids */
const FIELD_IDS: readonly FieldId[] = pipe(
  INVOICE_FIELDS,
  Arr.map(({ id }) => id),
);

/** @hime5 ocr-decide.measure-extraction.summarize.groups */
export const GROUPS = pipe(
  KINDS,
  Arr.flatMap((kind) =>
    pipe(
      SCAN_CONDITIONS,
      Arr.map((condition) => ({
        id: `${kind}-${condition}`,
        label: `${KIND_LABELS[kind]}${CONDITION_LABELS[condition]}`,
      })),
    ),
  ),
);

const groupOf = (document: Document): string => `${document.kind}-${document.condition}`;

const rate = (hits: readonly boolean[]): number => {
  if (hits.length === UNMEASURED) {
    return UNMEASURED;
  }
  return pipe(hits, Arr.filter(Boolean)).length / hits.length;
};

const average = (values: readonly number[]): number => {
  if (values.length === UNMEASURED) {
    return UNMEASURED;
  }
  return Num.sumAll(values) / values.length;
};

const fieldHit = (outcome: Outcome, document: Document, field: FieldId): boolean => {
  if (outcome.extraction.status === "failed") {
    return false;
  }
  return Option.fromNullishOr(outcome.extraction.value.values[field]).pipe(
    Option.exists((value) => isCorrect({ field, value, truth: truthOf({ document, field }) })),
  );
};

const documentOf = (documents: readonly Document[], id: string): Option.Option<Document> =>
  Arr.findFirst(documents, (document) => document.id === id);

const hitsOf = (
  outcomes: readonly Outcome[],
  documents: readonly Document[],
  fieldIds: readonly FieldId[],
): readonly boolean[] =>
  pipe(
    outcomes,
    Arr.flatMap((outcome) =>
      documentOf(documents, outcome.id).pipe(
        Option.match({
          onNone: () =>
            pipe(
              fieldIds,
              Arr.map(() => false),
            ),
          onSome: (document) =>
            pipe(
              fieldIds,
              Arr.map((field) => fieldHit(outcome, document, field)),
            ),
        }),
      ),
    ),
  );

const groupRates = (
  outcomes: readonly Outcome[],
  documents: readonly Document[],
): Readonly<Record<string, number>> =>
  Rec.fromEntries(
    pipe(
      GROUPS,
      Arr.map(({ id }) => {
        const members = pipe(
          outcomes,
          Arr.filter((outcome) =>
            documentOf(documents, outcome.id).pipe(Option.exists((doc) => groupOf(doc) === id)),
          ),
        );
        return [id, rate(hitsOf(members, documents, FIELD_IDS))];
      }),
    ),
  );

const runOf = (outcomes: readonly [Outcome, ...Outcome[]], documents: readonly Document[]): Run => {
  const [first] = outcomes;
  return {
    method: first.method,
    model: first.model,
    label: first.label,
    accuracy: rate(hitsOf(outcomes, documents, FIELD_IDS)),
    byField: Rec.fromEntries(
      pipe(
        FIELD_IDS,
        Arr.map((field) => [field, rate(hitsOf(outcomes, documents, [field]))]),
      ),
    ),
    byGroup: groupRates(outcomes, documents),
    secondsPerDocument: average(
      pipe(
        outcomes,
        Arr.map(({ seconds }) => seconds),
      ),
    ),
    usdPerDocument: average(
      pipe(
        outcomes,
        Arr.map(({ costUsd }) => costUsd),
      ),
    ),
    failed: pipe(
      outcomes,
      Arr.filter(({ extraction }) => extraction.status === "failed"),
    ).length,
  };
};

export const summarize = ({
  outcomes,
  documents,
}: Readonly<{ outcomes: readonly Outcome[]; documents: readonly Document[] }>): readonly Run[] => {
  const groups = Arr.groupBy(outcomes, ({ method, model }) => `${method} ${model}`);
  return pipe(
    Rec.values(groups),
    Arr.map((group) => runOf(group, documents)),
  );
};
