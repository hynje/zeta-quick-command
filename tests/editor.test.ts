import { afterEach, describe, expect, it, vi } from "vitest";
import { findActionRow, inputBoxLeft, isChatHost, isSendDisabled, measureSlot, replaceText } from "../src/content/editor";

describe("isChatHost", () => {
  it("zeta 채팅 iframe 호스트에서만 서식 버튼", () => {
    expect(isChatHost("frame.pingpong.ai")).toBe(true);
    expect(isChatHost("zeta-ai.io")).toBe(false);
    expect(isChatHost("localhost")).toBe(false);
  });
});

describe("replaceText", () => {
  afterEach(() => vi.restoreAllMocks());

  it("textarea 는 바뀐 부분만 execCommand insertText 로 넣어 되돌리기 기록을 남긴다", () => {
    const ta = document.createElement("textarea");
    document.body.appendChild(ta);
    ta.value = "가나다";
    const calls: { args: unknown[]; sel: [number, number] }[] = [];
    (document as any).execCommand = (...args: unknown[]) => {
      calls.push({ args, sel: [ta.selectionStart, ta.selectionEnd] });
      return true;
    };
    replaceText(ta, "가**나**다", 3, 4);
    expect(calls).toHaveLength(1);
    expect(calls[0].args).toEqual(["insertText", false, "**나**"]);
    expect(calls[0].sel).toEqual([1, 2]);
  });

  it("execCommand 가 실패하면 값을 직접 넣는다", () => {
    const ta = document.createElement("textarea");
    document.body.appendChild(ta);
    ta.value = "a";
    (document as any).execCommand = () => false;
    replaceText(ta, "*a*", 1, 2);
    expect(ta.value).toBe("*a*");
    expect([ta.selectionStart, ta.selectionEnd]).toEqual([1, 2]);
  });
});

const rect = (top: number, h: number, left = 0, w = 100) =>
  () => ({ top, bottom: top + h, left, right: left + w, width: w, height: h }) as DOMRect;

/** zeta 아이콘 줄(버튼 4개를 감싼 div) 만들기 */
function actionRow(top: number, w = 150): HTMLDivElement {
  const row = document.createElement("div");
  row.innerHTML = ["Report message", "Edit message", "Regenerate with a request", "Regenerate answers"]
    .map((l) => `<button type="button" aria-label="${l}"></button>`).join("");
  row.getBoundingClientRect = rect(top, 32, 300, w);
  document.body.appendChild(row);
  return row;
}

describe("findActionRow", () => {
  afterEach(() => (document.body.innerHTML = ""));
  const input = () => {
    const ta = document.createElement("textarea");
    ta.getBoundingClientRect = rect(500, 40);
    document.body.appendChild(ta);
    return ta;
  };

  it("입력창 위 zeta 아이콘 줄을 찾는다", () => {
    const row = actionRow(450);
    expect(findActionRow(input())).toBe(row);
  });
  it("여러 개면 입력창에 가장 가까운 줄", () => {
    actionRow(100);
    const near = actionRow(450);
    expect(findActionRow(input())).toBe(near);
  });
  it("없거나(출력 중) 숨겨져 있으면 null", () => {
    const ta = input();
    expect(findActionRow(ta)).toBeNull();
    actionRow(450, 0);
    expect(findActionRow(ta)).toBeNull();
  });
});

describe("inputBoxLeft", () => {
  afterEach(() => (document.body.innerHTML = ""));
  /** 입력 상자: [무료] [textarea] [보내기]. 한 줄이면 입력창이 "무료" 오른쪽, 여러 줄이면 왼쪽 끝까지 */
  function box(taLeft: number): HTMLTextAreaElement {
    document.body.innerHTML =
      '<div class="box"><button class="free">무료</button><div><textarea></textarea></div>' +
      '<button data-testid="chat-send-button"></button></div>';
    document.querySelector<HTMLElement>(".free")!.getBoundingClientRect = rect(0, 32, 20, 60);
    document.querySelector<HTMLElement>("[data-testid]")!.getBoundingClientRect = rect(0, 32, 400, 32);
    const ta = document.querySelector("textarea")!;
    ta.getBoundingClientRect = rect(0, 40, taLeft, 200);
    return ta;
  }
  it("한 줄(입력창이 \"무료\" 오른쪽)이든 여러 줄(입력창이 왼쪽 끝)이든 같은 위치", () => {
    expect(inputBoxLeft(box(90))).toBe(20);
    expect(inputBoxLeft(box(24))).toBe(20);
  });
  it("보내기 버튼을 감싼 상자가 없으면 null", () => {
    const ta = document.createElement("textarea");
    document.body.appendChild(ta);
    expect(inputBoxLeft(ta)).toBeNull();
  });
});

describe("measureSlot", () => {
  afterEach(() => (document.body.innerHTML = ""));
  /** 입력 상자(top 500) + 아이콘 줄(top 지정) */
  function scene(rowTop: number): HTMLTextAreaElement {
    document.body.innerHTML =
      '<div class="box"><textarea></textarea><button data-testid="chat-send-button"></button></div>';
    document.querySelector<HTMLElement>(".box")!.getBoundingClientRect = rect(500, 80, 20, 600);
    document.querySelector<HTMLElement>("[data-testid]")!.getBoundingClientRect = rect(520, 32, 580, 32);
    const ta = document.querySelector("textarea")!;
    ta.getBoundingClientRect = rect(520, 40, 100, 300);
    actionRow(rowTop);
    return ta;
  }

  it("세로 가운데는 입력 상자 top 에서 28px 위에 고정", () => {
    expect(measureSlot(scene(456)).centerY).toBe(472);
  });

  it("대화 초반처럼 아이콘 줄이 멀리(답변 바로 아래) 있어도 따라가지 않는다", () => {
    expect(measureSlot(scene(200)).centerY).toBe(472);
  });
});

describe("isSendDisabled", () => {
  afterEach(() => (document.body.innerHTML = ""));
  it("보내기 버튼의 disabled 상태, 없으면 null", () => {
    expect(isSendDisabled()).toBeNull();
    document.body.innerHTML = '<button data-testid="chat-send-button" disabled></button>';
    expect(isSendDisabled()).toBe(true);
    document.querySelector("button")!.disabled = false;
    expect(isSendDisabled()).toBe(false);
  });
});
