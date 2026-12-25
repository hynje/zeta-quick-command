import { afterEach, describe, expect, it } from "vitest";
import { MESSAGES, resolveLang, sanitizeLang, setLang, t } from "../src/shared/i18n";

afterEach(() => setLang("ko"));

describe("resolveLang", () => {
  it("자동: 크롬 언어를 따르고, 지원하지 않는 언어는 영어", () => {
    expect(resolveLang("auto", "ko-KR")).toBe("ko");
    expect(resolveLang("auto", "ja")).toBe("ja");
    expect(resolveLang("auto", "en-US")).toBe("en");
    expect(resolveLang("auto", "fr")).toBe("en");
  });
  it("고른 언어가 크롬 언어보다 우선", () => expect(resolveLang("ja", "ko")).toBe("ja"));
  it("예전 설정(없음)·모르는 값은 자동", () => {
    expect(resolveLang(undefined, "ko")).toBe("ko");
    expect(resolveLang("xx", "ja")).toBe("ja");
    expect(sanitizeLang({})).toBe("auto");
  });
});

describe("문구", () => {
  it.each(["en", "ja"] as const)("%s 문구는 비어 있지 않고 한글이 없다", (lang) => {
    for (const [key, msg] of Object.entries(MESSAGES[lang])) {
      expect(msg, key).not.toBe("");
      expect(msg, key).not.toMatch(/[가-힣]/);
    }
  });
  it("언어마다 치환 자리({…})가 같다", () => {
    const marks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(MESSAGES.ko) as (keyof typeof MESSAGES.ko)[]) {
      expect(marks(MESSAGES.en[key]), key).toEqual(marks(MESSAGES.ko[key]));
      expect(marks(MESSAGES.ja[key]), key).toEqual(marks(MESSAGES.ko[key]));
    }
  });
  it("t 는 현재 언어로, 넘긴 이름만 치환", () => {
    expect(t("save")).toBe("저장");
    setLang("en");
    expect(t("save")).toBe("Save");
    expect(t("emojiSaved", { n: 3 })).toBe("Emoji saved: 3 ✓");
    expect(t("optDesc")).toContain("{input}");
  });
});
