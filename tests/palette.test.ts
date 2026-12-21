import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_COMMANDS } from "../src/shared/commands";
import { Palette } from "../src/content/palette";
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
