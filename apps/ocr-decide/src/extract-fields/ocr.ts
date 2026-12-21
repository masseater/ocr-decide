import { Effect, Array as Arr, String as Str, pipe } from "effect";
import type { ImageLike, WorkerOptions } from "tesseract.js";

import type { Fragment } from "#/extract-fields/fragment/index.ts";

import { OcrError } from "./ocr-error.ts";

/** @hime5 ocr-decide.extract-fields.ocr.request */
export interface OcrRequest {
  readonly image: Uint8Array;
}

/** @hime5 ocr-decide.extract-fields.ocr.options */
export interface OcrOptions {
  readonly languages?: readonly string[];
  readonly worker?: Partial<WorkerOptions>;
}

/** @hime5 ocr-decide.extract-fields.ocr.default-languages */
const DEFAULT_LANGUAGES = ["jpn", "eng"] as const;

/** @hime5 ocr-decide.extract-fields.ocr.percent */
const PERCENT = 100;

/** @hime5 ocr-decide.extract-fields.ocr.blocks */
const BLOCKS = { blocks: true } as const;

/** @hime5 ocr-decide.extract-fields.ocr.space-between-cjk */
const SPACE_BETWEEN_CJK =
  /(?<=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー])\s+(?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー])/gu;

const readsBytes = (image: Uint8Array): image is Uint8Array & ImageLike =>
  image instanceof Uint8Array;

const failure = (cause: unknown): OcrError => OcrError.make({ reason: String(cause) });

export const readFragments = ({
  image,
  languages = DEFAULT_LANGUAGES,
  worker = {},
}: OcrRequest & OcrOptions): Effect.Effect<readonly Fragment[], OcrError> =>
  Effect.acquireUseRelease(
    Effect.tryPromise({ try: () => import("tesseract.js"), catch: failure }).pipe(
      Effect.flatMap(({ OEM, createWorker }) =>
        Effect.tryPromise({
          try: () => createWorker([...languages], OEM.LSTM_ONLY, worker),
          catch: failure,
        }),
      ),
    ),
    (tesseract) =>
      Effect.succeed(image).pipe(
        Effect.filterOrFail(readsBytes, () => OcrError.make({ reason: "The image is not bytes" })),
        Effect.flatMap((bytes) =>
          Effect.tryPromise({ try: () => tesseract.recognize(bytes, {}, BLOCKS), catch: failure }),
        ),
      ),
    (tesseract) => Effect.promise(() => tesseract.terminate()),
  ).pipe(
    Effect.map(({ data }) =>
      pipe(
        data.blocks ?? [],
        Arr.flatMap((block) => block.paragraphs),
        Arr.flatMap((paragraph) => paragraph.lines),
        Arr.map((line) => ({
          text: pipe(line.text, Str.trim, Str.replaceAll(SPACE_BETWEEN_CJK, "")),
          confidence: line.confidence / PERCENT,
          box: line.bbox,
        })),
        Arr.filter(({ text }) => text !== ""),
      ),
    ),
    Effect.withSpan("ocr-decide.ocr"),
  );
