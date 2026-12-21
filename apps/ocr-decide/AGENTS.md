# ocr-decide

This workspace is the browser demo of `ocr-decide` and the commands that measure it. It reads invoices with OCR and decision models and shows the measurements.

The demo has no server. Viewers enter their own OpenRouter key, and no server keeps or receives it.

`extract-fields` reads the fields of an invoice with OCR and a decision model. `measure-extraction` measures it on invoices and `compare-ocr-engines` compares OCR engines on Japanese. Each of the two holds its result page, its commands and the schema of the summary JSON beside it. `bin/` only starts the commands, through the `index.server.ts` of the module.

Indra OCR, NDLOCR-Lite, PaddleOCR and Surya run only in Python, so they are no longer measured.
