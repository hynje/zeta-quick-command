export interface Command {
  /** `/` 뒤에 입력하는 이름 */
  name: string;
  /** 목록에 보이는 설명 */
  label: string;
  /** {input} = 명령어 뒤 내용, {cursor} = 변환 후 커서 위치 */
  template: string;
}

export const DEFAULT_COMMANDS: Command[] = [
  { name: "act", label: "행동/지문", template: "*{input}*{cursor}" },
  { name: "say", label: "대사", template: "\"{input}\"{cursor}" },
  { name: "both", label: "지문 + 대사", template: "*{input}* \"{cursor}\"" },
  { name: "think", label: "속마음", template: "*('{input}')*{cursor}" },
  { name: "ooc", label: "OOC(캐릭터 밖 요청)", template: "(OOC: {input}){cursor}" },
  { name: "time", label: "시간 경과", template: "*시간이 흘러 {input}.*\n{cursor}" },
  { name: "scene", label: "장면 전환", template: "*[장면 전환: {input}]*\n{cursor}" },
  { name: "cont", label: "이어서 진행", template: "(OOC: 방금 장면을 자연스럽게 이어서 진행해 줘. {input}){cursor}" },
];

export interface Expansion {
  text: string;
  cursor: number;
}

const strip = (s: string, mark: string) => s.split(mark).join("");

/**
 * 템플릿을 펼친다. 커서는 {cursor} 자리(없으면 끝).
 * 단, 내용 없이 적용하면(`/act` → Tab) 바로 내용을 쓸 수 있게 첫 {input} 자리(`*|*`)에 커서를 둔다.
 */
export function expand(template: string, input: string): Expansion {
  const text = template.split("{input}").join(input);
  const clean = strip(text, "{cursor}");
  const inputAt = template.indexOf("{input}");
  if (!input && inputAt !== -1) {
    return { text: clean, cursor: strip(template.slice(0, inputAt), "{cursor}").length };
  }
  const idx = text.indexOf("{cursor}");
  return { text: clean, cursor: idx === -1 ? clean.length : idx };
}

/** 이름 앞 `/`·공백 제거, 빈 항목 제거, 이름 중복은 앞의 것만 유지 */
export function sanitize(list: Partial<Command>[]): Command[] {
  const seen = new Set<string>();
  const out: Command[] = [];
  for (const c of list) {
    const name = (c.name ?? "").trim().replace(/^\/+/, "").replace(/\s+/g, "");
    const template = c.template ?? "";
    const key = name.toLowerCase();
    if (!name || !template || seen.has(key)) continue;
    seen.add(key);
    out.push({ name, label: (c.label ?? "").trim(), template });
  }
  return out;
}
