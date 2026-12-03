// 입력창 위 서식 바로가기 버튼 줄 (UI 전용)
import { FORMAT_BUTTONS, FormatKind } from "../shared/format";
import { escapeHtml } from "../shared/render";

/** 입력창 오른쪽 위 zeta 아이콘 4개(신고·수정·마법봉·되돌리기) 자리 — 2026-12-03 실제 화면 기준 */
const RIGHT_RESERVED = 170;
const LEFT = 12;

/**
 * 버튼 줄 위치·최대 폭. zeta 입력창(textarea)은 비어 있으면 아주 좁아지므로 입력창 폭이 아니라
 * 채팅 프레임(뷰포트) 폭 기준으로 왼쪽 끝에 붙인다.
 */
export function toolbarBox(viewportWidth: number): { left: number; maxWidth: number } {
  return { left: LEFT, maxWidth: Math.max(120, viewportWidth - LEFT - RIGHT_RESERVED) };
}
/** 폭이 넉넉해도 버튼 줄에는 앞 7개까지만, 나머지는 `⋯` 메뉴로 */
const FIXED_COUNT = 7;

export class Toolbar {
  onPick: (kind: FormatKind) => void = () => {};
  readonly root: HTMLDivElement;
  private more: HTMLDivElement;
  private target: Element | null = null;
  private frame = 0;
  /** 입력창이 여러 줄로 커지거나 줄어들면 위치를 다시 잡는다 (zeta 는 입력 후 비동기로 크기를 바꿈) */
  private resizeObs: ResizeObserver | null =
    typeof ResizeObserver === "function" ? new ResizeObserver(() => this.reposition()) : null;

  constructor() {
    this.root = document.createElement("div");
    this.root.className = "zqc-toolbar";
    const btn = (b: (typeof FORMAT_BUTTONS)[number]) =>
      `<button type="button" class="zqc-tb-btn" data-kind="${b.kind}" title="${escapeHtml(b.title)}">${escapeHtml(b.label)}</button>`;
    // 버튼 줄과 메뉴에 모두 그려 두고, 폭에 따라 어느 쪽에 보일지 showFor 에서 정한다
    this.root.innerHTML =
      `<div class="zqc-tb-bar">${FORMAT_BUTTONS.slice(0, FIXED_COUNT).map(btn).join("")}</div>` +
      '<button type="button" class="zqc-tb-btn zqc-tb-more" title="더보기">⋯</button>' +
      `<div class="zqc-tb-menu">${FORMAT_BUTTONS.map(btn).join("")}</div>`;
    this.more = this.root.querySelector(".zqc-tb-menu")!;
    // 버튼을 눌러도 입력창 포커스·선택이 유지되게
    this.root.addEventListener("mousedown", (e) => e.preventDefault());
    this.root.addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>(".zqc-tb-btn");
      if (!b) return;
      if (b.classList.contains("zqc-tb-more")) {
        this.more.classList.toggle("zqc-open");
        return;
      }
      this.more.classList.remove("zqc-open");
      this.onPick(b.dataset.kind as FormatKind);
    });
    // ⋯ 메뉴는 바깥을 누르면 닫는다
    document.addEventListener("mousedown", (e) => {
      if (!this.root.contains(e.target as Node)) this.more.classList.remove("zqc-open");
    }, true);
    (document.body ?? document.documentElement).appendChild(this.root);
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

  /** 입력창 바로 위, 채팅 프레임 왼쪽 끝에 붙인다. 폭은 오른쪽 zeta 아이콘 자리를 비운 만큼 */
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
    const { left, maxWidth } = toolbarBox(window.innerWidth);
    Object.assign(this.root.style, { left: `${left}px`, maxWidth: `${maxWidth}px` });
    this.fit(maxWidth);
    const h = this.root.offsetHeight;
    let top = r.top - h - 6;
    if (top < 4) top = r.bottom + 6;
    this.root.style.top = `${top}px`;
  }

  /** 폭을 넘는 버튼은 버튼 줄에서 숨기고 메뉴에서 보이게 */
  private fit(maxWidth: number): void {
    const barBtns = [...this.root.querySelectorAll<HTMLElement>(".zqc-tb-bar .zqc-tb-btn")];
    const menuBtns = [...this.more.querySelectorAll<HTMLElement>(".zqc-tb-btn")];
    barBtns.forEach((b) => (b.style.display = ""));
    const moreW = this.root.querySelector<HTMLElement>(".zqc-tb-more")!.offsetWidth + 16;
    let used = 0;
    const shown = new Set<string>();
    for (const b of barBtns) {
      used += b.offsetWidth + 4;
      if (used > maxWidth - moreW) b.style.display = "none";
      else shown.add(b.dataset.kind!);
    }
    menuBtns.forEach((b) => (b.style.display = shown.has(b.dataset.kind!) ? "none" : ""));
  }

  hide(): void {
    if (this.target) this.resizeObs?.unobserve(this.target);
    this.target = null;
    this.root.classList.remove("zqc-open");
    this.more.classList.remove("zqc-open");
  }
}
