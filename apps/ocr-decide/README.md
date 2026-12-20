# OCR Decide demo

The demo runs in the browser at [masseater.dev/ocr-decide](https://masseater.dev/ocr-decide/).

Open an image of an invoice or a receipt in it, and it reads the fields with the two methods side by side: passing the image to a vision model, and running OCR first and letting a decision model choose the line of each field. The same site shows the measurements of both methods and a [comparison of OCR engines](https://masseater.dev/ocr-decide/ocr-engines) on Japanese text.

The demo has no server of its own. You enter your own OpenRouter key, so no server keeps or receives it. Run `vp dev` in this directory to start it locally.
