import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toolbar } from "../src/content/toolbar";

let roCallback: (() => void) | null = null;
const observed: Element[] = [];

beforeEach(() => {
  roCallback = null;
  observed.length = 0;
  (globalThis as any).ResizeObserver = class {
    constructor(cb: () => void) {
      roCallback = cb;
    }
    observe(el: Element) {
      observed.push(el);
    }
    unobserve() {}
    disconnect() {}
  };
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    cb(0);
    return 1;
  });
});
afterEach(() => vi.unstubAllGlobals());

function input(top: number): HTMLTextAreaElement {
  const ta = document.createElement("textarea");
  document.body.appendChild(ta);
  ta.getBoundingClientRect = () => ({ top, bottom: top + 40, left: 0, right: 300, width: 300, height: 40 }) as DOMRect;
  return ta;
}

describe("Toolbar", () => {
  it("입력창 크기가 바뀌면(여러 줄로 커짐) 버튼 줄을 다시 입력창 위로 옮긴다", () => {
    const tb = new Toolbar();
    const ta = input(500);
    tb.showFor(ta);
    const before = tb.root.style.top;
    expect(observed).toContain(ta);
    ta.getBoundingClientRect = () => ({ top: 440, bottom: 540, left: 0, right: 300, width: 300, height: 100 }) as DOMRect;
    roCallback!();
    expect(tb.root.style.top).not.toBe(before);
  });

  it("⋯ 메뉴는 바깥을 누르면 닫힌다", () => {
    const tb = new Toolbar();
    tb.showFor(input(500));
    tb.root.querySelector<HTMLButtonElement>(".zqc-tb-more")!.click();
    const menu = tb.root.querySelector(".zqc-tb-menu")!;
    expect(menu.classList.contains("zqc-open")).toBe(true);
    document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    expect(menu.classList.contains("zqc-open")).toBe(false);
  });

  it("버튼을 누르면 onPick 으로 종류를 알린다", () => {
    const tb = new Toolbar();
    const picked: unknown[] = [];
    tb.onPick = (p) => picked.push(p);
    tb.showFor(input(500));
    tb.root.querySelector<HTMLButtonElement>('.zqc-tb-bar [data-kind="bold"]')!.click();
    expect(picked).toEqual([{ type: "format", kind: "bold" }]);
  });

  it("서식 페이지 버튼 줄엔 앞 8개(B…❝, BI, 확대), 나머지는 ⋯ 메뉴", () => {
    const tb = new Toolbar();
    tb.showFor(input(500));
    const kinds = [...tb.root.querySelectorAll<HTMLElement>(".zqc-tb-bar [data-kind]")].map((b) => b.dataset.kind);
    expect(kinds).toEqual(["bold", "italic", "strike", "heading", "divider", "quote", "boldItalic", "enlarge"]);
  });

  it("맨 오른쪽 이모지 아이콘으로 이모지 페이지, 서식 아이콘으로 서식 페이지로 돌아온다", () => {
    const tb = new Toolbar();
    tb.showFor(input(500));
    const page = tb.root.querySelector<HTMLButtonElement>(".zqc-tb-page")!;
    expect(tb.root.lastElementChild?.previousElementSibling).toBe(page); // 메뉴(absolute) 바로 앞 = 줄의 맨 오른쪽
    expect(page.title).toBe("이모지");
    expect(page.querySelector("svg")).not.toBeNull();
    page.click();
    expect(tb.page).toBe("emoji");
    expect(page.title).toBe("서식");
    expect(page.querySelector("svg")).not.toBeNull();
    expect(tb.root.querySelector(".zqc-tb-bar [data-kind]")).toBeNull();
    expect([...tb.root.querySelectorAll(".zqc-tb-bar [data-emoji]")].map((b) => b.textContent)).toContain("😊");
    page.click();
    expect(tb.page).toBe("format");
    expect(tb.root.querySelector('.zqc-tb-bar [data-kind="bold"]')).not.toBeNull();
  });

  it("이모지를 누르면 onPick 으로 알리고, 이모지 페이지에 머문다", () => {
    const tb = new Toolbar();
    const picked: unknown[] = [];
    tb.onPick = (p) => picked.push(p);
    tb.showFor(input(500));
    tb.root.querySelector<HTMLButtonElement>(".zqc-tb-page")!.click();
    tb.root.querySelector<HTMLButtonElement>('.zqc-tb-bar [data-emoji="🔥"]')!.click();
    expect(picked).toEqual([{ type: "emoji", char: "🔥" }]);
    expect(tb.page).toBe("emoji");
  });

  it("페이지는 숨겼다 다시 보여도 유지되고, 이모지 목록을 바꾸면 바로 다시 그린다", () => {
    const tb = new Toolbar();
    tb.showFor(input(500));
    tb.root.querySelector<HTMLButtonElement>(".zqc-tb-page")!.click();
    tb.hide();
    tb.showFor(input(500));
    expect(tb.page).toBe("emoji");
    tb.setEmojis(["★", "☆"]);
    expect([...tb.root.querySelectorAll(".zqc-tb-bar [data-emoji]")].map((b) => b.textContent)).toEqual(["★", "☆"]);
  });

  it("이모지 페이지에서 ⋯ 메뉴엔 전체 목록, 페이지를 바꾸면 메뉴는 닫힌다", () => {
    const tb = new Toolbar();
    tb.setEmojis(Array.from({ length: 20 }, (_, i) => String.fromCodePoint(0x1f600 + i)));
    tb.showFor(input(500));
    tb.root.querySelector<HTMLButtonElement>(".zqc-tb-page")!.click();
    expect(tb.root.querySelectorAll(".zqc-tb-menu [data-emoji]")).toHaveLength(20);
    tb.root.querySelector<HTMLButtonElement>(".zqc-tb-more")!.click();
    tb.root.querySelector<HTMLButtonElement>(".zqc-tb-page")!.click();
    expect(tb.root.querySelector(".zqc-tb-menu")!.classList.contains("zqc-open")).toBe(false);
  });
});

