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
    const picked: string[] = [];
    tb.onPick = (k) => picked.push(k);
    tb.showFor(input(500));
    tb.root.querySelector<HTMLButtonElement>('.zqc-tb-bar [data-kind="bold"]')!.click();
    expect(picked).toEqual(["bold"]);
  });
});
