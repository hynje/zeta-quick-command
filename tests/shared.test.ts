import { describe, expect, it } from "vitest";
import { activeCommands, Command, defaultCommands, expand, findProblems, migrateLegacy, parseUserCommands, sanitize } from "../src/shared/commands";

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

const cmd = (name: string, template = "x", label = ""): Command => ({ name, label, template });

describe("defaultCommands", () => {
  it("이름과 순서는 모든 언어에서 같다", () => {
    const names = ["act", "say", "think", "ooc", "time", "scene", "cont"];
    for (const lang of ["ko", "en", "ja"] as const) expect(defaultCommands(lang).map((c) => c.name)).toEqual(names);
  });
  it.each(["en", "ja"] as const)("%s 설명·템플릿에 한글이 없다", (lang) => {
    for (const c of defaultCommands(lang)) expect(c.label + c.template).not.toMatch(/[가-힣]/);
  });
  it("언어에 맞는 문장을 넣는다", () => {
    const run = (lang: "en" | "ja", name: string, input: string) =>
      expand(defaultCommands(lang).find((c) => c.name === name)!.template, input).text;
    expect(run("en", "time", "3 hours")).toBe("*Time passes: 3 hours.*\n");
    expect(run("ja", "say", "こんにちは")).toBe("「こんにちは」");
  });
});

describe("migrateLegacy — 예전 명령어 목록 변환", () => {
  const ko = () => defaultCommands("ko");
  it("그대로인 기본 목록은 모두 기본 명령어", () => expect(migrateLegacy(ko())).toEqual({ custom: [], off: [] }));
  it("저장한 게 없거나 빈 목록이면 기본 상태", () => {
    expect(migrateLegacy(undefined)).toEqual({ custom: [], off: [] });
    expect(migrateLegacy([])).toEqual({ custom: [], off: [] });
  });
  it("1.0.1 이전 /ooc·/cont 도 고치지 않은 기본 명령어로 본다", () => {
    const old = ko().map((c) => (c.name === "ooc" || c.name === "cont" ? { ...c, template: c.template.replace(/^\*/, "").replace("*{cursor}", "{cursor}") } : c));
    expect(old.find((c) => c.name === "ooc")!.template).toBe("(OOC: {input}){cursor}");
    expect(migrateLegacy(old)).toEqual({ custom: [], off: [] });
  });
  it("고친 기본 명령어(설명만 고쳐도)는 내 명령어로 옮기고 기본은 끈다", () => {
    const list = ko().map((c) => (c.name === "say" ? { ...c, template: "「{input}」" } : c.name === "act" ? { ...c, label: "움직임" } : c));
    const r = migrateLegacy(list);
    expect(r.custom.map((c) => c.name)).toEqual(["act", "say"]);
    expect(r.off).toEqual(["act", "say"]);
  });
  it("직접 만든 것과 /both 는 내 명령어, 지운 기본 명령어는 끔", () => {
    const both = { name: "both", label: "지문 + 대사", template: '*{input}* "{cursor}"' };
    const r = migrateLegacy([...ko().filter((c) => c.name !== "scene"), both, cmd("hi")]);
    expect(r.custom).toEqual([both, cmd("hi")]);
    expect(r.off).toEqual(["scene"]);
  });
});

describe("parseUserCommands", () => {
  it("형식이 다르면 null, 모르는 이름의 끄기 값은 버린다", () => {
    expect(parseUserCommands(undefined)).toBeNull();
    expect(parseUserCommands([])).toBeNull();
    expect(parseUserCommands({ custom: [cmd("a"), null, { name: 3, template: "x" }], off: ["act", "nope", 1] })).toEqual({ custom: [cmd("a")], off: ["act"] });
  });
});

describe("activeCommands", () => {
  it("내 명령어 다음 켜진 기본 명령어, 언어는 기본 명령어에만", () => {
    const list = activeCommands({ custom: [cmd("hi", "안녕")], off: ["act"] }, "en");
    expect(list.map((c) => c.name)).toEqual(["hi", "say", "think", "ooc", "time", "scene", "cont"]);
    expect(list[0].template).toBe("안녕");
    expect(list[1].label).toBe("Dialogue");
  });
  it("이름이 겹치면 내 명령어만", () =>
    expect(activeCommands({ custom: [cmd("Say")], off: [] }, "ko").filter((c) => c.name.toLowerCase() === "say")).toEqual([cmd("Say")]));
});

describe("findProblems", () => {
  it("내 명령어끼리 겹치면 겹친 줄 모두 표시 (대소문자·앞 / 무시)", () =>
    expect(findProblems([cmd("Hi"), cmd("ok"), cmd(" /hi ")], [])).toEqual(["errDupCustom", null, "errDupCustom"]));
  it("켜진 기본 명령어와는 겹치면 안 되고, 꺼진 것과는 괜찮다", () => {
    expect(findProblems([cmd("SAY")], [])).toEqual(["errDupDefault"]);
    expect(findProblems([cmd("say")], ["say"])).toEqual([null]);
  });
  it("빈 이름·빈 템플릿", () => expect(findProblems([cmd(" / "), cmd("a", " ")], [])).toEqual(["errNoName", "errNoTemplate"]));
});
