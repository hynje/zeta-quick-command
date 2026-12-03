// 입력창 헬퍼: textarea / input / contenteditable 모두 지원

export type Editable = HTMLTextAreaElement | HTMLInputElement | HTMLElement;

export function isEditable(el: EventTarget | null): el is Editable {
  if (!(el instanceof HTMLElement)) return false;
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLInputElement) return /^(text|search)?$/i.test(el.type);
  return el.isContentEditable;
}

function isField(el: Editable): el is HTMLTextAreaElement | HTMLInputElement {
  return el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement;
}

export function getText(el: Editable): string {
  return isField(el) ? el.value : el.innerText.replace(/\n$/, "");
}

export function getCaret(el: Editable): number {
  // contenteditable 은 끝 기준으로 처리 (zeta 입력창은 textarea 로 예상)
  return isField(el) ? el.selectionStart ?? el.value.length : getText(el).length;
}

/** 선택 범위 [시작, 끝]. contenteditable 은 끝 기준(선택 없음)으로 처리 */
export function getSelection(el: Editable): [number, number] {
  if (isField(el)) {
    const end = el.value.length;
    return [el.selectionStart ?? end, el.selectionEnd ?? end];
  }
  const end = getText(el).length;
  return [end, end];
}

/** zeta 채팅(입력창 포함)이 그려지는 iframe 호스트 — 서식 버튼 줄은 여기서만 띄운다 */
export function isChatHost(hostname: string): boolean {
  return hostname === "frame.pingpong.ai";
}

/**
 * 입력값을 next 로 바꾸고 커서/선택을 [caret, caretEnd] 로.
 * textarea 는 바뀐 부분만 execCommand("insertText") 로 넣어 Ctrl+Z 되돌리기 기록을 남긴다(React 도 input 이벤트로 감지).
 * 실패하면 네이티브 setter + input 이벤트로 대체.
 */
export function replaceText(el: Editable, next: string, caret: number, caretEnd = caret): void {
  el.focus();
  if (isField(el)) {
    const prev = el.value;
    let a = 0;
    while (a < prev.length && a < next.length && prev[a] === next[a]) a++;
    let b = 0;
    while (b < prev.length - a && b < next.length - a && prev[prev.length - 1 - b] === next[next.length - 1 - b]) b++;
    el.setSelectionRange(a, prev.length - b);
    if (document.execCommand?.("insertText", false, next.slice(a, next.length - b))) {
      el.setSelectionRange(caret, caretEnd);
      return;
    }
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, next);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.setSelectionRange(caret, caretEnd);
  } else {
    window.getSelection()?.selectAllChildren(el);
    document.execCommand("insertText", false, next);
  }
}
