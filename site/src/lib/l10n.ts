// Project Fluent localization via rhoella (rhoella/rhoella-ts).
// Bundles are built at build time by scripts/generate-l10n-bundles.mjs and
// inlined into the page; the client switches language by applying the bundle.
import bundles from "../data/l10n-bundles.json";

export type Locale = "en" | "zh-Hans" | "zh-Hant";

export const bundleJson = JSON.stringify(bundles);
