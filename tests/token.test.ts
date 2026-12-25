import { describe, expect, it } from "vitest";
import { defaultCommands } from "../src/shared/commands";
import { completeName, findToken, isMentionAtCaret, matchCommands, shouldComplete } from "../src/content/token";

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

  it("내용 중간에 커서가 있어도(중간 수정) 내용은 줄 끝까지", () => {
    const text = "/act 미리보기 입니다.";
    const caret = text.indexOf(" 입니다"); // "미리보기" 뒤에 공백을 넣으려는 자리
    expect(findToken(text, caret)).toMatchObject({ start: 0, end: text.length, input: "미리보기 입니다.", nameDone: true });
  });

  it("내용 중간 수정이어도 다음 줄은 포함하지 않는다", () => {
    const text = "/act 미소 짓는다\n다음 줄";
    expect(findToken(text, 7)).toMatchObject({ end: text.indexOf("\n"), input: "미소 짓는다" });
  });

  it("이름 입력 중(공백 전)이면 토큰은 커서까지", () => {
    expect(findToken("/ac 내용", 3)).toMatchObject({ end: 3, name: "ac", nameDone: false });
  });

  it("이름은 소문자로 맞춘다", () => {
    expect(at("/ACT")?.name).toBe("act");
  });
});

describe("matchCommands", () => {
  it("이름 입력 중엔 접두어 일치", () => {
    expect(matchCommands(defaultCommands("ko"), at("/s")!).map((c) => c.name)).toEqual(["say", "scene"]);
  });

  it("이름 입력이 끝나면 정확히 일치만", () => {
    expect(matchCommands(defaultCommands("ko"), at("/s ")!)).toEqual([]);
    expect(matchCommands(defaultCommands("ko"), at("/say 안녕")!).map((c) => c.name)).toEqual(["say"]);
  });
});

describe("isMentionAtCaret (zeta @ 서술자 선택 중인지)", () => {
  it("@ 만 친 상태", () => expect(isMentionAtCaret("@", 1)).toBe(true));
  it("공백 뒤 @이름 입력 중", () => expect(isMentionAtCaret("안녕 @박", 5)).toBe(true));
  it("단어 중간의 @ 는 아님", () => expect(isMentionAtCaret("a@b", 3)).toBe(false));
  it("@이름 뒤 다른 단어 입력 중이면 아님", () => expect(isMentionAtCaret("@박 안녕", 5)).toBe(false));
  it("빈 입력", () => expect(isMentionAtCaret("", 0)).toBe(false));
});

describe("completeName", () => {
  const think = defaultCommands("ko").find((c) => c.name === "think")!;

  it("입력 중인 이름을 /이름 + 공백으로 완성하고 커서는 공백 뒤", () => {
    const text = "안녕 /t";
    expect(completeName(text, at(text)!, "think")).toEqual({ text: "안녕 /think ", caret: 10 });
  });

  it("커서 뒤 글자는 그대로 둔다", () => {
    const text = "/th 뒤";
    expect(completeName(text, findToken(text, 3)!, "think")).toEqual({ text: "/think 뒤", caret: 7 });
  });

  it("커서 바로 뒤에 공백이 있으면 하나 더 넣지 않는다", () => {
    const text = "/th 뒤";
    const r = completeName(text, findToken(text, 3)!, think.name);
    expect(r.text.match(/ /g)!.length).toBe(1);
  });

  it("커서 뒤가 공백이 아니면 공백을 넣는다", () => {
    const text = "/th*끝*";
    expect(completeName(text, findToken(text, 3)!, "think")).toEqual({ text: "/think *끝*", caret: 7 });
  });
});

describe("shouldComplete", () => {
  const think = defaultCommands("ko").find((c) => c.name === "think")!;
  const fixed = { name: "hi", label: "", template: "안녕하세요{cursor}" };

  it("이름 입력 중이면 이름 완성", () => expect(shouldComplete(at("/th")!, think)).toBe(true));
  it("이름 전체를 쳤어도 공백 전이면 이름 완성", () => expect(shouldComplete(at("/think")!, think)).toBe(true));
  it("이름 뒤 공백이 있으면 변환", () => {
    expect(shouldComplete(at("/think ")!, think)).toBe(false);
    expect(shouldComplete(at("/think 속마음")!, think)).toBe(false);
  });
  it("{input} 이 없는 명령어는 바로 변환", () => expect(shouldComplete(at("/h")!, fixed)).toBe(false));
});
