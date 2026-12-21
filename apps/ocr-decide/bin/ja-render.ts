import { enableCompileCache } from "node:module";

enableCompileCache();

const { runJaRender } = await import("#/compare-ocr-engines/index.server.ts");

runJaRender();
