# OCR Decide

![OCR Decide logo](.github/logo.svg)

OCR Decide reads the issuer, issue date, total, tax and registration number of an invoice or receipt from its image, for developers who need those fields as data, and its demo runs in the browser on [masseater.dev](https://masseater.dev/ocr-decide/). This repository holds the demo, the TypeScript library behind it, which is not published to npm, and the benchmarks that measure how well the library and the OCR engines read Japanese.

## Usage

Install [Vite+](https://viteplus.dev), which installs the packages and runs every task, and get an API key of [OpenRouter](https://openrouter.ai), which serves the models. Every call goes through [Cloudflare AI Gateway](https://developers.cloudflare.com/ai-gateway/), so you also need the id of the Cloudflare account that the demo is deployed to, which holds the gateway, and an API token of it with the AI Gateway Run permission. The library is written in TypeScript with [Effect](https://effect.website) and runs [Tesseract.js](https://tesseract.projectnaptha.com) for the OCR. The demo uses [plover](https://github.com/masseater/plover) and runs on [Cloudflare Workers](https://developers.cloudflare.com/workers/), deployed with [Alchemy](https://alchemy.run).

```sh
vp install
export OPENROUTER_API_KEY=your-key
export CLOUDFLARE_ACCOUNT_ID=your-account-id
export CLOUDFLARE_API_TOKEN=your-token
vp run -r invoice:measure
```

The last command reads the 20 invoice images of the benchmark with both methods of the library, passing the image to a vision model and running OCR first and letting a decision model choose the line of each field, and writes the accuracy, time and cost of each method. It calls paid models, so it costs money.

Every check of the repository runs through `vp run verify`. The README of the app has the details of the demo and the benchmarks.
