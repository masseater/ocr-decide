/** @hime5 ocr-decide.extract-fields.gateway-headers.repository-url */
const REPOSITORY_URL = "https://github.com/masseater/ocr-decide";

/** @hime5 ocr-decide.extract-fields.gateway-headers.product-name */
const PRODUCT_NAME = "ocr-decide";

/** @hime5 ocr-decide.extract-fields.gateway-headers.provider */
export const PROVIDER = "openrouter";

/** @hime5 ocr-decide.extract-fields.gateway-headers.provider-headers */
type ProviderHeaders = Readonly<{
  Authorization: string;
  "Content-Type": string;
  "HTTP-Referer": string;
  "X-OpenRouter-Title": string;
  "X-OpenRouter-App-Visibility": string;
}>;

export const providerHeaders = (apiKey: string): ProviderHeaders => ({
  Authorization: `Bearer ${apiKey}`,
  "Content-Type": "application/json",
  "HTTP-Referer": REPOSITORY_URL,
  "X-OpenRouter-Title": PRODUCT_NAME,
  "X-OpenRouter-App-Visibility": "hidden",
});

/** @hime5 ocr-decide.extract-fields.gateway-headers.gateway-headers */
type GatewayHeaders = Readonly<{
  "cf-aig-metadata": string;
  "cf-aig-skip-cache": string;
  "cf-aig-collect-log-payload": string;
  "cf-aig-no-wholesale": string;
}>;

export const gatewayHeaders = (caller: "demo" | "measure"): GatewayHeaders => ({
  "cf-aig-metadata": `{"caller":"${PRODUCT_NAME}.${caller}"}`,
  "cf-aig-skip-cache": "true",
  "cf-aig-collect-log-payload": "false",
  "cf-aig-no-wholesale": "true",
});
