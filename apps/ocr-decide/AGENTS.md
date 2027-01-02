# ocr-decide

This workspace is the demo of `ocr-decide` and the commands that measure it. It reads invoices with OCR and decision models and shows the measurements.

The OCR runs in the browser. Model calls go through the `AskModel` command on the Worker to the AI Gateway `ocr-decide`, with the OpenRouter key that the viewer enters. The Worker never stores the key, and `gatewayHeaders` keeps the texts and images out of the gateway's log. The gateway is declared in `infra/cloudflare-account` of masseater/masseater.dev, because the deploy token of this repository cannot write gateways.

`extract-fields` reads the fields of an invoice with OCR and a decision model. `measure-extraction` measures it on invoices and `compare-ocr-engines` compares OCR engines on Japanese. Each of the two holds its result page, its commands and the schema of the summary JSON beside it. `bin/` only starts the commands, through the `index.server.ts` of the module.

Indra OCR, NDLOCR-Lite, PaddleOCR and Surya run only in Python, so they are no longer measured.
