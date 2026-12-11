import { describe, expect, it } from "vitest";
import { expand, sanitize } from "../src/shared/commands";

describe("expand", () => {
  it("{input} 을 채우고 {cursor} 위치를 돌려준다", () => {
    expect(expand('*{input}* "{cursor}"', "고개를 든다")).toEqual({ text: '*고개를 든다* ""', cursor: 10 });
  });

  it("{cursor} 가 없으면 끝에 커서", () => {
    expect(expand("*{input}*", "a")).toEqual({ text: "*a*", cursor: 3 });
  });

  it("내용 없이 적용하면 {cursor} 대신 {input} 자리(기호 사이)에 커서", () => {
    expect(expand("*{input}*{cursor}", "")).toEqual({ text: "**", cursor: 1 });
    expect(expand("*('{input}')*{cursor}", "")).toEqual({ text: "*('')*", cursor: 3 });
    expect(expand("*(OOC: {input})*{cursor}", "")).toEqual({ text: "*(OOC: )*", cursor: 7 });
    expect(expand("*시간이 흘러 {input}.*\n{cursor}", "")).toEqual({ text: "*시간이 흘러 .*\n", cursor: 8 });
  });

  it("내용이 없어도 {input} 이 없는 템플릿은 {cursor} 그대로", () => {
    expect(expand("---\n{cursor}", "")).toEqual({ text: "---\n", cursor: 4 });
  });

  it("{cursor} 가 {input} 앞에 있어도 위치 계산이 맞다", () => {
    expect(expand('"{cursor}" *{input}*', "")).toEqual({ text: '"" **', cursor: 4 });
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
