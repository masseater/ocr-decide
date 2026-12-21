import { enableCompileCache } from "node:module";

enableCompileCache();

const { runInvoiceMeasure } = await import("#/measure-extraction/index.server.ts");

runInvoiceMeasure();
