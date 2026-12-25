import { Command, expand } from "../shared/commands";
import { getLang, t } from "../shared/i18n";
import { escapeHtml, renderPreview } from "../shared/render";
import { measureSlot } from "./editor";
import { toolbarBox } from "./toolbar";

/** 화면 왼쪽 끝 최소 여백 */
const MIN_LEFT = 8;
/** 한 줄 카드 높이 기준 — 이보다 높아지면(목록·여러 줄 글) 아래쪽을 고정하고 위로 늘어난다 */
const ONE_LINE = 40;
/** 이름 고르는 단계의 목록 최소 폭 — 작은 미리보기는 폭을 넓히지 않고 이 안의 남는 자리만 쓴다 */
const LIST_MIN_WIDTH = 300;

/**
 * 팝업 가로 위치·최대 폭: 서식 버튼 줄과 같은 자리(입력 상자 왼쪽 끝 ~ zeta 아이콘 줄 앞).
 * 폭은 내용만큼(최대 maxWidth) — 입력창 폭을 따르지 않으므로 한 줄 ↔ 여러 줄로 바뀌어도 움직이지 않는다.
 */
export function paletteBox(anchorLeft: number, right: number): { left: number; maxWidth: number } {
  const left = Math.max(MIN_LEFT, anchorLeft);
  return { left, maxWidth: Math.max(200, right - left) };
}

/**
 * 팝업 top: 맞출 세로 가운데(zeta 아이콘 줄 가운데)가 있으면 한 줄 카드는 그 줄에 가운데를 맞추고,
 * 그보다 높으면(목록·여러 줄) 아래쪽을 한 줄 카드 자리에 두고 위로 늘린다.
 * 맞출 가운데가 없으면 입력창 바로 위(자리가 없으면 아래).
 */
export function paletteTop(height: number, centerY: number | null, input: { top: number; bottom: number }): number {
  if (centerY !== null) return Math.round(centerY + Math.min(height, ONE_LINE) / 2 - height);
  const top = input.top - height - 8;
  return top < 8 ? input.bottom + 8 : top;
}

/**
 * 입력창 위(서식 버튼 줄 자리)에 뜨는 `/명령어` 팝업.
 * - 이름 고르는 단계: 촘촘한 목록, 고른 줄 오른쪽에 작은 미리보기
 * - 내용 쓰는 단계: 한 줄 카드 [/이름] [말풍선 미리보기] [↵ 변환], 말풍선은 3줄까지 늘고 넘치면 스크롤
 */
export class Palette {
  readonly root: HTMLDivElement;
  private list: HTMLDivElement;
  private one: HTMLDivElement;
  private tag: HTMLSpanElement;
  private preview: HTMLDivElement;
  private items: Command[] = [];
  private input = "";
  private stage: "name" | "input" = "name";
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
      '<div class="zqc-one"><span class="zqc-tag"></span>' +
      '<div class="zqc-preview-body zqc-bubble"></div>' +
      '<span class="zqc-key"></span></div>';
    this.list = this.root.querySelector(".zqc-list")!;
    this.one = this.root.querySelector(".zqc-one")!;
    this.tag = this.root.querySelector(".zqc-tag")!;
    this.preview = this.root.querySelector(".zqc-preview-body")!;
    this.refreshLang();
    // 카드를 눌러도 입력창 포커스 유지
    this.one.addEventListener("mousedown", (e) => e.preventDefault());
    document.documentElement.appendChild(this.root);
  }

  /** 현재 언어로 문구를 다시 넣는다 (Tab·Enter 둘 다 변환). 고른 항목은 그대로 */
  refreshLang(): void {
    this.root.lang = getLang();
    const key = this.root.querySelector<HTMLElement>(".zqc-key")!;
    key.textContent = t("keyLabel");
    key.title = t("keyTitle");
    if (this.isOpen) this.draw();
  }

  get isOpen(): boolean {
    return this.root.classList.contains("zqc-open");
  }

  get current(): Command | undefined {
    return this.items[this.selected];
  }

  /** stage: "name" = 이름 고르는 중, "input" = 이름 뒤 내용 쓰는 중 */
  show(items: Command[], input: string, resetSelection: boolean, stage: "name" | "input" = "name"): void {
    this.items = items;
    this.input = input;
    this.stage = stage;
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

  /** 서식 버튼 줄 자리: 가로는 입력 상자 왼쪽 끝 고정, 세로는 zeta 아이콘 줄과 같은 줄(크면 위로 늘어남) */
  placeNear(target: Element): void {
    if (this.target !== target) {
      if (this.target) this.resizeObs?.unobserve(this.target);
      this.target = target;
      this.resizeObs?.observe(target);
    }
    const slot = measureSlot(target);
    const { right } = toolbarBox(slot.rowLeft, window.innerWidth);
    const { left, maxWidth } = paletteBox(slot.anchorLeft, right);
    // 폭을 먼저 정해야 높이(줄바꿈)가 맞게 잰다
    Object.assign(this.root.style, {
      left: `${left}px`,
      maxWidth: `${maxWidth}px`,
      minWidth: this.stage === "name" ? `${Math.min(LIST_MIN_WIDTH, maxWidth)}px` : "",
    });
    this.root.style.top = `${paletteTop(this.root.offsetHeight, slot.centerY, slot.input)}px`;
  }

  private draw(): void {
    this.root.classList.toggle("zqc-stage-name", this.stage === "name");
    this.root.classList.toggle("zqc-stage-input", this.stage === "input");
    if (this.stage === "input") this.drawCard();
    else this.drawList();
    this.root.classList.add("zqc-open");
  }

  /** 내용 단계: 한 줄 카드. 글이 길어 말풍선 안에서 스크롤되면 지금 쓰는 끝부분이 보이게 */
  private drawCard(): void {
    const c = this.current;
    this.list.innerHTML = "";
    if (!c) return;
    this.tag.textContent = `/${c.name}`;
    this.tag.title = c.label;
    this.preview.innerHTML = renderPreview(expand(c.template, this.input || "…").text);
    this.preview.scrollTop = this.preview.scrollHeight;
  }

  /** 이름 단계: 촘촘한 목록, 고른 줄 오른쪽에 그 명령어의 모양을 작게 */
  private drawList(): void {
    this.list.innerHTML = "";
    this.items.forEach((c, i) => {
      const item = document.createElement("div");
      const active = i === this.selected;
      item.className = "zqc-item" + (active ? " zqc-active" : "");
      item.innerHTML =
        `<span class="zqc-name">/${escapeHtml(c.name)}</span><span class="zqc-label">${escapeHtml(c.label)}</span>` +
        (active ? `<span class="zqc-mini">${renderPreview(expand(c.template, this.input || "…").text)}</span>` : "");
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
  }
}
