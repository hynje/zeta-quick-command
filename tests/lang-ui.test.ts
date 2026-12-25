import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Palette } from "../src/content/palette";
import { findToken } from "../src/content/token";
import { Toolbar } from "../src/content/toolbar";
import { defaultCommands } from "../src/shared/commands";
import { formatButtons } from "../src/shared/format";
import { setLang } from "../src/shared/i18n";
import { renderPreview } from "../src/shared/render";

beforeEach(() => {
  HTMLElement.prototype.scrollIntoView = () => {};
});
afterEach(() => {
  setLang("ko");
  vi.unstubAllGlobals();
});

describe("채팅창 언어 바꾸기", () => {
  it("상태창 제목·서식 버튼 설명이 현재 언어를 따른다", () => {
    setLang("en");
    expect(renderPreview("```InfoBox\na: b\n```")).toContain("Status</summary>");
    expect(formatButtons()[0].title).toBe("Bold **text**");
    expect(formatButtons().find((b) => b.kind === "enlarge")!.label).toBe("A+");
  });

  it("버튼 줄: 이모지 페이지를 유지한 채 문구만 바뀐다", () => {
    const tb = new Toolbar();
    const page = tb.root.querySelector<HTMLElement>(".zqc-tb-page")!;
    page.click();
    setLang("en");
    tb.refreshLang();
    expect(tb.page).toBe("emoji");
    expect(page.title).toBe("Formatting");
    expect(tb.root.querySelector<HTMLElement>(".zqc-tb-more")!.title).toBe("More");
    expect(tb.root.lang).toBe("en");
  });

  it("팝업: 고른 항목을 유지한 채 문구만 바뀐다", () => {
    const p = new Palette();
    p.show(defaultCommands("ko"), "", true);
    p.move(1);
    setLang("ja");
    p.refreshLang();
    expect(p.selected).toBe(1);
    expect(p.isOpen).toBe(true);
    const key = p.root.querySelector<HTMLElement>(".zqc-key")!;
    expect(key.textContent).toBe("↵ 変換");
    expect(key.title).toContain("Esc で閉じる");
  });
});

describe("일본어 입력", () => {
  it("일본어 글자 바로 뒤 / 는 명령어가 아니다", () => {
    for (const s of ["男/女", "はい/いいえ", "データ/act"]) expect(findToken(s, s.length)).toBeNull();
  });
  it("일본어 문장부호 뒤 / 와 전각 공백은 인식", () => {
    expect(findToken("笑う。/act", 7)?.name).toBe("act");
    expect(findToken("/act　笑う", 7)).toMatchObject({ name: "act", input: "笑う", nameDone: true });
  });
});
