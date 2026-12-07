import type { Command } from "../shared/commands";

export interface Token {
  /** `/` 의 위치 */
  start: number;
  /** 토큰 끝(= 커서 위치) */
  end: number;
  /** 소문자로 바꾼 명령어 이름 */
  name: string;
  /** 명령어 뒤 내용 */
  input: string;
  /** 이름 뒤에 공백이 있음 = 이름 입력이 끝남 */
  nameDone: boolean;
}

// 줄 시작, 공백, 또는 기호(*, ", ) 등) 뒤의 "/" 만 명령어로 인식 (URL·분수 등은 무시)
const TOKEN_RE = /(^|[^0-9A-Za-z가-힣ㄱ-ㅎㅏ-ㅣ/:])\/([^\s/]*)(?:(\s)(.*))?$/;

/** 커서가 있는 줄에서 `/명령어 내용` 토큰을 찾는다 */
export function findToken(text: string, caret: number): Token | null {
  const lineStart = text.lastIndexOf("\n", caret - 1) + 1;
  const line = text.slice(lineStart, caret);
  const m = line.match(TOKEN_RE);
  if (!m || m.index == null) return null;
  return {
    start: lineStart + m.index + m[1].length,
    end: caret,
    name: m[2].toLowerCase(),
    input: m[4] ?? "",
    nameDone: m[3] != null,
  };
}

/** 이름 입력 중이면 접두어 일치, 이름 입력이 끝났으면 정확히 일치하는 명령어만 */
export function matchCommands(commands: Command[], tok: Token): Command[] {
  return commands.filter((c) => {
    const n = c.name.toLowerCase();
    return tok.nameDone ? n === tok.name : n.startsWith(tok.name);
  });
}

/** 커서 앞 단어가 `@` 로 시작하는지 = zeta 가 서술자 선택 줄을 띄운 상태 */
export function isMentionAtCaret(text: string, caret: number): boolean {
  return /(^|\s)@\S*$/.test(text.slice(0, caret));
}

/**
 * Tab/Enter 로 고른 명령어를 바로 변환하지 않고 이름만 완성해야 하는지.
 * 이름 입력 중(공백 전)이고 내용 자리({input})가 있는 명령어면 이름만 완성 → 내용을 쓰며 미리보기.
 */
export function shouldComplete(tok: Token, command: Command): boolean {
  return !tok.nameDone && command.template.includes("{input}");
}

/** 토큰을 `/이름 ` 으로 바꾼다. 커서는 공백 뒤, 커서 바로 뒤에 이미 공백이 있으면 그 공백을 쓴다 */
export function completeName(text: string, tok: Token, name: string): { text: string; caret: number } {
  const before = text.slice(0, tok.start) + "/" + name;
  const after = text.slice(tok.end);
  const next = after.startsWith(" ") ? before + after : before + " " + after;
  return { text: next, caret: before.length + 1 };
}
