import { describe, expect, it } from "vitest";
import { DEFAULT_COMMANDS } from "../src/shared/commands";
import { findToken, isMentionAtCaret, matchCommands } from "../src/content/token";

const at = (text: string) => findToken(text, text.length);

describe("findToken", () => {
  it("줄 처음의 /명령어를 찾는다", () => {
    expect(at("/ac")).toMatchObject({ start: 0, name: "ac", input: "", nameDone: false });
  });

  it("명령어 뒤 내용을 input 으로 분리한다", () => {
    expect(at("안녕 /act 미소 짓는다")).toMatchObject({ start: 3, name: "act", input: "미소 짓는다", nameDone: true });
  });

  it("이전 지문 바로 뒤의 / 도 인식한다", () => {
    expect(at("*미소*/say")?.start).toBe(4);
  });

  it("URL·분수·단어 중간의 / 는 무시한다", () => {
    expect(at("https://zeta-ai.io/abc")).toBeNull();
    expect(at("1/2")).toBeNull();
    expect(at("그리고/act")).toBeNull();
  });

  it("커서가 있는 줄만 본다", () => {
    expect(at("/act 첫줄\n그냥 텍스트")).toBeNull();
    expect(at("첫줄\n/ooc 길게")).toMatchObject({ start: 3, name: "ooc" });
  });

  it("이름은 소문자로 맞춘다", () => {
    expect(at("/ACT")?.name).toBe("act");
  });
});

describe("matchCommands", () => {
  it("이름 입력 중엔 접두어 일치", () => {
    expect(matchCommands(DEFAULT_COMMANDS, at("/s")!).map((c) => c.name)).toEqual(["say", "scene"]);
  });

  it("이름 입력이 끝나면 정확히 일치만", () => {
    expect(matchCommands(DEFAULT_COMMANDS, at("/s ")!)).toEqual([]);
    expect(matchCommands(DEFAULT_COMMANDS, at("/say 안녕")!).map((c) => c.name)).toEqual(["say"]);
  });
});

describe("isMentionAtCaret (zeta @ 서술자 선택 중인지)", () => {
  it("@ 만 친 상태", () => expect(isMentionAtCaret("@", 1)).toBe(true));
  it("공백 뒤 @이름 입력 중", () => expect(isMentionAtCaret("안녕 @박", 5)).toBe(true));
  it("단어 중간의 @ 는 아님", () => expect(isMentionAtCaret("a@b", 3)).toBe(false));
  it("@이름 뒤 다른 단어 입력 중이면 아님", () => expect(isMentionAtCaret("@박 안녕", 5)).toBe(false));
  it("빈 입력", () => expect(isMentionAtCaret("", 0)).toBe(false));
});
