import type { verbatim } from "@r_masseater/plover";

import { METHOD } from "#/extract-fields/index.ts";
import { messages } from "#/messages.ts";
import { percent, seconds } from "#/ui/index.ts";

import type { Run } from "./summary-schema.ts";

type LocalizedText = ReturnType<typeof verbatim>;

/** @hime5 ocr-decide.measure-extraction.summary.second-digits */
const SECOND_DIGITS = 1;

/** @hime5 ocr-decide.measure-extraction.summary.unmeasured-rate */
const UNMEASURED_RATE = 0;

/** @stability experimental */
export const secondsOf = (value: number): LocalizedText => seconds(value, SECOND_DIGITS);

/** @stability experimental */
export const rateIn = ({
  rates,
  id,
}: Readonly<{ rates: Readonly<Record<string, number>>; id: string }>): LocalizedText =>
  percent(rates[id] ?? UNMEASURED_RATE);

export const keyOf = (run: Run): string => `${run.method} ${run.model}`;

/** @stability experimental */
export const wayOf = (run: Run): LocalizedText => {
  if (run.method === METHOD.imageGeneration) {
    return messages.text("wayDirect", { model: run.model });
  }
  if (run.method === METHOD.ocrRereadDecision) {
    return messages.text("wayRereadShort", { model: run.model });
  }
  return messages.text("wayOcr", { model: run.model });
};
