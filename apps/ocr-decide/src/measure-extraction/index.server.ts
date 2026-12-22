import { Command } from "effect/cli";

import { invoiceMeasure } from "./invoice-measure-command.ts";
import { invoiceRender } from "./invoice-render-command.ts";
import { invoiceRescore } from "./invoice-rescore-command.ts";

/**
 * @hime5 ocr-decide.measure-extraction.index-server.command
 * @internal
 */
export const command = Command.make("invoice").pipe(
  Command.withSubcommands([invoiceMeasure, invoiceRender, invoiceRescore]),
);
