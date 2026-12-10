// docs/store/*.svg → 같은 이름의 PNG (웹 스토어 프로모션 타일). rsvg-convert 와 Apple SD Gothic Neo 글꼴 필요(macOS)
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";

for (const f of readdirSync("docs/store").filter((n) => n.endsWith(".svg"))) {
  execFileSync("rsvg-convert", [`docs/store/${f}`, "-o", `docs/store/${f.replace(/\.svg$/, ".png")}`]);
  console.log(`docs/store/${f.replace(/\.svg$/, ".png")}`);
}
