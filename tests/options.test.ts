import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { defaultCommands } from "../src/shared/commands";

const HTML = readFileSync("public/options.html", "utf8");
const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const $$ = <T extends HTMLElement = HTMLElement>(sel: string) => [...document.querySelectorAll<T>(sel)];
const tick = () => new Promise((r) => setTimeout(r, 0));

let store: Record<string, any>;
let failSet = false;
let failGet = false;

/** 설정 화면을 처음부터 연다 */
async function open(initial: Record<string, any> = {}, uiLang = "ko", getFails = false): Promise<void> {
  store = structuredClone(initial);
  failSet = false;
  failGet = getFails;
  vi.stubGlobal("chrome", {
    i18n: { getUILanguage: () => uiLang },
    storage: {
      sync: {
        get: async () => {
          if (failGet) throw new Error("get failed");
          return structuredClone(store);
        },
        set: async (v: Record<string, any>) => {
          if (failSet) throw new Error("QUOTA_BYTES_PER_ITEM");
          Object.assign(store, structuredClone(v));
        },
      },
      onChanged: { addListener() {} },
    },
  });
  document.body.innerHTML = /<body>([\s\S]*)<\/body>/.exec(HTML)![1].replace(/<script[\s\S]*?<\/script>/g, "");
  vi.resetModules();
  await import("../src/options/index");
  await tick();
}
async function chooseLang(v: string): Promise<void> {
  const sel = $<HTMLSelectElement>("#opt-lang");
  sel.value = v;
  sel.dispatchEvent(new Event("change"));
  await tick();
}
function type(el: HTMLInputElement, v: string): void {
  el.value = v;
  el.dispatchEvent(new Event("input", { bubbles: true }));
}
async function addCommand(name: string, template: string): Promise<HTMLElement> {
  $("#add").click();
  const row = $$("#list .row").slice(-1)[0];
  type(row.querySelector(".n")!, name);
  type(row.querySelector(".t")!, template);
  return row;
}
const save = async () => {
  $("#save").click();
  await tick();
};
const toggle = (name: string) => $<HTMLInputElement>(`.def[data-name="${name}"] input`);

afterEach(() => vi.unstubAllGlobals());

describe("설정 — 언어", () => {
  it("영어로 바꾸면 바로 저장·적용하고 다른 설정은 유지", async () => {
    await open({ zqcSettings: { toolbar: false, emojis: ["🔥"] } });
    expect($("#save").textContent).toBe("저장");
    await chooseLang("en");
    expect($("#save").textContent).toBe("Save");
    expect(document.documentElement.lang).toBe("en");
    expect(store.zqcSettings).toEqual({ toolbar: false, emojis: ["🔥"], lang: "en" });
    expect($('.def[data-name="say"]').textContent).toContain("Dialogue");
  });
  it("자동이면 크롬 언어, 저장된 언어가 있으면 그 언어", async () => {
    await open({}, "ja");
    expect($("#save").textContent).toBe("保存");
    expect($<HTMLSelectElement>("#opt-lang").value).toBe("auto");
    await open({ zqcSettings: { toolbar: true, lang: "ko" } }, "ja");
    expect($("#save").textContent).toBe("저장");
    expect($<HTMLSelectElement>("#opt-lang").value).toBe("ko");
  });
  it("저장하지 않은 줄과 켜고 끈 상태는 언어를 바꿔도 남는다", async () => {
    await open();
    const row = await addCommand("hi", "안녕 {input}");
    toggle("act").click();
    await chooseLang("en");
    expect(row.isConnected).toBe(true);
    expect(row.querySelector<HTMLInputElement>(".t")!.value).toBe("안녕 {input}");
    expect(row.querySelector<HTMLInputElement>(".n")!.placeholder).toBe("Name");
    expect(toggle("act").checked).toBe(false);
    expect($("#status").textContent).toBe("Unsaved changes");
  });
  it("떠 있던 안내가 이전 언어로 남지 않는다", async () => {
    await open();
    await save();
    await chooseLang("en");
    expect($("#status").textContent).toBe("");
  });
  it("모든 문구 자리에 글자가 들어간다", async () => {
    await open();
    for (const el of $$("[data-i18n], [data-i18n-html]")) expect(el.textContent, el.outerHTML).not.toBe("");
  });
});

