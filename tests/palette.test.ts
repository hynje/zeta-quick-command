import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_COMMANDS } from "../src/shared/commands";
import { Palette, paletteBox } from "../src/content/palette";
import { hideForOutput, toolbarBox, toolbarLeft, toolbarTop } from "../src/content/toolbar";

const items = (p: Palette) => [...p.root.querySelectorAll<HTMLElement>(".zqc-item")];

describe("Palette", () => {
  afterEach(() => vi.restoreAllMocks());

  it("방향키로 옮긴 선택 항목을 목록 안으로 스크롤", () => {
    const spy = vi.fn();
    HTMLElement.prototype.scrollIntoView = spy;
    const p = new Palette();
    p.show(DEFAULT_COMMANDS, "", true);
    p.move(1);
    p.move(1);
    expect(spy).toHaveBeenCalled();
    expect(spy.mock.contexts[spy.mock.contexts.length - 1]).toBe(items(p)[2]);
  });

  it("다시 그린 항목에 마우스가 들어와도(mouseenter) 방향키 선택을 빼앗지 않는다", () => {
    HTMLElement.prototype.scrollIntoView = () => {};
    const p = new Palette();
    p.show(DEFAULT_COMMANDS, "", true);
    p.move(1);
    p.move(1);
    items(p)[0].dispatchEvent(new MouseEvent("mouseenter"));
    items(p)[0].dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    expect(p.selected).toBe(2);
  });

  it("마우스를 실제로 움직이면 그 항목을 선택", () => {
    HTMLElement.prototype.scrollIntoView = () => {};
    const p = new Palette();
    p.show(DEFAULT_COMMANDS, "", true);
    items(p)[3].dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    expect(p.selected).toBe(3);
  });
});

describe("Palette 안내 문구", () => {
  const hint = (p: Palette) => p.root.querySelector(".zqc-hint")!.textContent;

  it("이름 단계: 고르기 안내", () => {
    HTMLElement.prototype.scrollIntoView = () => {};
    const p = new Palette();
    p.show(DEFAULT_COMMANDS, "", true, "name");
    expect(hint(p)).toContain("Tab/Enter 고르기");
  });

  it("내용 단계: 변환 안내", () => {
    HTMLElement.prototype.scrollIntoView = () => {};
    const p = new Palette();
    p.show(DEFAULT_COMMANDS.slice(0, 1), "미소", true, "input");
    expect(hint(p)).toContain("Tab/Enter 변환");
    expect(hint(p)).not.toContain("↑↓");
  });
});

describe("toolbarBox", () => {
  it("오른쪽 끝은 zeta 아이콘 줄 왼쪽 8px 앞, 폭은 화면 왼쪽 8px 까지", () =>
    expect(toolbarBox(330, 485)).toEqual({ right: 322, maxWidth: 314 }));
  it("아이콘 줄을 못 찾으면 오른쪽 162px 를 비운다", () =>
    expect(toolbarBox(null, 480)).toEqual({ right: 318, maxWidth: 310 }));
  it("아주 좁아도 최소 폭 120", () => expect(toolbarBox(100, 300).maxWidth).toBe(120));
});

describe("toolbarLeft", () => {
  it("다 들어가면 기준 위치(입력 상자 왼쪽 끝)", () => expect(toolbarLeft(100, 600, 300)).toBe(100));
  it("안 들어가면 오른쪽 끝을 두고 왼쪽으로 넓힌다", () => expect(toolbarLeft(100, 322, 300)).toBe(22));
  it("왼쪽은 최소 8px", () => expect(toolbarLeft(100, 200, 300)).toBe(8));
});

describe("toolbarTop", () => {
  it("맞출 가운데(아이콘 줄 가운데)에 세로 가운데를 맞춘다", () =>
    expect(toolbarTop(38, 416, { top: 460, bottom: 500 })).toBe(397));
  it("맞출 가운데가 없으면 입력창 6px 위", () => expect(toolbarTop(38, null, { top: 460, bottom: 500 })).toBe(416));
  it("위쪽 자리가 없으면 입력창 아래", () => expect(toolbarTop(38, null, { top: 20, bottom: 60 })).toBe(66));
});

describe("hideForOutput", () => {
  it("출력 중(아이콘 줄 없음)이고 입력창이 비어 있으면 숨김", () =>
    expect(hideForOutput({ hasActionRow: false, hasText: false })).toBe(true));
  it("출력 중이라도 입력을 시작하면 보임", () =>
    expect(hideForOutput({ hasActionRow: false, hasText: true })).toBe(false));
  it("출력이 끝났으면(아이콘 줄 있음) 보임", () =>
    expect(hideForOutput({ hasActionRow: true, hasText: false })).toBe(false));
});

describe("paletteBox", () => {
  it("입력 상자 왼쪽 끝에 붙고 폭 520", () => expect(paletteBox(30, 1200)).toEqual({ left: 30, width: 520 }));
  it("왼쪽은 최소 8px", () => expect(paletteBox(0, 1200).left).toBe(8));
  it("좁은 화면은 오른쪽 8px 여백까지, 최소 240", () => {
    expect(paletteBox(20, 485)).toEqual({ left: 20, width: 457 });
    expect(paletteBox(20, 200).width).toBe(240);
  });
});

describe("Palette 위치", () => {
  afterEach(() => {
    document.querySelectorAll(".box").forEach((e) => e.remove());
    vi.unstubAllGlobals();
  });
  it("입력창이 한 줄 ↔ 여러 줄로 바뀌어도(크기 변화) 가로 위치는 입력 상자 왼쪽 끝 그대로", () => {
    let onResize: (() => void) | null = null;
    vi.stubGlobal("ResizeObserver", class {
      constructor(cb: () => void) { onResize = cb; }
      observe() {}
      unobserve() {}
      disconnect() {}
    });
    const box = document.createElement("div");
    box.className = "box";
    box.innerHTML = '<button class="free"></button><textarea></textarea><button data-testid="chat-send-button"></button>';
    document.body.appendChild(box);
    const r = (top: number, left: number, w: number, h: number) =>
      () => ({ top, bottom: top + h, left, right: left + w, width: w, height: h }) as DOMRect;
    box.querySelector<HTMLElement>(".free")!.getBoundingClientRect = r(560, 30, 60, 32);
    box.querySelector<HTMLElement>("[data-testid]")!.getBoundingClientRect = r(560, 700, 32, 32);
    const ta = box.querySelector("textarea")!;
    ta.getBoundingClientRect = r(500, 40, 600, 80); // 여러 줄: 왼쪽 끝까지
    const p = new Palette();
    p.show(DEFAULT_COMMANDS.slice(0, 1), "", true);
    p.placeNear(ta);
    expect(p.root.style.left).toBe("30px");
    ta.getBoundingClientRect = r(540, 110, 200, 40); // 한 줄로 돌아옴: "무료" 오른쪽
    onResize!();
    expect(p.root.style.left).toBe("30px");
    expect(p.root.style.width).toBe("520px");
  });
});
