import { afterEach, describe, expect, it, vi } from "vitest";
import { isChatHost, replaceText } from "../src/content/editor";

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
