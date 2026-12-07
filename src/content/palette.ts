import { Command, expand } from "../shared/commands";
import { escapeHtml, renderPreview } from "../shared/render";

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
  }

  placeNear(target: Element): void {
    const r = target.getBoundingClientRect();
    const h = this.root.offsetHeight;
    let top = r.top - h - 8;
    if (top < 8) top = r.bottom + 8;
    Object.assign(this.root.style, {
      left: `${Math.max(8, r.left)}px`,
      top: `${top}px`,
      width: `${Math.min(Math.max(r.width, 320), 520)}px`,
    });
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
