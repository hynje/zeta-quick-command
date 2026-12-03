// 버튼 줄 이모지 페이지: 기본 목록·입력·설정값 정리 (순수 함수)
import type { Edit } from "./format";

export const DEFAULT_EMOJIS: string[] = ["😊", "😂", "😡", "❤️", "🔥", "💦", "👍", "📅", "⏰", "📍", "🎬"];

/** chrome.storage.sync 항목 크기 제한(8KB)을 넉넉히 지키는 최대 개수 */
const MAX_EMOJIS = 60;

/** 선택 영역을 piece 로 바꾸거나(선택 없으면 커서에 넣기) 커서를 piece 바로 뒤로 */
export function insertAtSelection(text: string, selStart: number, selEnd: number, piece: string): Edit {
  const s = Math.min(selStart, selEnd);
  const e = Math.max(selStart, selEnd);
  const caret = s + piece.length;
  return { text: text.slice(0, s) + piece + text.slice(e), selStart: caret, selEnd: caret };
}

/** 글자(그래핌) 단위 분리 — 👍🏻·👨‍👩‍👧 같은 합성 이모지를 쪼개지 않음 */
function graphemes(s: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)].map((x) => x.segment);
  }
  return Array.from(s);
}

/** 설정 입력란 글(공백 구분, 붙여 써도 됨)을 이모지 목록으로. 공백 제거·중복 제거 */
export function parseEmojis(input: string): string[] {
  const out: string[] = [];
  for (const g of graphemes(input)) {
    if (/^\s+$/.test(g) || out.includes(g)) continue;
    out.push(g);
  }
  return out.slice(0, MAX_EMOJIS);
}

/** 저장된 값을 믿지 않고 정리. 쓸 게 없으면 기본 목록 */
export function sanitizeEmojis(value: unknown): string[] {
  if (!Array.isArray(value)) return DEFAULT_EMOJIS.slice();
  const list = parseEmojis(value.filter((v): v is string => typeof v === "string").join(" "));
  return list.length ? list : DEFAULT_EMOJIS.slice();
}
