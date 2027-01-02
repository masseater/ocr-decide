import { hrefOf } from "@r_masseater/plover";
import { Link, Text } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import { AppRoute } from "#/config/index.ts";

/** @stability experimental */
export const PageLink = <Msg>({
  html,
  route,
}: Readonly<{ html: Html.H<Msg>; route: typeof AppRoute.Type }>): ReturnType<
  Html.H<Msg>["a"]["attr"]
> => Text(Link(html, { href: hrefOf(AppRoute, route) }), { size: "sm" });
