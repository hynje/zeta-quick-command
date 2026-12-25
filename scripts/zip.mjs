// dist/ 를 크롬 웹 스토어 업로드용 zip 으로 묶음 → release/
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const { name, version } = JSON.parse(readFileSync("package.json", "utf8"));
mkdirSync("release", { recursive: true });
const out = resolve(`release/${name}-v${version}.zip`);
rmSync(out, { force: true });
execFileSync("zip", ["-rq", out, ".", "-x", "*.DS_Store"], { cwd: "dist", stdio: "inherit" });
console.log(`created ${out}`);
