import { Command, DEFAULT_COMMANDS } from "./commands";

export const STORAGE_KEY = "zqcCommands";

export async function loadCommands(): Promise<Command[]> {
  try {
    const res = await chrome.storage.sync.get(STORAGE_KEY);
    const list = res[STORAGE_KEY];
    return Array.isArray(list) && list.length ? list : DEFAULT_COMMANDS.slice();
  } catch {
    return DEFAULT_COMMANDS.slice();
  }
}

export function saveCommands(list: Command[]): Promise<void> {
  return chrome.storage.sync.set({ [STORAGE_KEY]: list });
}

export function onCommandsChanged(cb: (list: Command[]) => void): void {
  try {
    chrome.storage.onChanged.addListener((changes) => {
      if (changes[STORAGE_KEY]) cb(changes[STORAGE_KEY].newValue ?? DEFAULT_COMMANDS.slice());
    });
  } catch {
    /* 확장 컨텍스트가 무효화된 경우(업데이트 직후 등) 무시 */
  }
}

// 기타 설정 (입력창 위 서식 버튼 줄 표시 여부 등)
export const SETTINGS_KEY = "zqcSettings";

export interface Settings {
  toolbar: boolean;
  /** 버튼 줄 이모지 페이지 목록 — 없으면 기본 목록 (`sanitizeEmojis` 로 정리해서 씀) */
  emojis?: string[];
}

export const DEFAULT_SETTINGS: Settings = { toolbar: true };

export async function loadSettings(): Promise<Settings> {
  try {
    const res = await chrome.storage.sync.get(SETTINGS_KEY);
    return { ...DEFAULT_SETTINGS, ...(res[SETTINGS_KEY] ?? {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(s: Settings): Promise<void> {
  return chrome.storage.sync.set({ [SETTINGS_KEY]: s });
}

export function onSettingsChanged(cb: (s: Settings) => void): void {
  try {
    chrome.storage.onChanged.addListener((changes) => {
      if (changes[SETTINGS_KEY]) cb({ ...DEFAULT_SETTINGS, ...(changes[SETTINGS_KEY].newValue ?? {}) });
    });
  } catch {
    /* 확장 컨텍스트가 무효화된 경우 무시 */
  }
}
