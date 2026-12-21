import { it } from "@effect/vitest";
import { Effect, Schema } from "effect";
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing";

import { messages } from "#/messages.ts";

import { MeasurementsPageNoDeps } from "./measurements-page.ts";
import { SummarySchema } from "./summary-schema.ts";
import summaryJson from "./summary.json" with { type: "json" };

it.effect("shows the title and fills the tables once the summary is loaded", () =>
  Effect.gen(function* body() {
    const summary = yield* Schema.decodeUnknownEffect(SummarySchema)(summaryJson);
    const scene = yield* HtmlScene.make(MeasurementsPageNoDeps, {});
    scene
      .expect(HtmlLocator.role("heading", { level: 1 }))
      .toHaveText(messages.text("measurementsTitle"))
      .loaded("summary", summary)
      .expect(HtmlLocator.role("table"))
      .toExist();
  }),
);
