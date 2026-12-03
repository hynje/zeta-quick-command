import { describe, expect, it } from "vitest";
import { expand, sanitize } from "../src/shared/commands";

describe("expand", () => {
  it("{input} 을 채우고 {cursor} 위치를 돌려준다", () => {
    expect(expand('*{input}* "{cursor}"', "고개를 든다")).toEqual({ text: '*고개를 든다* ""', cursor: 10 });
  });

  it("{cursor} 가 없으면 끝에 커서", () => {
    expect(expand("*{input}*", "a")).toEqual({ text: "*a*", cursor: 3 });
  });
});

describe("sanitize", () => {
  it("이름 정리, 빈 항목·중복 제거", () => {
    expect(
      sanitize([
        { name: " /Act ", label: " 지문 ", template: "*{input}*" },
        { name: "act", template: "x" },
        { name: "", template: "x" },
        { name: "say", template: "" },
      ]),
    ).toEqual([{ name: "Act", label: "지문", template: "*{input}*" }]);
  });
});
