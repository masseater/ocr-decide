import { enableCompileCache } from "node:module";

enableCompileCache();

const { runInvoiceRescore } = await import("#/measure-extraction/index.server.ts");

runInvoiceRescore();
