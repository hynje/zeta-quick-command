import { describe, expect, it } from "vitest";
import { DEFAULT_EMOJIS, insertAtSelection, parseEmojis, sanitizeEmojis } from "../src/shared/emoji";

describe("insertAtSelection", () => {
  it("커서 위치에 넣고 커서는 넣은 글자 뒤로", () => {
    expect(insertAtSelection("안녕하세요", 2, 2, "😊")).toEqual({ text: "안녕😊하세요", selStart: 4, selEnd: 4 });
  });

  it("선택 영역은 이모지로 바꾼다 (거꾸로 선택해도)", () => {
    expect(insertAtSelection("abcde", 4, 1, "🔥")).toEqual({ text: "a🔥e", selStart: 3, selEnd: 3 });
  });

  it("맨 앞·맨 끝, 변이 선택자가 붙은 ❤️ 길이도 그대로 계산", () => {
    expect(insertAtSelection("", 0, 0, "❤️")).toEqual({ text: "❤️", selStart: 2, selEnd: 2 });
    expect(insertAtSelection("a", 1, 1, "👍")).toEqual({ text: "a👍", selStart: 3, selEnd: 3 });
  });
});

describe("parseEmojis", () => {
  it("공백으로 나누고, 붙여 쓴 것도 글자 단위로 나눈다", () => {
    expect(parseEmojis(" 😊 😂😡\n❤️ ")).toEqual(["😊", "😂", "😡", "❤️"]);
  });

  it("피부색·가족 같은 합성 이모지는 쪼개지 않는다", () => {
    expect(parseEmojis("👍🏻👨‍👩‍👧")).toEqual(["👍🏻", "👨‍👩‍👧"]);
  });

  it("중복은 한 번만", () => {
    expect(parseEmojis("🔥 🔥 ★")).toEqual(["🔥", "★"]);
  });
});

describe("sanitizeEmojis", () => {
  it("저장값이 없거나 비었거나 배열이 아니면 기본값", () => {
    expect(sanitizeEmojis(undefined)).toEqual(DEFAULT_EMOJIS);
    expect(sanitizeEmojis([])).toEqual(DEFAULT_EMOJIS);
    expect(sanitizeEmojis("😊")).toEqual(DEFAULT_EMOJIS);
  });

  it("문자열이 아닌 항목·빈칸은 버리고 글자 단위로 정리", () => {
    expect(sanitizeEmojis(["😊", 3, " ", "🔥🔥"])).toEqual(["😊", "🔥"]);
  });

  it("최대 개수 제한", () => {
    const many = Array.from({ length: 80 }, (_, i) => String.fromCodePoint(0x1f600 + i));
    expect(sanitizeEmojis(many)).toHaveLength(60);
  });
});
