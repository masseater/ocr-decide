import { verbatim } from "@r_masseater/plover";
import { Image } from "@r_masseater/plover/ui";
import type { VoidHtmlElement } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import type { Picture } from "#/extraction/index.ts";

/** @stability experimental */
export const PicturePreview = <Msg>({
  html,
  picture,
}: Readonly<{ html: Html.H<Msg>; picture: Picture }>): VoidHtmlElement<Msg, "img"> =>
  Image(html, { src: picture.url, alt: verbatim(picture.name), frame: true, priority: "high" });
