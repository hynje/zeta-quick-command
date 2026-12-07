// 서식 바로가기 버튼: 입력값과 선택 범위를 받아 서식을 넣은 결과를 돌려준다 (순수 함수)

export type FormatKind =
  | "bold" | "italic" | "boldItalic" | "strike" | "heading" | "enlarge" | "divider"
  | "quote" | "list" | "inlineCode" | "codeBlock";

export interface Edit {
  text: string;
  selStart: number;
  selEnd: number;
}

/** 앞 8개는 버튼 줄에 항상 보이고, 나머지는 `⋯ 더보기` 로 */
export const FORMAT_BUTTONS: { kind: FormatKind; label: string; title: string }[] = [
  { kind: "bold", label: "B", title: "볼드 **텍스트**" },
  { kind: "italic", label: "I", title: "상황 설명(기울임) *텍스트*" },
  { kind: "strike", label: "S", title: "취소선 ~텍스트~" },
  { kind: "heading", label: "H", title: "제목 # (누를 때마다 # → ## → ### → 없음)" },
  { kind: "divider", label: "─", title: "구분선 ***" },
  { kind: "quote", label: "❝", title: "인용 >텍스트" },
  { kind: "boldItalic", label: "BI", title: "볼드+기울임 ***텍스트***" },
  { kind: "enlarge", label: "확대", title: "확대체 (다음 줄에 ---)" },
  { kind: "list", label: "•", title: "목록 * 텍스트" },
  { kind: "inlineCode", label: "`", title: "사각형 칸 `텍스트`" },
  { kind: "codeBlock", label: "```", title: "둥근 사각형 ```텍스트```" },
];

const WRAP: Partial<Record<FormatKind, string>> = {
  bold: "**", italic: "*", boldItalic: "***", strike: "~", inlineCode: "`",
};

/** before + 선택(없으면 빈칸) + after 로 감싸고, 선택이 있으면 선택 유지 · 없으면 커서를 가운데 */
function wrap(text: string, s: number, e: number, before: string, after: string): Edit {
  const out = text.slice(0, s) + before + text.slice(s, e) + after + text.slice(e);
  return { text: out, selStart: s + before.length, selEnd: e + before.length };
}

function insert(text: string, s: number, e: number, piece: string, caretInPiece = piece.length): Edit {
  const out = text.slice(0, s) + piece + text.slice(e);
  return { text: out, selStart: s + caretInPiece, selEnd: s + caretInPiece };
}

/** 선택이 있었으면 (뒤에 넣었으므로 위치가 그대로인) 원래 선택을 되돌려 놓는다 */
function keepSelection(edit: Edit, s: number, e: number): Edit {
  return s === e ? edit : { ...edit, selStart: s, selEnd: e };
}

/**
 * 선택 끝이 다음 줄 맨 앞이면(줄 끝 줄바꿈까지 선택한 경우) 그 줄은 선택에 넣지 않는다.
 * 선택이 없으면 그대로.
 */
function lastSelected(text: string, s: number, e: number): number {
  return e > s && text[e - 1] === "\n" ? e - 1 : e;
}

/**
 * 선택에 걸친 모든 줄(선택이 없으면 커서 줄)의 접두어를 바꾼다.
 * `next(line, i)` 는 바꾼 줄을 돌려준다(i 는 대상 줄 순번). 커서·선택은 각 줄에서 바뀐 길이만큼 이동.
 */
function linePrefix(text: string, s: number, e: number, next: (line: string, i: number) => string): Edit {
  const first = text.lastIndexOf("\n", s - 1) + 1;
  const lastIdx = text.indexOf("\n", lastSelected(text, s, e));
  const last = lastIdx === -1 ? text.length : lastIdx;
  const lines = text.slice(first, last).split("\n");
  const replaced = lines.map((l, i) => next(l, i));
  /** 원래 위치 p 를 바뀐 글에서의 위치로 (접두어 안이었으면 줄 맨 앞으로) */
  const map = (p: number): number => {
    let oldStart = first;
    let newStart = first;
    for (let i = 0; i < lines.length; i++) {
      const oldEnd = oldStart + lines[i].length;
      if (p <= oldEnd || i === lines.length - 1) {
        return newStart + Math.max(0, p - oldStart + replaced[i].length - lines[i].length);
      }
      oldStart = oldEnd + 1;
      newStart += replaced[i].length + 1;
    }
    return p;
  };
  return {
    text: text.slice(0, first) + replaced.join("\n") + text.slice(last),
    selStart: map(s),
    selEnd: map(e),
  };
}

