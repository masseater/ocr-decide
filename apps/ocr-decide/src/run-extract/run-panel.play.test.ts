import { it } from "@effect/vitest";
import { Effect, Layer, Option } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";

import { DIRECT } from "#/extraction/index.ts";
import { messages } from "#/messages.ts";
import { RunPanelMessage } from "#/run-extract/messages.ts";
import { RunExtract } from "#/run-extract/run-extract.ts";

import { RunPanelNoDeps } from "./run-panel.ts";

/** @hime5 ocr-decide.run-panel.test.props */
const PROPS = {
  picture: Option.some({
    name: "invoice.png",
    url: "/samples/invoice.png",
    source: "/samples/invoice.png",
  }),
  way: DIRECT.key,
};

/** @hime5 ocr-decide.run-panel.test.run */
const RUN = HtmlLocator.role("button", { name: messages.text("run") });

/** @hime5 ocr-decide.run-panel.test.key */
const KEY = HtmlLocator.label(messages.text("apiKey"));

const answering = (
  answer: typeof RunPanelMessage.Type,
): Layer.Layer<RunExtract | TestHost.TestHost> =>
  Layer.merge(
    RunExtract.toLayer(() => Effect.succeed(answer)),
    TestHost.layer(),
  );

/** @hime5 ocr-decide.run-panel.test.failing */
const failing = RunPanelMessage.FailedExtract({ reason: "boom" });

/** @hime5 ocr-decide.run-panel.test.lines */
const lines = RunPanelMessage.SucceededExtract({ lines: [{ label: "合計", value: "1,000" }] });

it.layer(answering(failing))("run panel whose extraction fails", (test) => {
  test.effect("keeps the button disabled until a key is typed", () =>
    Effect.gen(function* body() {
      const play = yield* HtmlPlay.make(RunPanelNoDeps, PROPS);
      yield* play.expect(RUN).toBeDisabled();
      yield* play.type(KEY, "sk-test");
      yield* play.expect(RUN).toBeDisabled(false);
    }),
  );

  test.effect("shows the reason", () =>
    Effect.gen(function* body() {
      const play = yield* HtmlPlay.make(RunPanelNoDeps, PROPS);
      yield* play.type(KEY, "sk-test");
      yield* play.click(RUN);
      yield* play.expect(HtmlLocator.role("alert")).toHaveText("boom");
    }),
  );
});

it.layer(answering(lines))("run panel whose extraction succeeds", (test) => {
  test.effect("runs the extraction with the typed key and shows the lines", () =>
    Effect.gen(function* body() {
      const play = yield* HtmlPlay.make(RunPanelNoDeps, PROPS);
      yield* play.type(KEY, "sk-test");
      yield* play.click(RUN);
      yield* play.expect(HtmlLocator.role("table")).toExist();
      yield* play.expect(HtmlLocator.role("cell")).toHaveText("1,000");
    }),
  );
});
