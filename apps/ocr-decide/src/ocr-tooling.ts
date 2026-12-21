import { Config, Effect, Option } from "effect";
import type { Scope } from "effect";
import { chromium } from "playwright-core";
import type { Browser, Page } from "playwright-core";

/** @hime5 ocr-decide.ocr-tooling.workspace */
export const WORKSPACE = new URL("../", import.meta.url);

/** @hime5 ocr-decide.ocr-tooling.chromium */
const CHROMIUM = "/opt/pw-browsers/chromium";

/** @hime5 ocr-decide.ocr-tooling.executable-path-of */
const executablePathOf: Effect.Effect<string> = Config.option(
  Config.NonEmptyString("CHROME_PATH"),
).pipe(
  Effect.map(Option.getOrElse(() => CHROMIUM)),
  Effect.orElseSucceed(() => CHROMIUM),
);

/** @hime5 ocr-decide.ocr-tooling.launch-browser */
export const launchBrowser: Effect.Effect<Browser, never, Scope.Scope> = Effect.acquireRelease(
  executablePathOf.pipe(
    Effect.flatMap((executablePath) => Effect.promise(() => chromium.launch({ executablePath }))),
  ),
  (opened) => Effect.promise(() => opened.close()),
);

export const screenshotOf = (
  browser: Browser,
  scale: number,
  load: (page: Page) => Effect.Effect<void>,
): Effect.Effect<Uint8Array> =>
  Effect.acquireUseRelease(
    Effect.promise(() => browser.newPage({ deviceScaleFactor: scale })),
    (page) =>
      load(page).pipe(
        Effect.andThen(Effect.promise(() => page.locator("body").screenshot({ type: "png" }))),
      ),
    (page) => Effect.promise(() => page.close()),
  );
