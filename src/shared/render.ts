// zeta 와 같은 방식(micromark + GFM)으로 메시지를 HTML 로 바꿔 미리보기에 쓴다.
import { micromark } from "micromark";
import { gfm, gfmHtml } from "micromark-extension-gfm";
import { t } from "./i18n";

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

/** 문단 안 줄바꿈(엔터 한 번)을 화면에서도 줄바꿈으로 — zeta 채팅에서 그렇게 보임 */
function softBreaks(html: string): string {
  return html.replace(/<p>([\s\S]*?)<\/p>/g, (_, body: string) => `<p>${body.replace(/\n/g, "<br />\n")}</p>`);
}

/** zeta 상태창 카드 왼쪽의 보드 아이콘 */
const BOARD_ICON =
  '<svg class="zqc-ib-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">' +
  '<rect x="2" y="2" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
  '<path d="M5 6h6M5 8.5h6M5 11h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

/** {{user}} 강조 — 태그(속성) 안은 건드리지 않고 글자 부분만 */
function highlightUser(html: string): string {
  return html.replace(/(<[^>]*>)|\{\{user\}\}/g, (m, tag?: string) => tag ?? '<span class="zqc-user">{{user}}</span>');
}

/** InfoBox 본문(이미 이스케이프됨) → 상태창 카드. `[이름]` 은 구역, `라벨: 값` 은 한 줄 */
function renderInfoBox(body: string): string {
  const rows = body
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const sec = /^\[(.+)\]$/.exec(line);
      if (sec) return `<div class="zqc-ib-section">${sec[1]}</div>`;
      const i = line.indexOf(":");
      if (i === -1) return `<div class="zqc-ib-row"><span class="zqc-ib-value">${line}</span></div>`;
      const label = line.slice(0, i).trim();
      const value = line.slice(i + 1).trim();
      return `<div class="zqc-ib-row"><span class="zqc-ib-label">${label}</span> <span class="zqc-ib-value">${value}</span></div>`;
    });
  return `<details class="zqc-infobox" open><summary class="zqc-infobox-title">${BOARD_ICON}${escapeHtml(t("infobox"))}</summary>${rows.join("")}</details>`;
}

export function renderPreview(text: string): string {
  // HTML 태그·위험한 링크는 micromark 기본값대로 이스케이프/차단
  const html = micromark(text, { extensions: [gfm()], htmlExtensions: [gfmHtml()] });
  return highlightUser(softBreaks(html)
    .replace(/<pre><code class="language-InfoBox">([\s\S]*?)<\/code><\/pre>/g, (_, body: string) => renderInfoBox(body)));
}
