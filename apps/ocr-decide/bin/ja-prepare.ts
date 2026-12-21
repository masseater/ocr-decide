import { enableCompileCache } from "node:module";

enableCompileCache();

const { runJaPrepare } = await import("#/compare-ocr-engines/index.server.ts");

runJaPrepare();
