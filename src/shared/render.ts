// zeta 스타일 미리보기: *지문* → 기울임/회색, "대사" → 강조, (OOC: …) → 파랑

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

export function renderPreview(text: string): string {
  // 한 번에 토큰화해서 태그 속 따옴표가 다시 치환되지 않도록 함
  const re = /\*([^*\n]+)\*|"([^"\n]*)"|\((OOC:[^)]*)\)/g;
  let out = "";
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    out += escapeHtml(text.slice(last, m.index));
    if (m[1] != null) out += `<em class="zqc-narr">${escapeHtml(m[1])}</em>`;
    else if (m[2] != null) out += `<span class="zqc-dlg">&quot;${escapeHtml(m[2])}&quot;</span>`;
    else out += `<span class="zqc-ooc">(${escapeHtml(m[3])})</span>`;
    last = re.lastIndex;
  }
  out += escapeHtml(text.slice(last));
  return out.replace(/\n/g, "<br>");
}
