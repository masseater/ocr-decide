import { lineSchema } from "@r_masseater/plover";
import { Schema } from "effect";

/** @hime5 ocr-decide.picture.address-length */
const ADDRESS_LENGTH = 2048;

/** @hime5 ocr-decide.picture.source-schema */
export const SourceSchema = Schema.Union([
  lineSchema({ max: ADDRESS_LENGTH }),
  Schema.instanceOf(File),
]);

export type Source = typeof SourceSchema.Type;

/** @hime5 ocr-decide.picture.picture-schema */
export const PictureSchema = Schema.Struct({
  name: Schema.String,
  url: Schema.String,
  source: SourceSchema,
});

export type Picture = typeof PictureSchema.Type;
