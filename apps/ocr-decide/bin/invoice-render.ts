import { enableCompileCache } from "node:module";

enableCompileCache();

const { runInvoiceRender } = await import("#/measure-extraction/index.server.ts");

runInvoiceRender();
