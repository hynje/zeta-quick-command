// src/ → dist/ 빌드. `--watch` 로 실행하면 변경 시 자동 재빌드.
import { build, context } from "esbuild";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const watch = process.argv.includes("--watch");
const pkg = JSON.parse(readFileSync("package.json", "utf8"));

function copyPublic() {
  mkdirSync("dist", { recursive: true });
  cpSync("public", "dist", { recursive: true });
  // manifest 버전은 package.json 하나로 관리
  const manifest = JSON.parse(readFileSync("public/manifest.json", "utf8"));
  manifest.version = pkg.version;
  writeFileSync("dist/manifest.json", JSON.stringify(manifest, null, 2));
}

const options = {
  entryPoints: { content: "src/content/index.ts", options: "src/options/index.ts" },
  outdir: "dist",
  bundle: true,
  format: "iife",
  target: "chrome110",
  sourcemap: watch ? "inline" : false,
  minify: !watch,
  logLevel: "info",
  plugins: [{ name: "public", setup(b) { b.onEnd(copyPublic); } }],
};

rmSync("dist", { recursive: true, force: true });
if (watch) {
  const ctx = await context(options);
  await ctx.watch();
  console.log("watching… chrome://extensions 에서 새로고침 버튼으로 반영하세요.");
} else {
  await build(options);
}
