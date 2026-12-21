import { Command, expand } from "../shared/commands";
import { escapeHtml, renderPreview } from "../shared/render";
import { inputBoxLeft } from "./editor";

/**
 * 팝업 가로 위치·폭: 서식 버튼 줄처럼 입력 상자 왼쪽 끝("무료" 버튼 왼쪽 선)에 고정,
 * 폭은 520px(화면이 좁으면 오른쪽 8px 여백까지, 최소 240px).
 * 입력창 폭을 따르지 않으므로 한 줄 ↔ 여러 줄로 바뀌어도 움직이지 않는다.
 */
export function paletteBox(anchorLeft: number, viewportWidth: number): { left: number; width: number } {
  const left = Math.max(8, anchorLeft);
  return { left, width: Math.max(240, Math.min(520, viewportWidth - left - 8)) };
}

/** 입력창 위에 뜨는 명령어 목록 + 미리보기 */
export class Palette {
  readonly root: HTMLDivElement;
  private list: HTMLDivElement;
  private preview: HTMLDivElement;
  private hint: HTMLDivElement;
  private items: Command[] = [];
  private input = "";
  selected = 0;
  onPick: (index: number) => void = () => {};
  private target: Element | null = null;
  /** zeta 는 입력 후 비동기로 입력창 크기를 바꾸므로(한 줄 ↔ 여러 줄), 크기가 바뀌면 다시 배치 */
  private resizeObs: ResizeObserver | null =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(() => {
          if (this.target && this.isOpen) this.placeNear(this.target);
        })
      : null;

  constructor() {
    this.root = document.createElement("div");
    this.root.className = "zqc-panel";
    this.root.innerHTML =
      '<div class="zqc-list"></div>' +
      '<div class="zqc-preview"><div class="zqc-preview-title">미리보기</div><div class="zqc-preview-body zqc-bubble"></div></div>' +
      '<div class="zqc-hint"></div>';
    this.list = this.root.querySelector(".zqc-list")!;
    this.preview = this.root.querySelector(".zqc-preview-body")!;
    this.hint = this.root.querySelector(".zqc-hint")!;
    document.documentElement.appendChild(this.root);
  }

  get isOpen(): boolean {
    return this.root.classList.contains("zqc-open");
  }

  get current(): Command | undefined {
    return this.items[this.selected];
  }

  /** stage: "name" = 이름 고르는 중, "input" = 이름 뒤 내용 쓰는 중 */
  show(items: Command[], input: string, resetSelection: boolean, stage: "name" | "input" = "name"): void {
    this.hint.textContent = stage === "name" ? "↑↓ 선택 · Tab/Enter 고르기 · Esc 닫기" : "Tab/Enter 변환 · Esc 닫기";
    this.items = items;
    this.input = input;
    if (resetSelection) this.selected = 0;
    this.selected = Math.min(this.selected, items.length - 1);
    this.draw();
  }

  move(delta: number): void {
    const n = this.items.length;
    this.selected = (this.selected + delta + n) % n;
    this.draw();
  }

  hide(): void {
    this.root.classList.remove("zqc-open");
    if (this.target) this.resizeObs?.unobserve(this.target);
    this.target = null;
  }

  /** 가로는 입력 상자 왼쪽 끝 고정, 세로는 입력창 바로 위(자리가 없으면 아래) */
  placeNear(target: Element): void {
    if (this.target !== target) {
      if (this.target) this.resizeObs?.unobserve(this.target);
      this.target = target;
      this.resizeObs?.observe(target);
    }
    const r = target.getBoundingClientRect();
    const { left, width } = paletteBox(inputBoxLeft(target) ?? r.left, window.innerWidth);
    // 폭을 먼저 정해야 높이(줄바꿈)가 맞게 잰다
    Object.assign(this.root.style, { left: `${left}px`, width: `${width}px` });
    const h = this.root.offsetHeight;
    let top = r.top - h - 8;
    if (top < 8) top = r.bottom + 8;
    this.root.style.top = `${top}px`;
  }

  private draw(): void {
    this.list.innerHTML = "";
    this.items.forEach((c, i) => {
      const item = document.createElement("div");
      item.className = "zqc-item" + (i === this.selected ? " zqc-active" : "");
      item.innerHTML = `<span class="zqc-name">/${escapeHtml(c.name)}</span><span class="zqc-label">${escapeHtml(c.label)}</span>`;
      item.addEventListener("mousedown", (e) => {
        e.preventDefault(); // 입력창 포커스 유지
        this.onPick(i);
      });
      // mouseenter 는 다시 그린 항목이 가만히 있는 마우스 아래에 생길 때도 발생해 방향키 선택을 빼앗으므로,
      // 마우스를 실제로 움직였을 때만 선택을 바꾼다
      item.addEventListener("mousemove", () => {
        if (this.selected === i) return;
        this.selected = i;
        this.draw();
      });
      this.list.appendChild(item);
    });
    // 선택 항목이 목록 밖에 있으면 보이게 스크롤
    this.list.children[this.selected]?.scrollIntoView({ block: "nearest" });
    const c = this.current;
    if (c) this.preview.innerHTML = renderPreview(expand(c.template, this.input || "…").text);
    this.root.classList.add("zqc-open");
  }
}
