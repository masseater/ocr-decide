import { runMainWith } from "@r_masseater/node-repo/node-main";

import { resultsLayer } from "#/compare-ocr-engines/bench/index.ts";
import { writeReport } from "#/compare-ocr-engines/report-bench/index.ts";

export const runJaRescore = (): void => {
  runMainWith({ serviceName: "ocr-decide-ja-rescore", services: resultsLayer })(writeReport);
};
