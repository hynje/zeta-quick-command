// 서식 바로가기 버튼: 입력값과 선택 범위를 받아 서식을 넣은 결과를 돌려준다 (순수 함수)

export type FormatKind =
  | "bold" | "italic" | "boldItalic" | "strike" | "heading" | "enlarge" | "divider"
  | "quote" | "list" | "inlineCode" | "codeBlock" | "infoBox" | "user";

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
  { kind: "infoBox", label: "InfoBox", title: "상태창 ```InfoBox```" },
  { kind: "boldItalic", label: "BI", title: "볼드+기울임 ***텍스트***" },
  { kind: "enlarge", label: "확대", title: "확대체 (다음 줄에 ---)" },
  { kind: "list", label: "•", title: "목록 * 텍스트" },
  { kind: "inlineCode", label: "`", title: "사각형 칸 `텍스트`" },
  { kind: "codeBlock", label: "코드", title: "둥근 사각형 ```텍스트```" },
  { kind: "user", label: "{{user}}", title: "유저 이름 {{user}}" },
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

/** 커서 줄의 접두어를 바꾼다. 커서·선택은 바뀐 길이만큼 이동 */
function linePrefix(text: string, s: number, e: number, next: (line: string) => string): Edit {
  const lineStart = text.lastIndexOf("\n", s - 1) + 1;
  const endIdx = text.indexOf("\n", lineStart);
  const lineEnd = endIdx === -1 ? text.length : endIdx;
  const line = text.slice(lineStart, lineEnd);
  const replaced = next(line);
  const diff = replaced.length - line.length;
  return {
    text: text.slice(0, lineStart) + replaced + text.slice(lineEnd),
    selStart: Math.max(lineStart, s + diff),
    selEnd: Math.max(lineStart, e + diff),
  };
}

function cycleHeading(line: string): string {
  const m = /^(#{1,3}) /.exec(line);
  const body = m ? line.slice(m[0].length) : line;
  const level = m ? m[1].length : 0;
  return level >= 3 ? body : "#".repeat(level + 1) + " " + body;
}

/** 코드 펜스는 줄 맨 앞에 있어야 하므로, 줄 중간이면 앞뒤에 줄바꿈을 보탠다 */
function fence(text: string, s: number, e: number, open: string, close: string, emptyBody = "", caretInBody = 0): Edit {
  const pre = s > 0 && text[s - 1] !== "\n" ? "\n" : "";
  const post = e < text.length && text[e] !== "\n" ? "\n" : "";
  if (s === e) return insert(text, s, e, pre + open + emptyBody + close + post, pre.length + open.length + caretInBody);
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
    case "heading": return linePrefix(text, s, e, cycleHeading);
    // 이미 붙어 있으면 해제(토글)
    case "quote": return linePrefix(text, s, e, (l) => (l.startsWith(">") ? l.slice(1) : ">" + l));
    case "list": return linePrefix(text, s, e, (l) => (l.startsWith("* ") ? l.slice(2) : "* " + l));
    case "enlarge": {
      const endIdx = text.indexOf("\n", e);
      const at = endIdx === -1 ? text.length : endIdx;
      return insert(text, at, at, "\n---");
    }
    case "divider": return insert(text, s, e, "\n\n***\n\n");
    case "codeBlock": return fence(text, s, e, "```\n", "\n```");
    case "infoBox": return fence(text, s, e, "```InfoBox\n", "\n```", "라벨: ", 4);
    case "user": return insert(text, s, e, "{{user}}");
    default: return { text, selStart, selEnd };
  }
}
