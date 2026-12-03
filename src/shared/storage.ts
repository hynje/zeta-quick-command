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
