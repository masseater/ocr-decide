import { Effect, String as Str } from "effect";

import { ModelError } from "#/extract-fields/model-error.ts";

/** @hime5 ocr-decide.extract-fields.answered.first-failing-status */
const FIRST_FAILING_STATUS = 400;

/** @hime5 ocr-decide.extract-fields.answered.longest-reason */
const LONGEST_REASON = 500;

export const answered = (status: number, text: string): Effect.Effect<string, ModelError> => {
  if (status < FIRST_FAILING_STATUS) {
    return Effect.succeed(text);
  }
  return Effect.fail(
    ModelError.make({ reason: `status ${status}: ${Str.takeLeft(LONGEST_REASON)(text)}` }),
  );
};
