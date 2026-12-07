import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_COMMANDS } from "../src/shared/commands";
import { Palette } from "../src/content/palette";
import { toolbarBox } from "../src/content/toolbar";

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
  it("채팅 프레임 왼쪽 끝에 붙고, 오른쪽 zeta 아이콘 자리(162px)를 비운다", () =>
    expect(toolbarBox(480)).toEqual({ left: 12, maxWidth: 306 }));
  it("아주 좁아도 최소 폭 120", () => expect(toolbarBox(200).maxWidth).toBe(120));
});
