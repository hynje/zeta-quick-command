// assets/icon/*.svg → public/icons/icon{16,32,48,128}.png (rsvg-convert 필요: brew install librsvg)
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";

mkdirSync("public/icons", { recursive: true });
// 작은 크기는 선을 픽셀에 맞춘 별도 원본을 씀
const sources = { 16: "icon-small.svg", 32: "icon-small.svg", 48: "icon-large.svg", 128: "icon-large.svg" };
for (const [size, file] of Object.entries(sources)) {
  execFileSync("rsvg-convert", ["-w", size, "-h", size, `assets/icon/${file}`, "-o", `public/icons/icon${size}.png`]);
}
console.log("public/icons 갱신 완료");
