# OCR Decide demo

The demo runs at [masseater.dev/ocr-decide](https://masseater.dev/ocr-decide/).

Open an image of an invoice or a receipt in it, and it reads the fields with the two methods side by side: passing the image to a vision model, and running OCR first and letting a decision model choose the line of each field. The same site shows the measurements of both methods and a [comparison of OCR engines](https://masseater.dev/ocr-decide/ocr-engines) on Japanese text.

The OCR runs in your browser, and you enter your own OpenRouter key for the models. For each call, the browser sends the key and the text or image to the Worker of the site, which passes them to OpenRouter through [Cloudflare AI Gateway](https://developers.cloudflare.com/ai-gateway/). The Worker does not store the key, and the gateway records the model, time and cost of a call without the text or image. Run `vp dev` in this directory to start it locally.

## Japanese OCR comparison

The workspace also compares how well OCR engines and image-capable models read Japanese, to choose the OCR that goes in front of the decision model.

Each of them transcribes Japanese images of two kinds. The first is 24 images drawn for the purpose, three each of horizontal text in Mincho, horizontal text in Gothic, vertical text, mixed Japanese and Latin text, rare kanji and old character forms, small text, degraded scans and handwriting-style fonts. The second is 60 images from [JaWildText](https://huggingface.co/datasets/llm-jp/jawildtext) (Apache-2.0), 20 each of horizontal handwritten notes, vertical handwritten notes and photos of receipts.

Accuracy is one minus the character error rate, averaged per kind of image and then averaged over the kinds. Character F1 ignores the reading order and looks only at missing and extra characters.

Three vision models lead with 94% accuracy and 99% character F1: Gemini 3.8 Flash, Gemini 3.5 Flash Lite and one of the Claude Haiku class. They read vertical text and degraded scans at 100%, vertical handwriting at 87 to 88% and photos of receipts at 68 to 72%, in 1.8 to 7.8 seconds per image. Qwen3.8 Flash follows at 93% in 10.8 seconds, and GPT-6 Luna at 92%, with 91% on degraded scans and 35.5 seconds per image. The OCR engine Surya OCR 2 reaches 91% in 9.7 seconds on an M4 Mac. NDLOCR-Lite 1.3 reads at 86% in 1.1 seconds but only 46% of the degraded scans. PaddleOCR 3.7 reaches 76% and reads degraded scans at 96%, yet manages only 25% of vertical text and 20% of vertical handwriting. Indra OCR 1.1 (64%) and Tesseract 5 through tesseract.js (58%) read vertical text almost not at all, and Tesseract reads only 24% of the receipt photos.

Indra OCR, NDLOCR-Lite, PaddleOCR and Surya run only in Python, so they are no longer measured and keep the numbers of their last run. The full values for every kind of image are on the [comparison page](https://masseater.dev/ocr-decide/ocr-engines).

The measurements run as tasks of this workspace, such as `vp run ja:measure`. `invoice:render` and `ja:render` draw the images with [Playwright](https://playwright.dev) and a Chrome, and `CHROME_PATH` names the binary to use. `ja:prepare` fetches the JaWildText images. `invoice:measure` and `ja:measure` run the engines, the vision models through AI Gateway and OpenRouter, so they need `OPENROUTER_API_KEY`, `CLOUDFLARE_ACCOUNT_ID` and a `CLOUDFLARE_API_TOKEN` with the AI Gateway Run permission, and `ja:measure` skips the pages that are already stored. `invoice:rescore` and `ja:rescore` recompute the scores from the stored outputs without asking any engine again.
