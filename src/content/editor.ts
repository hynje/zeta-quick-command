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

/** 입력창 오른쪽 위 zeta 아이콘(신고·수정·요청 재생성·재생성) 버튼 이름 — 2026-12-21 사용자 제공 HTML 기준 */
const ACTION_LABELS = ["Report message", "Edit message", "Regenerate with a request", "Regenerate answers"];

/**
 * zeta 아이콘 4개를 감싼 줄. 화면에 보이는 것 중 입력창 위에서 가장 가까운 것.
 * zeta 가 답을 출력하는 동안엔 이 줄이 사라진다 → 없으면 null.
 */
export function findActionRow(input: Element): Element | null {
  const inputTop = input.getBoundingClientRect().top;
  const sel = ACTION_LABELS.map((l) => `button[aria-label="${l}"]`).join(",");
  let best: Element | null = null;
  let bestBottom = -Infinity;
  for (const b of document.querySelectorAll(sel)) {
    const row = b.parentElement;
    if (!row) continue;
    const r = row.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom > inputTop + 4) continue;
    if (r.bottom > bestBottom) {
      best = row;
      bestBottom = r.bottom;
    }
  }
  return best;
}

/** 입력 상자: 입력창에서 위로 올라가며 보내기 버튼도 감싼 첫 요소. 못 찾으면 null */
export function findInputBox(input: Element): Element | null {
  let box = input.parentElement;
  while (box && !box.querySelector('[data-testid="chat-send-button"]')) box = box.parentElement;
  return box;
}

/**
 * 입력 상자(입력창·"무료"·보내기 버튼을 감싼 둥근 상자) 안쪽 왼쪽 끝 x.
 * 입력창에서 위로 올라가며 보내기 버튼도 감싼 첫 요소를 상자로 보고, 그 안 버튼·입력창 중 가장 왼쪽.
 * zeta 는 두 줄 이상이면 "무료" 버튼을 아래로 내리고 입력창을 왼쪽 끝까지 넓히는데, 이 값은 줄 수와 상관없이 같다.
 * 상자를 못 찾으면 null.
 */
export function inputBoxLeft(input: Element): number | null {
  const box = findInputBox(input);
  if (!box) return null;
  let left = input.getBoundingClientRect().left;
  for (const b of box.querySelectorAll("button")) {
    const r = b.getBoundingClientRect();
    if (r.width && r.height) left = Math.min(left, r.left);
  }
  return left;
}
