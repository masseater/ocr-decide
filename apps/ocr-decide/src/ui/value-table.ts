import type { verbatim } from "@r_masseater/plover";
import {
  Heading,
  Section,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHead,
} from "@r_masseater/plover/ui";
import { Array as Arr, pipe } from "effect";
import type { Html } from "effect/ui/html";

type LocalizedText = ReturnType<typeof verbatim>;

/** @stability experimental */
export interface Column<Row> {
  readonly id: string;
  readonly label: LocalizedText;
  readonly cell: (row: Row) => LocalizedText;
}

/** @stability experimental */
export interface ValueTableOptions<Msg, Row> {
  readonly html: Html.H<Msg>;
  readonly id: string;
  readonly title: LocalizedText;
  readonly corner: LocalizedText;
  readonly rows: readonly Row[];
  readonly columns: readonly Column<Row>[];
  readonly rowKey: (row: Row) => string;
  readonly rowLabel: (row: Row) => LocalizedText;
}

const HeadingRow = <Msg, Row>({
  html,
  corner,
  columns,
}: Pick<ValueTableOptions<Msg, Row>, "html" | "corner" | "columns">): ReturnType<
  Html.H<Msg>["thead"]["attr"]
> => {
  const heads = pipe(
    columns,
    Arr.map(({ id, label }) => TableHead(html).key(id).children(label)),
  );
  return TableHeader(html).children(
    TableRow(html).children(TableHead(html).children(corner), heads),
  );
};

const DataRow = <Msg, Row>(
  { html, columns, rowKey, rowLabel }: ValueTableOptions<Msg, Row>,
  row: Row,
): ReturnType<Html.H<Msg>["tr"]["attr"]> => {
  const cells = pipe(
    columns,
    Arr.map(({ id, cell }) => TableCell(html, { mono: true }).key(id).children(cell(row))),
  );
  return TableRow(html)
    .key(rowKey(row))
    .children(TableRowHead(html).children(rowLabel(row)), cells);
};

/** @stability experimental */
export const ValueTable = <Msg, Row>(
  options: ValueTableOptions<Msg, Row>,
): ReturnType<Html.H<Msg>["section"]["attr"]> => {
  const { html, id, title, rows } = options;
  const titleId = html.id(`${id}-title`);
  const body = pipe(
    rows,
    Arr.map((row) => DataRow(options, row)),
  );
  const table = Table(html, {
    labelledBy: titleId,
    children: [HeadingRow(options), TableBody(html).children(body)],
  });
  return Section(html.section, { gap: "sm" }).children(
    Heading(html, { level: 2, size: "md" }).id(titleId).children(title),
    table,
  );
};
