import type { verbatim } from "@r_masseater/plover";

import { messages } from "#/messages.ts";

type LocalizedText = ReturnType<typeof verbatim>;

/**
 * @hime5 ocr-decide.samples.samples
 * @stability experimental
 */
export const SAMPLES = [
  { name: "receipt.png", label: (): LocalizedText => messages.text("receipt") },
  { name: "invoice.png", label: (): LocalizedText => messages.text("invoice") },
] as const;
