import { describe, expect, it } from "vitest";
import { applyFormat, FORMAT_BUTTONS } from "../src/shared/format";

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
  it("InfoBox 빈 틀은 라벨: 뒤에 커서", () =>
    expect(applyFormat("", 0, 0, "infoBox")).toEqual({ text: "```InfoBox\n라벨: \n```", selStart: 15, selEnd: 15 }));
  it("InfoBox 는 선택한 글을 감싼다", () => expect(applyFormat("a: b", 0, 4, "infoBox").text).toBe("```InfoBox\na: b\n```"));
  it("{{user}} 는 선택을 바꾸고 커서는 뒤", () =>
    expect(applyFormat("민지가", 0, 2, "user")).toEqual({ text: "{{user}}가", selStart: 8, selEnd: 8 }));
  it("{{user}} 선택 없으면 커서 위치에 삽입", () => expect(applyFormat("가", 1, 1, "user").text).toBe("가{{user}}"));
});

describe("FORMAT_BUTTONS", () => {
  it("고정 노출 순서", () =>
    expect(FORMAT_BUTTONS.slice(0, 7).map((b) => b.kind)).toEqual([
      "bold", "italic", "strike", "heading", "divider", "quote", "infoBox",
    ]));
  it("13개 모두 있음", () => expect(FORMAT_BUTTONS).toHaveLength(13));
});

describe("applyFormat — 리뷰 수정", () => {
  it("줄 중간에서 InfoBox 를 넣으면 앞에 줄바꿈을 보태 블록이 되게", () =>
    expect(applyFormat("안녕", 2, 2, "infoBox")).toEqual({ text: "안녕\n```InfoBox\n라벨: \n```", selStart: 18, selEnd: 18 }));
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
