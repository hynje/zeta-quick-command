import { describe, expect, it } from "vitest";
import { applyFormat, formatButtons } from "../src/shared/format";

describe("applyFormat — 감싸기", () => {
  it("선택한 글자를 볼드로 감싸고 선택 유지", () =>
    expect(applyFormat("가나다", 1, 2, "bold")).toEqual({ text: "가**나**다", selStart: 3, selEnd: 4 }));
  it("선택이 없으면 빈 볼드를 넣고 커서를 가운데", () =>
    expect(applyFormat("가다", 1, 1, "bold")).toEqual({ text: "가****다", selStart: 3, selEnd: 3 }));
  it("기울임·볼드기울임·취소선·인라인 코드 표식", () => {
    expect(applyFormat("a", 0, 1, "italic").text).toBe("*a*");
    expect(applyFormat("a", 0, 1, "boldItalic").text).toBe("***a***");
    expect(applyFormat("a", 0, 1, "strike").text).toBe("~a~");
    expect(applyFormat("a", 0, 1, "inlineCode").text).toBe("`a`");
  });
});

describe("applyFormat — 줄 단위", () => {
  it("제목은 # → ## → ### → 없음 순환", () => {
    expect(applyFormat("제목", 1, 1, "heading").text).toBe("# 제목");
    expect(applyFormat("# 제목", 3, 3, "heading").text).toBe("## 제목");
    expect(applyFormat("## 제목", 4, 4, "heading").text).toBe("### 제목");
    expect(applyFormat("### 제목", 5, 5, "heading").text).toBe("제목");
  });
  it("여러 줄 중 커서가 있는 줄만 바뀐다", () =>
    expect(applyFormat("가\n나\n다", 3, 3, "heading").text).toBe("가\n# 나\n다"));
  it("제목 접두어만큼 커서가 이동", () => expect(applyFormat("제목", 1, 1, "heading").selStart).toBe(3));
  it("인용과 목록은 줄 앞에 붙는다", () => {
    expect(applyFormat("가\n나", 3, 3, "quote").text).toBe("가\n>나");
    expect(applyFormat("가\n나", 3, 3, "list").text).toBe("가\n* 나");
  });
});

describe("applyFormat — 블록·삽입", () => {
  it("확대체는 현재 줄 다음 줄에 ---", () => expect(applyFormat("제목", 2, 2, "enlarge").text).toBe("제목\n---"));
  it("구분선은 빈 줄로 감싼 *** 를 넣고 커서는 끝", () =>
    expect(applyFormat("가", 1, 1, "divider")).toEqual({ text: "가\n\n***\n\n", selStart: 8, selEnd: 8 }));
  it("코드 블록 빈 틀", () =>
    expect(applyFormat("", 0, 0, "codeBlock")).toEqual({ text: "```\n\n```", selStart: 4, selEnd: 4 }));
});

describe("formatButtons", () => {
  it("고정 노출 순서", () =>
    expect(formatButtons().slice(0, 8).map((b) => b.kind)).toEqual([
      "bold", "italic", "strike", "heading", "divider", "quote", "boldItalic", "enlarge",
    ]));
  it("11개 모두 있음 (InfoBox·{{user}} 버튼 없음)", () => {
    expect(formatButtons()).toHaveLength(11);
    expect(formatButtons().map((b) => b.label)).not.toContain("InfoBox");
    expect(formatButtons().map((b) => b.label)).not.toContain("{{user}}");
  });
  it("코드 블록 버튼 이름은 ```", () => expect(formatButtons().find((b) => b.kind === "codeBlock")?.label).toBe("```"));
});

