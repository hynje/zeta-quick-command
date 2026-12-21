// 입력창 위 서식 바로가기 버튼 줄 (UI 전용) — 서식 페이지 ↔ 이모지 페이지
import { FORMAT_BUTTONS, FormatKind } from "../shared/format";
import { DEFAULT_EMOJIS } from "../shared/emoji";
import { escapeHtml } from "../shared/render";
import { findActionRow, findInputBox, inputBoxLeft } from "./editor";

/**
 * zeta 아이콘 줄을 못 찾았을 때 오른쪽에 비워 둘 자리.
 * 2026-12-07 실제 화면(채팅 폭 485px) 캡처 기준: 아이콘 줄이 오른쪽 끝에서 156px 차지 + 여유 6px
 */
const RIGHT_RESERVED = 162;
/** 버튼 사이 간격 (content.css 의 gap 과 같게) */
const GAP = 2;
/** 화면 왼쪽 끝 최소 여백 (`/` 팝업과 같게) */
const MIN_LEFT = 8;
/** zeta 아이콘 줄과 버튼 줄 사이 간격 */
const ROW_GAP = 8;

/**
 * 버튼 줄 오른쪽 끝·최대 폭. 오른쪽 끝은 zeta 아이콘 줄 왼쪽(못 찾으면 프레임 오른쪽에서 162px),
 * 최대 폭은 화면 왼쪽 끝(8px)까지 — 좁은 화면에선 입력창 왼쪽 버튼("무료") 위로 넘어가도 된다.
 */
export function toolbarBox(rowLeft: number | null, viewportWidth: number): { right: number; maxWidth: number } {
  const right = rowLeft !== null ? rowLeft - ROW_GAP : viewportWidth - RIGHT_RESERVED;
  return { right, maxWidth: Math.max(120, right - MIN_LEFT) };
}

/**
 * 버튼 줄 왼쪽: 보통은 입력 상자 안쪽 왼쪽 끝("무료" 버튼 왼쪽과 같은 선, 줄 수가 바뀌어도 고정). 그 자리에서 다 안 들어가면
 * 오른쪽 끝은 그대로 두고 왼쪽으로 넓힌다(최소 8px).
 */
export function toolbarLeft(anchorLeft: number, right: number, width: number): number {
  return Math.max(MIN_LEFT, Math.min(anchorLeft, right - width));
}

/**
 * 버튼 줄 top: 맞출 세로 가운데(zeta 아이콘 줄 가운데)가 있으면 거기에 가운데를 맞추고,
 * 없으면 입력창 바로 위(위쪽 자리가 없으면 아래).
 */
export function toolbarTop(height: number, centerY: number | null, input: { top: number; bottom: number }): number {
  if (centerY !== null) return Math.round(centerY - height / 2);
  const top = input.top - height - 6;
  return top < 4 ? input.bottom + 6 : top;
}

/**
 * 출력 중이라 버튼 줄을 숨길지: zeta 가 답을 출력하는 동안(입력창 오른쪽 위 아이콘 줄이 사라짐) 숨기되,
 * 그 사이에 입력을 시작하면(입력창에 글이 있으면) 다시 보인다.
 */
export function hideForOutput(s: { hasActionRow: boolean; hasText: boolean }): boolean {
  return !s.hasActionRow && !s.hasText;
}

/** 서식 페이지는 폭이 넉넉해도 버튼 줄에 앞 8개까지만, 나머지는 `⋯` 메뉴로 */
const FIXED_COUNT = 8;

