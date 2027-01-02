import { Table, TableBody, TableCell, TableRow, TableRowHead, Text } from "@r_masseater/plover/ui";
import { Array as Arr, pipe } from "effect";
import type { Html } from "effect/ui/html";

import type { Line } from "#/extract/extraction/index.ts";
import { messages } from "#/messages.ts";

const ResultRow = <Msg>(
  html: Html.H<Msg>,
  { label, value }: Line,
): ReturnType<Html.H<Msg>["tr"]["attr"]> =>
  TableRow(html)
    .key(label)
    .children(
      Text(TableRowHead(html), { quiet: true }).children(label),
      TableCell(html).children(value),
    );

/** @stability experimental */
export const ResultTable = <Msg>({
  html,
  lines,
}: Readonly<{ html: Html.H<Msg>; lines: readonly Line[] }>): ReturnType<
  Html.H<Msg>["div"]["attr"]
> => {
  const rows = pipe(
    lines,
    Arr.map((line) => ResultRow(html, line)),
  );
  return Table(html, {
    label: messages.text("result"),
    children: [TableBody(html).children(rows)],
  });
};
