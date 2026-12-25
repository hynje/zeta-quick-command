import { afterEach, describe, expect, it, vi } from "vitest";
import { defaultCommands } from "../src/shared/commands";
import { Palette, paletteBox, paletteTop } from "../src/content/palette";
import { hideForOutput, toolbarBox, toolbarLeft, toolbarTop } from "../src/content/toolbar";

const items = (p: Palette) => [...p.root.querySelectorAll<HTMLElement>(".zqc-item")];

describe("Palette", () => {
  afterEach(() => vi.restoreAllMocks());

  it("방향키로 옮긴 선택 항목을 목록 안으로 스크롤", () => {
    const spy = vi.fn();
    HTMLElement.prototype.scrollIntoView = spy;
    const p = new Palette();
    p.show(defaultCommands("ko"), "", true);
    p.move(1);
    p.move(1);
    expect(spy).toHaveBeenCalled();
    expect(spy.mock.contexts[spy.mock.contexts.length - 1]).toBe(items(p)[2]);
  });

  it("다시 그린 항목에 마우스가 들어와도(mouseenter) 방향키 선택을 빼앗지 않는다", () => {
    HTMLElement.prototype.scrollIntoView = () => {};
    const p = new Palette();
    p.show(defaultCommands("ko"), "", true);
    p.move(1);
    p.move(1);
    items(p)[0].dispatchEvent(new MouseEvent("mouseenter"));
    items(p)[0].dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    expect(p.selected).toBe(2);
  });

  it("마우스를 실제로 움직이면 그 항목을 선택", () => {
    HTMLElement.prototype.scrollIntoView = () => {};
    const p = new Palette();
    p.show(defaultCommands("ko"), "", true);
    items(p)[3].dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    expect(p.selected).toBe(3);
  });
});

describe("Palette 단계별 모양", () => {
  afterEach(() => vi.restoreAllMocks());

  it("이름 단계: 목록, 고른 줄에만 작은 미리보기", () => {
    HTMLElement.prototype.scrollIntoView = () => {};
    const p = new Palette();
    p.show(defaultCommands("ko"), "", true, "name");
    expect(p.root.classList.contains("zqc-stage-name")).toBe(true);
    expect(items(p)[0].querySelector(".zqc-mini")).not.toBeNull();
    expect(items(p)[1].querySelector(".zqc-mini")).toBeNull();
    p.move(1);
    expect(items(p)[1].querySelector(".zqc-mini")).not.toBeNull();
  });

  it("내용 단계: 한 줄 카드 [/이름] [말풍선] [↵ 변환], 목록은 비움", () => {
    const p = new Palette();
    const think = defaultCommands("ko").find((c) => c.name === "think")!;
    p.show([think], "속마음", true, "input");
    expect(p.root.classList.contains("zqc-stage-input")).toBe(true);
    expect(p.root.querySelector(".zqc-tag")!.textContent).toBe("/think");
    expect(p.root.querySelector(".zqc-one .zqc-bubble")!.textContent).toContain("속마음");
    expect(p.root.querySelector(".zqc-key")!.textContent).toContain("변환");
    expect(items(p)).toHaveLength(0);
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
  it("출력 중(보내기 버튼 비활성)이고 입력창이 비어 있으면 숨김", () =>
    expect(hideForOutput({ sendDisabled: true, hasText: false })).toBe(true));
  it("출력 중이라도 입력을 시작하면 보임", () =>
    expect(hideForOutput({ sendDisabled: true, hasText: true })).toBe(false));
  it("보낼 수 있으면(대화가 하나도 없는 새 방 포함) 빈 입력창이어도 보임", () =>
    expect(hideForOutput({ sendDisabled: false, hasText: false })).toBe(false));
  it("보내기 버튼을 못 찾으면 숨기지 않는다", () =>
    expect(hideForOutput({ sendDisabled: null, hasText: false })).toBe(false));
});

describe("paletteBox", () => {
  it("입력 상자 왼쪽 끝 ~ zeta 아이콘 줄 앞", () => expect(paletteBox(30, 700)).toEqual({ left: 30, maxWidth: 670 }));
  it("왼쪽은 최소 8px, 최대 폭은 최소 200", () => {
    expect(paletteBox(0, 700).left).toBe(8);
    expect(paletteBox(100, 150).maxWidth).toBe(200);
  });
});

describe("paletteTop", () => {
  it("한 줄 카드는 아이콘 줄과 세로 가운데를 맞춘다", () =>
    expect(paletteTop(36, 416, { top: 460, bottom: 500 })).toBe(398));
  it("한 줄보다 높으면(목록·여러 줄) 아래쪽을 한 줄 자리에 두고 위로 늘어난다", () =>
    expect(paletteTop(120, 416, { top: 460, bottom: 500 })).toBe(416 + 20 - 120));
  it("맞출 가운데가 없으면 입력창 8px 위, 자리가 없으면 아래", () => {
    expect(paletteTop(100, null, { top: 460, bottom: 500 })).toBe(352);
    expect(paletteTop(100, null, { top: 40, bottom: 80 })).toBe(88);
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
    p.show(defaultCommands("ko").slice(0, 1), "", true);
    p.placeNear(ta);
    expect(p.root.style.left).toBe("30px");
    ta.getBoundingClientRect = r(540, 110, 200, 40); // 한 줄로 돌아옴: "무료" 오른쪽
    onResize!();
    expect(p.root.style.left).toBe("30px");
  });
});