/** 여러 줄일 때만 빈 줄을 건너뛴다 (커서만 있는 빈 줄에는 그대로 붙여야 하므로) */
function blankSkipper(text: string, s: number, e: number): (l: string) => boolean {
  let count = 0;
  linePrefix(text, s, e, (l) => (count++, l));
  return (l) => count > 1 && l.trim() === "";
}

/** 인용·목록 토글: 대상 줄(빈 줄 제외)이 모두 이미 붙어 있으면 떼고, 아니면 안 붙은 줄에 붙인다 */
function togglePrefix(text: string, s: number, e: number, mark: string): Edit {
  const isBlank = blankSkipper(text, s, e);
  let allMarked = true;
  linePrefix(text, s, e, (l) => {
    if (!isBlank(l) && !l.startsWith(mark)) allMarked = false;
    return l;
  });
  return linePrefix(text, s, e, (l) => {
    if (isBlank(l) && !l.startsWith(mark)) return l;
    if (allMarked) return l.startsWith(mark) ? l.slice(mark.length) : l;
    return l.startsWith(mark) ? l : mark + l;
  });
}

const HEADING = /^(#{1,3}) /;

/** 제목: 첫 줄(빈 줄 제외)의 # → ## → ### → 없음 다음 단계로 모든 줄을 맞춘다 */
function cycleHeading(text: string, s: number, e: number): Edit {
  const isBlank = blankSkipper(text, s, e);
  let level = -1;
  linePrefix(text, s, e, (l) => {
    if (level === -1 && !isBlank(l)) level = HEADING.exec(l)?.[1].length ?? 0;
    return l;
  });
  const target = level >= 3 ? 0 : Math.max(level, 0) + 1;
  return linePrefix(text, s, e, (l) => {
    if (isBlank(l)) return l;
    const body = l.replace(HEADING, "");
    return target ? "#".repeat(target) + " " + body : body;
  });
}

/** 코드 펜스는 줄 맨 앞에 있어야 하므로, 줄 중간이면 앞뒤에 줄바꿈을 보탠다 */
function fence(text: string, s: number, e: number, open: string, close: string): Edit {
  const pre = s > 0 && text[s - 1] !== "\n" ? "\n" : "";
  const post = e < text.length && text[e] !== "\n" ? "\n" : "";
  if (s === e) return insert(text, s, e, pre + open + close + post, pre.length + open.length);
  return wrap(text, s, e, pre + open, close + post);
}

export function applyFormat(text: string, selStart: number, selEnd: number, kind: FormatKind): Edit {
  let s = Math.min(selStart, selEnd);
  let e = Math.max(selStart, selEnd);
  const mark = WRAP[kind];
  if (mark) {
    // 더블클릭 선택에 딸려 온 앞뒤 공백은 감싸지 않음 (공백이 붙으면 마크다운 서식이 안 됨)
    while (s < e && /\s/.test(text[s])) s++;
    while (e > s && /\s/.test(text[e - 1])) e--;
    return wrap(text, s, e, mark, mark);
  }
  switch (kind) {
    case "heading": return cycleHeading(text, s, e);
    // 이미 붙어 있으면 해제(토글)
    case "quote": return togglePrefix(text, s, e, ">");
    case "list": return togglePrefix(text, s, e, "* ");
    // 아래 둘은 선택한 글을 지우지 않는다: 선택이 있으면 그 뒤에 넣고 선택은 그대로
    case "enlarge": {
      const endIdx = text.indexOf("\n", lastSelected(text, s, e));
      const at = endIdx === -1 ? text.length : endIdx;
      return keepSelection(insert(text, at, at, "\n---"), s, e);
    }
    case "divider": return keepSelection(insert(text, e, e, "\n\n***\n\n"), s, e);
    case "codeBlock": return fence(text, s, e, "```\n", "\n```");
    default: return { text, selStart, selEnd };
  }
}
