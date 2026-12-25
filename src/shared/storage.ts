import { migrateLegacy, parseUserCommands, UserCommands } from "./commands";
import type { LangSetting } from "./i18n";

export const USER_KEY = "zqcUserCommands";
/** 1.1.0 까지 쓰던 키. 지우지 않고, 새 키가 없을 때만 읽어 변환한다 */
export const LEGACY_KEY = "zqcCommands";

/** 읽기에 실패하면 오류를 던진다 — 설정 화면이 "실패"를 "빈 목록"으로 알고 덮어쓰지 않게 */
export async function readUserCommands(): Promise<UserCommands> {
  const res = await chrome.storage.sync.get([USER_KEY, LEGACY_KEY]);
  return parseUserCommands(res[USER_KEY]) ?? migrateLegacy(res[LEGACY_KEY]);
}

/** 채팅창용: 실패하면 기본 상태로 */
export async function loadUserCommands(): Promise<UserCommands> {
  try {
    return await readUserCommands();
  } catch {
    return { custom: [], off: [] };
  }
}

export function saveUserCommands(u: UserCommands): Promise<void> {
  return chrome.storage.sync.set({ [USER_KEY]: u });
}

export function onUserCommandsChanged(cb: (u: UserCommands) => void): void {
  try {
    chrome.storage.onChanged.addListener((changes) => {
      if (changes[USER_KEY] || changes[LEGACY_KEY]) loadUserCommands().then(cb);
    });
  } catch {
    /* 확장 컨텍스트가 무효화된 경우(업데이트 직후 등) 무시 */
  }
}

// 기타 설정 (입력창 위 서식 버튼 줄 표시 여부 등)
export const SETTINGS_KEY = "zqcSettings";

export interface Settings {
  toolbar: boolean;
  /** 화면·기본 명령어 언어 — 없으면 자동 (`sanitizeLang`·`resolveLang` 으로 읽음) */
  lang?: LangSetting;
  /** 버튼 줄 이모지 페이지 목록 — 없으면 기본 목록 (`sanitizeEmojis` 로 정리해서 씀) */
  emojis?: string[];
}

export const DEFAULT_SETTINGS: Settings = { toolbar: true };

/** 읽기에 실패하면 오류를 던진다 (`readUserCommands` 와 같은 이유) */
export async function readSettings(): Promise<Settings> {
  const res = await chrome.storage.sync.get(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...(res[SETTINGS_KEY] ?? {}) };
}

/** 채팅창용: 실패하면 기본 설정으로 */
export async function loadSettings(): Promise<Settings> {
  try {
    return await readSettings();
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
