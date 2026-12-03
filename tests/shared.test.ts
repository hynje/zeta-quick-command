import { describe, expect, it } from "vitest";
import { expand, sanitize } from "../src/shared/commands";
import { renderPreview } from "../src/shared/render";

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

describe("renderPreview", () => {
  it("지문·대사·OOC 를 꾸민다", () => {
    const html = renderPreview('*웃는다* "안녕" (OOC: 길게)');
    expect(html).toContain('<em class="zqc-narr">웃는다</em>');
    expect(html).toContain('<span class="zqc-dlg">&quot;안녕&quot;</span>');
    expect(html).toContain('<span class="zqc-ooc">(OOC: 길게)</span>');
  });

  it("HTML 을 이스케이프한다", () => {
    expect(renderPreview("<b>*<i>*")).toBe('&lt;b&gt;<em class="zqc-narr">&lt;i&gt;</em>');
  });

  it("줄바꿈을 <br> 로", () => {
    expect(renderPreview("a\nb")).toBe("a<br>b");
  });
});
