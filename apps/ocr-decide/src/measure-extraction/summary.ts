import type { verbatim } from "@r_masseater/plover";

import { messages } from "#/messages.ts";
import { percent, seconds } from "#/ui/index.ts";

import type { Run } from "./summary-schema.ts";

type LocalizedText = ReturnType<typeof verbatim>;

/** @hime5 ocr-decide.measure-extraction.summary.second-digits */
const SECOND_DIGITS = 1;

/** @hime5 ocr-decide.measure-extraction.summary.none */
const NONE = 0;

/** @stability experimental */
export const secondsOf = (value: number): LocalizedText => seconds(value, SECOND_DIGITS);

/** @stability experimental */
export const rateIn = ({
  rates,
  id,
}: Readonly<{ rates: Readonly<Record<string, number>>; id: string }>): LocalizedText =>
  percent(rates[id] ?? NONE);

export const keyOf = (run: Run): string => `${run.method} ${run.model}`;

/** @stability experimental */
export const wayOf = (run: Run): LocalizedText => {
  if (run.method === "image-generation") {
    return messages.text("wayDirect", { model: run.model });
  }
  if (run.method === "ocr-reread-decision") {
    return messages.text("wayRereadShort", { model: run.model });
  }
  return messages.text("wayOcr", { model: run.model });
};
