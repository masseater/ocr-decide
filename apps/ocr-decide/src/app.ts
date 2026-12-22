import {
  PathSiteStage,
  pathSitePages,
  pathSiteTheme,
} from "@r_masseater/cloudflare-site/path-site-pages";
import { layout, page, pages, verbatim } from "@r_masseater/plover";
import { NotFoundHeading, Main } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import { OcrEnginesPage } from "#/compare-ocr-engines/index.ts";
import { AppRoute, BASE_PATH, COPY } from "#/config/index.ts";
import { BROWSER_SOURCES } from "#/extract-fields/index.ts";
import { ExtractPage } from "#/extract/index.ts";
import { MeasurementsPage } from "#/measure-extraction/index.ts";
import { messages } from "#/messages.ts";

type LocalizedText = ReturnType<typeof verbatim>;

type PageHead = ReturnType<ReturnType<typeof pages>["headOf"]>;

const headOf = (title: () => LocalizedText) => (): PageHead => ({
  title: title(),
  description: messages.text("description"),
});

const NotFound = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["main"]["attr"]> =>
  Main(html, { width: "md" }).children(NotFoundHeading(html));

/**
 * @hime5 ocr-decide.app.app
 * @stability experimental
 */
export const app = pages(AppRoute, {
  shell: layout(AppRoute, {
    name: "SiteStage",
    view: (html, content) => PathSiteStage(html, [content]),
  }),
  pages: {
    Extract: page(ExtractPage, { head: headOf(() => verbatim(COPY.title)) }),
    Measurements: page(MeasurementsPage, {
      head: headOf(() => messages.text("measurements")),
      prefetch: false,
    }),
    OcrEngines: page(OcrEnginesPage, {
      head: headOf(() => messages.text("ocrEngines")),
      prefetch: false,
    }),
  },
  notFound: { head: headOf(() => messages.text("notFound")), view: NotFound },
  i18n: messages,
  theme: pathSiteTheme(),
  ...pathSitePages({
    basePath: BASE_PATH,
    name: COPY.title,
    indexed: false,
    routes: ["/", "/measurements", "/ocr-engines"],
  }),
  csp: BROWSER_SOURCES,
  prerender: [
    AppRoute.print(AppRoute.Extract()),
    AppRoute.print(AppRoute.Measurements()),
    AppRoute.print(AppRoute.OcrEngines()),
  ],
});
