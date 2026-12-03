// zeta 와 같은 방식(micromark + GFM)으로 메시지를 HTML 로 바꿔 미리보기에 쓴다.
import { micromark } from "micromark";
import { gfm, gfmHtml } from "micromark-extension-gfm";

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

/** 문단 안 줄바꿈(엔터 한 번)을 화면에서도 줄바꿈으로 — zeta 채팅에서 그렇게 보임 */
function softBreaks(html: string): string {
  return html.replace(/<p>([\s\S]*?)<\/p>/g, (_, body: string) => `<p>${body.replace(/\n/g, "<br />\n")}</p>`);
}

export function renderPreview(text: string): string {
  // HTML 태그·위험한 링크는 micromark 기본값대로 이스케이프/차단
  const html = micromark(text, { extensions: [gfm()], htmlExtensions: [gfmHtml()] });
  return softBreaks(html);
}