describe("applyFormat — 리뷰 수정", () => {
  it("줄 중간에서 코드 블록을 넣으면 앞에 줄바꿈을 보태 블록이 되게", () =>
    expect(applyFormat("안녕", 2, 2, "codeBlock")).toEqual({ text: "안녕\n```\n\n```", selStart: 7, selEnd: 7 }));
  it("줄 중간 선택을 코드 블록으로 감싸면 앞뒤에 줄바꿈", () =>
    expect(applyFormat("a b c", 2, 3, "codeBlock").text).toBe("a \n```\nb\n```\n c"));
  it("선택 끝 공백은 감싸지 않는다", () =>
    expect(applyFormat("단어 다음", 0, 3, "bold")).toEqual({ text: "**단어** 다음", selStart: 2, selEnd: 4 }));
  it("선택 앞 공백도 감싸지 않는다", () => expect(applyFormat("가 나", 1, 3, "italic").text).toBe("가 *나*"));
});

describe("applyFormat — 인용·목록 토글", () => {
  it("이미 인용인 줄은 해제", () => expect(applyFormat(">가", 1, 1, "quote").text).toBe("가"));
  it("이미 목록인 줄은 해제", () => expect(applyFormat("* 가", 2, 2, "list").text).toBe("가"));
});

describe("applyFormat — 선택 영역 (선택한 글은 지우지 않는다)", () => {
  it("구분선은 선택 글 뒤에 넣고 선택은 그대로", () =>
    expect(applyFormat("가나다", 0, 2, "divider")).toEqual({ text: "가나\n\n***\n\n다", selStart: 0, selEnd: 2 }));
  it("확대체도 선택은 그대로 두고 선택 끝 줄 다음에 ---", () =>
    expect(applyFormat("가\n나\n다", 0, 3, "enlarge")).toEqual({ text: "가\n나\n---\n다", selStart: 0, selEnd: 3 }));
  it("확대체: 줄 끝 줄바꿈까지 선택(세 번 클릭)해도 그 줄 다음에", () =>
    expect(applyFormat("가\n나", 0, 2, "enlarge").text).toBe("가\n---\n나"));

  it("인용: 선택에 걸친 모든 줄에 붙고, 선택은 같은 글자를 감싼다", () =>
    expect(applyFormat("가\n나\n다", 0, 3, "quote")).toEqual({ text: ">가\n>나\n다", selStart: 1, selEnd: 5 }));
  it("인용: 모든 줄이 이미 인용이면 해제", () =>
    expect(applyFormat(">가\n>나", 0, 5, "quote").text).toBe("가\n나"));
  it("인용: 일부만 인용이면 안 붙은 줄에만 붙인다", () =>
    expect(applyFormat(">가\n나", 0, 4, "quote").text).toBe(">가\n>나"));
  it("목록: 빈 줄은 건너뛴다", () =>
    expect(applyFormat("가\n\n나", 0, 4, "list").text).toBe("* 가\n\n* 나"));
  it("목록: 모든 줄이 목록이면 해제", () =>
    expect(applyFormat("* 가\n* 나", 0, 7, "list").text).toBe("가\n나"));
  it("선택 끝이 다음 줄 맨 앞이면 그 줄은 제외", () =>
    expect(applyFormat("가\n나\n다", 0, 4, "list").text).toBe("* 가\n* 나\n다"));

  it("제목: 첫 줄의 다음 단계로 모든 줄을 맞춘다", () => {
    expect(applyFormat("가\n## 나", 0, 6, "heading").text).toBe("# 가\n# 나");
    expect(applyFormat("# 가\n나", 0, 5, "heading").text).toBe("## 가\n## 나");
    expect(applyFormat("### 가\n# 나", 0, 9, "heading").text).toBe("가\n나");
  });
});

describe("applyFormat — 빈 줄에서 커서만", () => {
  it("빈 입력창에서도 목록·인용·제목이 붙는다", () => {
    expect(applyFormat("", 0, 0, "list")).toEqual({ text: "* ", selStart: 2, selEnd: 2 });
    expect(applyFormat("", 0, 0, "quote").text).toBe(">");
    expect(applyFormat("가\n", 2, 2, "heading").text).toBe("가\n# ");
  });
});
