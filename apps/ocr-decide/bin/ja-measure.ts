import { enableCompileCache } from "node:module";

enableCompileCache();

const { runJaMeasure } = await import("#/compare-ocr-engines/index.server.ts");

runJaMeasure();
