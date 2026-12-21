import { enableCompileCache } from "node:module";

enableCompileCache();

const { runJaRescore } = await import("#/compare-ocr-engines/index.server.ts");

runJaRescore();
