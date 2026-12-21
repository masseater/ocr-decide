import type { HtmlElement } from "@r_masseater/plover/ui";
import { Array as Arr, pipe } from "effect";
import type { Html } from "effect/ui/html";

import { messages } from "#/messages.ts";
import { ValueTable } from "#/ui/index.ts";

import type { Summary } from "./summary-schema.ts";
import { keyOf, wayOf } from "./summary.ts";
import { tablesOf } from "./tables.ts";

/** @stability experimental */
export const SummaryTables = <Msg>({
  html,
  summary,
}: Readonly<{ html: Html.H<Msg>; summary: Summary }>): readonly HtmlElement<Msg, "section">[] =>
  pipe(
    tablesOf(summary),
    Arr.map(({ id, title, columns }) =>
      ValueTable({
        html,
        id,
        title,
        corner: messages.text("measurementsWay"),
        rows: summary.runs,
        columns,
        rowKey: keyOf,
        rowLabel: wayOf,
      }),
    ),
  );
