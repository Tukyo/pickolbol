// build.js
import { build } from "esbuild";

build({
  entryPoints: ["src/Main.ts"],        // your main entry file
  bundle: true,
  outfile: "public/build.js",              // final bundled output
  sourcemap: true,
  minify: false,
  platform: "browser",
  target: ["es6"],
  format: "esm",
  logLevel: "info"
}).catch(() => process.exit(1));