/** 페이지 전환 버튼 아이콘 (선 그림, 글자색을 따라감) — 이모지 목록의 😊 와 헷갈리지 않게 컬러 이모지 대신 SVG */
const SVG = (body: string) =>
  `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
/** 이모지 페이지로: 웃는 얼굴 */
const EMOJI_ICON = SVG('<circle cx="8" cy="8" r="6.3"/><path d="M5.3 9.6q2.7 2.6 5.4 0"/><circle cx="5.9" cy="6.4" r=".5" fill="currentColor"/><circle cx="10.1" cy="6.4" r=".5" fill="currentColor"/>');
/** 서식 페이지로: 밑줄 친 A */
const FORMAT_ICON = SVG('<path d="M4.5 11.5 8 2.5l3.5 9M5.8 8.2h4.4M3 14h10"/>');

export type ToolbarPage = "format" | "emoji";
export type ToolbarPick = { type: "format"; kind: FormatKind } | { type: "emoji"; char: string };

export class Toolbar {
  onPick: (pick: ToolbarPick) => void = () => {};
  readonly root: HTMLDivElement;
  /** 지금 보이는 페이지 — 탭(프레임) 안에서만 기억, 저장하지 않음 */
  page: ToolbarPage = "format";
  private emojis: string[] = DEFAULT_EMOJIS.slice();
  private bar: HTMLDivElement;
  private more: HTMLDivElement;
  private pageBtn: HTMLButtonElement;
  private target: Element | null = null;
  /**
   * 입력 상자 top 에서 zeta 아이콘 줄 가운데까지의 거리(마지막으로 잰 값).
   * zeta 가 출력하는 동안엔 아이콘 줄이 없으므로, 그 사이 입력을 시작해 버튼 줄이 보일 때 이 값으로 같은 높이를 유지
   */
  private rowOffset: number | null = null;
  /** 마지막으로 잰 zeta 아이콘 줄 왼쪽 x — 출력 중에도 버튼 줄 오른쪽 끝(폭)을 그대로 유지 */
  private rowLeft: number | null = null;
  private frame = 0;
  /** 입력창이 여러 줄로 커지거나 줄어들면 위치를 다시 잡는다 (zeta 는 입력 후 비동기로 크기를 바꿈) */
  private resizeObs: ResizeObserver | null =
    typeof ResizeObserver === "function" ? new ResizeObserver(() => this.reposition()) : null;

  constructor() {
    this.root = document.createElement("div");
    this.root.className = "zqc-toolbar";
    // 줄 | ⋯ | 페이지 전환(맨 오른쪽 고정) | 메뉴(위로 띄움)
    this.root.innerHTML =
      '<div class="zqc-tb-bar"></div>' +
      '<button type="button" class="zqc-tb-btn zqc-tb-more" title="더보기">⋯</button>' +
      '<button type="button" class="zqc-tb-btn zqc-tb-page"></button>' +
      '<div class="zqc-tb-menu"></div>';
    this.bar = this.root.querySelector(".zqc-tb-bar")!;
    this.more = this.root.querySelector(".zqc-tb-menu")!;
    this.pageBtn = this.root.querySelector(".zqc-tb-page")!;
    this.render();
    // 버튼을 눌러도 입력창 포커스·선택이 유지되게
    this.root.addEventListener("mousedown", (e) => e.preventDefault());
    this.root.addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>(".zqc-tb-btn");
      if (!b) return;
      if (b === this.pageBtn) {
        this.setPage(this.page === "format" ? "emoji" : "format");
        return;
      }
      if (b.classList.contains("zqc-tb-more")) {
        this.more.classList.toggle("zqc-open");
        return;
      }
      this.more.classList.remove("zqc-open");
      if (b.dataset.kind) this.onPick({ type: "format", kind: b.dataset.kind as FormatKind });
      else if (b.dataset.emoji) this.onPick({ type: "emoji", char: b.dataset.emoji });
    });
    // ⋯ 메뉴는 바깥을 누르면 닫는다
    document.addEventListener("mousedown", (e) => {
      if (!this.root.contains(e.target as Node)) this.more.classList.remove("zqc-open");
    }, true);
    (document.body ?? document.documentElement).appendChild(this.root);
  }

  /** 이모지 페이지 목록 바꾸기 (설정 변경 시) */
  setEmojis(list: string[]): void {
    this.emojis = list.slice();
    if (this.page === "emoji") this.render();
  }

  private setPage(page: ToolbarPage): void {
    this.page = page;
    this.render();
    if (this.target && this.isOpen) this.place(this.target);
  }

  /** 전환 버튼: 다음에 갈 페이지의 아이콘을 보여 준다 */
  private setPageButton(icon: string, to: string): void {
    this.pageBtn.innerHTML = icon;
    this.pageBtn.title = to;
    this.pageBtn.setAttribute("aria-label", to);
  }

  /** 지금 페이지의 버튼을 줄과 메뉴에 모두 그려 두고, 폭에 따라 어느 쪽에 보일지 fit 에서 정한다 */
  private render(): void {
    this.more.classList.remove("zqc-open");
    let btns: string[];
    let barCount: number;
    if (this.page === "format") {
      btns = FORMAT_BUTTONS.map((b, i) =>
        `<button type="button" class="zqc-tb-btn" data-i="${i}" data-kind="${b.kind}" title="${escapeHtml(b.title)}">${escapeHtml(b.label)}</button>`);
      barCount = FIXED_COUNT;
      this.setPageButton(EMOJI_ICON, "이모지");
    } else {
      btns = this.emojis.map((c, i) =>
        `<button type="button" class="zqc-tb-btn zqc-tb-emoji" data-i="${i}" data-emoji="${escapeHtml(c)}">${escapeHtml(c)}</button>`);
      barCount = btns.length;
      this.setPageButton(FORMAT_ICON, "서식");
    }
    this.bar.innerHTML = btns.slice(0, barCount).join("");
    this.more.innerHTML = btns.join("");
    this.more.classList.toggle("zqc-tb-grid", this.page === "emoji");
  }

  /** 다음 프레임에 한 번만 다시 배치 (스크롤·크기 변화가 몰려도 한 번만 측정) */
  reposition(): void {
    if (this.frame || !this.target || !this.isOpen) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      if (this.target && this.isOpen) this.place(this.target);
    });
  }

  get isOpen(): boolean {
    return this.root.classList.contains("zqc-open");
  }

  /** 입력 상자 왼쪽 끝(줄 수와 상관없이 고정, 좁으면 왼쪽으로 넓힘), 오른쪽 zeta 아이콘 줄과 같은 높이에 붙인다 */
  showFor(target: Element): void {
    this.root.classList.add("zqc-open");
    if (this.target !== target) {
      if (this.target) this.resizeObs?.unobserve(this.target);
      this.target = target;
      this.resizeObs?.observe(target);
    }
    this.place(target);
  }

  private place(target: Element): void {
    const r = target.getBoundingClientRect();
    const rowRect = findActionRow(target)?.getBoundingClientRect() ?? null;
    if (rowRect) this.rowLeft = rowRect.left;
    const { right, maxWidth } = toolbarBox(this.rowLeft, window.innerWidth);
    Object.assign(this.root.style, { left: "0px", maxWidth: `${maxWidth}px` });
    this.fit(maxWidth);
    this.root.style.left = `${toolbarLeft(inputBoxLeft(target) ?? r.left, right, this.root.offsetWidth)}px`;
    const boxTop = findInputBox(target)?.getBoundingClientRect().top ?? null;
    let centerY: number | null = null;
    if (rowRect) {
      centerY = rowRect.top + rowRect.height / 2;
      if (boxTop !== null) this.rowOffset = boxTop - centerY;
    } else if (boxTop !== null && this.rowOffset !== null) {
      centerY = boxTop - this.rowOffset;
    }
    this.root.style.top = `${toolbarTop(this.root.offsetHeight, centerY, r)}px`;
  }

  /** 폭을 넘는 버튼은 버튼 줄에서 숨기고 메뉴에서 보이게 */
  private fit(maxWidth: number): void {
    const barBtns = [...this.bar.querySelectorAll<HTMLElement>(".zqc-tb-btn")];
    const menuBtns = [...this.more.querySelectorAll<HTMLElement>(".zqc-tb-btn")];
    barBtns.forEach((b) => (b.style.display = ""));
    // ⋯ 와 페이지 전환 버튼은 항상 보이게 자리를 먼저 뺀다
    // (그 둘 + 앞 간격 2개 + 버튼 줄 안쪽 여백 4px×2 + 테두리 1px×2)
    const moreBtn = this.root.querySelector<HTMLElement>(".zqc-tb-more")!;
    moreBtn.style.display = "";
    const reserved = moreBtn.offsetWidth + this.pageBtn.offsetWidth + GAP * 2 + 10;
    // 버튼 n 개의 폭 = 버튼 폭 합 + 간격 (n-1) 개
    let used = -GAP;
    const shown = new Set<string>();
    for (const b of barBtns) {
      used += b.offsetWidth + GAP;
      if (used > maxWidth - reserved) b.style.display = "none";
      else shown.add(b.dataset.i!);
    }
    menuBtns.forEach((b) => (b.style.display = shown.has(b.dataset.i!) ? "none" : ""));
    // 메뉴에 남는 게 없으면 ⋯ 도 숨김
    moreBtn.style.display = menuBtns.length > shown.size ? "" : "none";
  }

  hide(): void {
    if (this.target) this.resizeObs?.unobserve(this.target);
    this.target = null;
    this.root.classList.remove("zqc-open");
    this.more.classList.remove("zqc-open");
  }
}
