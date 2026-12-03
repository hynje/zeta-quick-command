import { describe, expect, it } from "vitest";
import { renderPreview } from "../src/shared/render";

describe("renderPreview — zeta 서식 (micromark + GFM)", () => {
  it("*텍스트* 는 기울임", () => expect(renderPreview("*웃는다*")).toContain("<em>웃는다</em>"));
  it("**텍스트** 는 볼드", () => expect(renderPreview("**굵게**")).toContain("<strong>굵게</strong>"));
  it("***텍스트*** 는 볼드+기울임", () =>
    expect(renderPreview("***둘다***")).toContain("<em><strong>둘다</strong></em>"));
  it("~텍스트~ 한 개 물결은 취소선", () => expect(renderPreview("~취소~")).toContain("<del>취소</del>"));
  it("텍스트 다음 줄 --- 는 확대체(h2)", () => expect(renderPreview("제목\n---")).toContain("<h2>제목</h2>"));
  it("# 와 ### 제목", () => {
    expect(renderPreview("# 큰")).toContain("<h1>큰</h1>");
    expect(renderPreview("### 작은")).toContain("<h3>작은</h3>");
  });
  it("두 텍스트 사이 *** 는 구분선", () => expect(renderPreview("가\n\n***\n\n나")).toContain("<hr />"));
  it("* 목록과 줄 시작 *지문* 이 섞여도 구분된다", () => {
    const html = renderPreview("* 하나\n\n*지문*");
    expect(html).toContain("<li>하나");
    expect(html).toContain("<em>지문</em>");
  });
  it("`텍스트` 는 인라인 코드 칸", () => expect(renderPreview("`칸`")).toContain("<code>칸</code>"));
  it(">텍스트 는 인용", () => expect(renderPreview(">인용")).toContain("<blockquote>"));
  it('"대사" 와 (OOC: …) 는 더 이상 꾸미지 않는다', () => {
    const html = renderPreview('"안녕" (OOC: 길게)');
    expect(html).not.toContain("zqc-dlg");
    expect(html).not.toContain("zqc-ooc");
  });
  it("HTML 태그는 실행되지 않고 이스케이프된다", () => {
    const html = renderPreview("<script>x</script><img src=x onerror=y>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&lt;img");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<img");
  });
  it("문단 안 줄바꿈은 그대로 줄바꿈", () => expect(renderPreview("첫 줄\n둘째 줄")).toContain("첫 줄<br />"));
  it("코드 블록 안 줄바꿈은 <br> 로 바꾸지 않는다", () => {
    const html = renderPreview("```\na\nb\n```");
    expect(html).toContain("<pre><code>a\nb");
    expect(html).not.toContain("<br");
  });
});

describe("renderPreview — InfoBox 와 {{user}}", () => {
  it("InfoBox 코드 블록은 라벨/값·구역이 있는 카드", () => {
    const html = renderPreview("```InfoBox\n시간: 밤\n[민지]\n기분: 좋음\n```");
    expect(html).toContain("zqc-infobox");
    expect(html).toContain('<span class="zqc-ib-label">시간</span>');
    expect(html).toContain('<span class="zqc-ib-value">밤</span>');
    expect(html).toContain('<div class="zqc-ib-section">민지</div>');
    expect(html).not.toContain("language-InfoBox");
  });
  it("닫는 펜스가 없어도 카드로 보인다", () => {
    const html = renderPreview("```InfoBox\n시간: 밤");
    expect(html).toContain("zqc-infobox");
    expect(html).toContain("밤");
  });
  it(": 없는 줄은 값만 있는 줄", () =>
    expect(renderPreview("```InfoBox\n메모 없음\n```")).toContain(
      '<div class="zqc-ib-row"><span class="zqc-ib-value">메모 없음</span></div>',
    ));
  it("InfoBox 안 HTML 도 이스케이프 유지", () =>
    expect(renderPreview("```InfoBox\n이름: <b>\n```")).toContain("&lt;b&gt;"));
  it("{{user}} 는 강조", () =>
    expect(renderPreview("{{user}}는 웃었다")).toContain('<span class="zqc-user">{{user}}</span>'));
  it("일반 코드 블록은 카드가 아니다", () => expect(renderPreview("```\na: b\n```")).not.toContain("zqc-infobox"));
});

describe("renderPreview — 리뷰 후속", () => {
  it("{{user}} 는 HTML 속성 안에서는 바꾸지 않는다", () => {
    const html = renderPreview("![a{{user}}b](http://x/y.png)");
    expect(html).toContain('alt="a{{user}}b"');
    expect(html).not.toContain('alt="a<span');
  });
  it("InfoBox 카드에 보드 아이콘", () =>
    expect(renderPreview("```InfoBox\na: b\n```")).toContain('class="zqc-ib-icon"'));
});
