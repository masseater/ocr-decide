import { Option, Predicate, Schema, pipe } from "effect";
import recognizerPath from "tesseract.js/dist/worker.min.js?url";

/** @hime5 ocr-decide.extract.run-extract.ocr-worker.script-scope */
interface ScriptScope {
  readonly importScripts: (path: string) => void;
}

/** @hime5 ocr-decide.extract.run-extract.ocr-worker.policy-factory */
interface PolicyFactory {
  readonly createPolicy: (
    name: string,
    rules: Readonly<{ createScriptURL: (url: string) => string }>,
  ) => unknown;
}

/** @hime5 ocr-decide.extract.run-extract.ocr-worker.script-scope-schema */
const ScriptScopeSchema = Schema.declare(
  (value): value is ScriptScope =>
    Predicate.hasProperty(value, "importScripts") && Predicate.isFunction(value.importScripts),
);

/** @hime5 ocr-decide.extract.run-extract.ocr-worker.policy-factory-schema */
const PolicyFactorySchema = Schema.declare(
  (value): value is PolicyFactory =>
    Predicate.hasProperty(value, "createPolicy") && Predicate.isFunction(value.createPolicy),
);

/** @hime5 ocr-decide.extract.run-extract.ocr-worker.policies */
const policies = pipe(
  Option.liftPredicate(globalThis, Predicate.hasProperty("trustedTypes")),
  Option.map(({ trustedTypes }) => trustedTypes),
  Option.filter(Schema.is(PolicyFactorySchema)),
);

if (Option.isSome(policies)) {
  policies.value.createPolicy("default", { createScriptURL: (url) => url });
}

/** @hime5 ocr-decide.extract.run-extract.ocr-worker.scope */
const scope = Option.liftPredicate(globalThis, Schema.is(ScriptScopeSchema));

if (Option.isSome(scope)) {
  scope.value.importScripts(recognizerPath);
}