describe("Toolbar 위치", () => {
  afterEach(() => (document.body.innerHTML = ""));
  it("입력 상자 왼쪽 끝, 입력 상자 top 에서 28px 위에 가운데 (멀리 있는 아이콘 줄은 따라가지 않음)", () => {
    document.body.innerHTML =
      '<div class="box"><button class="free"></button><textarea></textarea><button data-testid="chat-send-button"></button></div>';
    const r = (top: number, left: number, w: number, h: number) =>
      () => ({ top, bottom: top + h, left, right: left + w, width: w, height: h }) as DOMRect;
    document.querySelector<HTMLElement>(".box")!.getBoundingClientRect = r(480, 50, 430, 80);
    document.querySelector<HTMLElement>(".free")!.getBoundingClientRect = r(500, 60, 60, 32);
    const row = document.createElement("div");
    row.innerHTML = '<button aria-label="Regenerate answers"></button>';
    row.getBoundingClientRect = r(200, 330, 150, 32); // 대화 초반: 답변 바로 아래(화면 중간)
    document.body.appendChild(row);
    const ta = document.querySelector("textarea")!;
    ta.getBoundingClientRect = r(500, 100, 200, 40);
    const tb = new Toolbar();
    tb.showFor(ta);
    expect(tb.root.style.left).toBe("60px");
    expect(tb.root.style.top).toBe(`${Math.round(452 - tb.root.offsetHeight / 2)}px`);
  });

  it("출력 중(아이콘 줄 없음)에도 마지막으로 잰 아이콘 줄 높이를 유지한다", () => {
    document.body.innerHTML =
      '<div class="box"><textarea></textarea><button data-testid="chat-send-button"></button></div>';
    const box = document.querySelector<HTMLElement>(".box")!;
    box.getBoundingClientRect = () => ({ top: 480, bottom: 560, left: 50, right: 480, width: 430, height: 80 }) as DOMRect;
    const ta = document.querySelector("textarea")!;
    ta.getBoundingClientRect = () => ({ top: 500, bottom: 540, left: 100, right: 300, width: 200, height: 40 }) as DOMRect;
    const row = document.createElement("div");
    row.innerHTML = '<button aria-label="Regenerate answers"></button>';
    row.getBoundingClientRect = () => ({ top: 440, bottom: 472, left: 330, right: 480, width: 150, height: 32 }) as DOMRect;
    document.body.appendChild(row);
    const tb = new Toolbar();
    tb.showFor(ta);
    const withRow = tb.root.style.top;
    row.remove(); // 출력 시작 → 아이콘 줄 사라짐
    tb.hide();
    tb.showFor(ta); // 출력 중 입력 시작
    expect(tb.root.style.top).toBe(withRow);
  });
});