describe("설정 — 기본 명령어와 내 명령어", () => {
  it("기본 명령어는 글을 고칠 칸이 없고 켜고 끄기만", async () => {
    await open();
    expect($$(".def")).toHaveLength(7);
    expect($$('.def input:not([type="checkbox"])')).toHaveLength(0);
    toggle("scene").click();
    expect(store.zqcUserCommands).toBeUndefined();
    await save();
    expect(store.zqcUserCommands).toEqual({ custom: [], off: ["scene"] });
    expect($("#status").textContent).toBe("저장했습니다 ✓");
  });
  it("복사해서 수정: 기본을 끄고 사본을 만든다. 같은 이름이 이미 있으면 새로 만들지 않는다", async () => {
    await open();
    $('.def[data-name="say"] .copy').click();
    expect(toggle("say").checked).toBe(false);
    expect($$("#list .row")).toHaveLength(1);
    $('.def[data-name="say"] .copy').click();
    expect($$("#list .row")).toHaveLength(1);
    await save();
    expect(store.zqcUserCommands).toEqual({ custom: [defaultCommands("ko")[1]], off: ["say"] });
  });
  it("이름이 겹치면 바로 표시하고 저장을 막는다. 고치면 저장된다", async () => {
    await open();
    const row = await addCommand("SAY", "x");
    expect(row.querySelector(".err")!.textContent).toBe("켜져 있는 기본 명령어 /SAY 와 겹쳐요");
    await save();
    expect(store.zqcUserCommands).toBeUndefined();
    expect($("#status").textContent).toContain("저장하지 못했습니다");
    toggle("say").click();
    expect(row.querySelector(".err")!.textContent).toBe("");
    await save();
    expect(store.zqcUserCommands.custom).toEqual([{ name: "SAY", label: "", template: "x" }]);
  });
  it("빈 줄은 저장할 때 알려 주고 지우지 않는다", async () => {
    await open();
    const row = await addCommand("", "x");
    expect(row.querySelector(".err")!.textContent).toBe("");
    await save();
    expect(row.isConnected).toBe(true);
    expect(row.querySelector(".err")!.textContent).toBe("이름을 넣어 주세요");
    expect(store.zqcUserCommands).toBeUndefined();
  });
  it("예전 목록을 나눠 보여 주고 예전 값은 남긴다", async () => {
    const legacy = [...defaultCommands("ko").filter((c) => c.name !== "cont"), { name: "hi", label: "", template: "안녕" }];
    await open({ zqcCommands: legacy });
    expect($$("#list .row")).toHaveLength(1);
    expect(toggle("cont").checked).toBe(false);
    await save();
    expect(store.zqcCommands).toEqual(legacy);
    expect(store.zqcUserCommands).toEqual({ custom: [legacy[legacy.length - 1]], off: ["cont"] });
  });
  it("용량 초과 등으로 저장에 실패하면 알리고 줄을 남긴다", async () => {
    await open();
    await addCommand("hi", "x");
    failSet = true;
    await save();
    expect($("#status").textContent).toContain("너무 많거나 길");
    expect($$("#list .row")).toHaveLength(1);
  });
});

describe("설정 — 저장소 오류", () => {
  const controls = () => $<HTMLFieldSetElement>("#controls");
  it("읽기 전에는 잠겨 있고, 다 읽으면 풀린다", async () => {
    expect(HTML).toMatch(/<fieldset id="controls" disabled>/);
    await open();
    expect(controls().disabled).toBe(false);
  });
  it("읽지 못하면 잠근 채 알리고, 저장을 눌러도 덮어쓰지 않는다", async () => {
    const before = { zqcUserCommands: { custom: [{ name: "hi", label: "", template: "x" }], off: ["act"] } };
    await open(before, "ko", true);
    expect(controls().disabled).toBe(true);
    expect($("#status").textContent).toContain("불러오지 못했습니다");
    await save();
    expect(store).toEqual(before);
  });
  it("언어 저장에 실패하면 알리고, 읽기 실패로 다른 설정을 지우지 않는다", async () => {
    const before = { zqcSettings: { toolbar: false, emojis: ["🔥"] } };
    await open(before);
    failGet = true;
    await chooseLang("en");
    expect(store).toEqual(before);
    expect($("#status").textContent).toContain("Could not save this setting");
    failGet = false;
    failSet = true;
    await chooseLang("ja");
    expect($("#status").textContent).toContain("設定を保存できませんでした");
  });
});
