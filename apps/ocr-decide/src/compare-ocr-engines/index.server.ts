import { Command } from "effect/cli";

import { jaMeasure } from "./ja-measure-command.ts";
import { jaPrepare } from "./ja-prepare-command.ts";
import { jaRender } from "./ja-render-command.ts";
import { jaRescore } from "./ja-rescore-command.ts";

/**
 * @hime5 ocr-decide.compare-ocr-engines.index-server.command
 * @internal
 */
export const command = Command.make("ja").pipe(
  Command.withSubcommands([jaMeasure, jaPrepare, jaRender, jaRescore]),
);
