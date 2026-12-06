// Lets Node's own test runner load the site's TypeScript: "@/…" addresses and .ts files, through the
// TypeScript compiler the project already has. No extra packages.
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = new URL("../", import.meta.url);

registerHooks({
  resolve(specifier, context, next) {
    const base = specifier.startsWith("@/") ? new URL(specifier.slice(2), root) : specifier.startsWith(".") && context.parentURL ? new URL(specifier, context.parentURL) : null;
    if (base) {
      for (const ending of ["", ".ts", ".tsx"]) {
        const file = fileURLToPath(base) + ending;
        if (/\.tsx?$/.test(file) && existsSync(file)) return { url: pathToFileURL(file).href, shortCircuit: true };
      }
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!/\.tsx?$/.test(url) || url.includes("/node_modules/")) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX }
    });
    return { format: "module", source: outputText, shortCircuit: true };
  }
});
