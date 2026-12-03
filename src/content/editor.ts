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

/** React 등 프레임워크가 변경을 인식하도록 네이티브 setter + input 이벤트 사용 */
export function replaceText(el: Editable, next: string, caret: number, caretEnd = caret): void {
  el.focus();
  if (isField(el)) {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, next);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.setSelectionRange(caret, caretEnd);
  } else {
    window.getSelection()?.selectAllChildren(el);
    document.execCommand("insertText", false, next);
  }
}
