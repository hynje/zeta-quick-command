import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MESSAGES } from "../src/shared/i18n";

const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const manifestText = readFileSync("public/manifest.json", "utf8");
const used = [...manifestText.matchAll(/__MSG_(\w+)__/g)].map((m) => m[1]);

describe.each(["ko", "en", "ja"] as const)("_locales/%s", (lang) => {
  const m = read(`public/_locales/${lang}/messages.json`);
  it("manifest 가 쓰는 문구가 모두 있다", () => {
    expect(used.length).toBeGreaterThan(0);
    expect(Object.keys(m).sort()).toEqual([...new Set(used)].sort());
  });
  it("스토어 길이 제한: 이름 75자, 소개 132자", () => {
    expect(m.appName.message.length).toBeLessThanOrEqual(75);
    expect(m.appDesc.message.length).toBeLessThanOrEqual(132);
  });
  it("설정 화면과 같은 이름", () => {
    expect(m.appName.message).toBe(MESSAGES[lang].appName);
    expect(m.settingsTitle.message).toBe(MESSAGES[lang].optTitle);
  });
});

it("권한은 storage 하나, 기본 언어는 영어", () => {
  const manifest = JSON.parse(manifestText);
  expect(manifest.permissions).toEqual(["storage"]);
  expect(manifest.default_locale).toBe("en");
});
