import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { HINDI } from "./hindi";
import { isStaffArea, toLanguage } from "./language";
import { translate, translateDate } from "./translate";

const FOLDERS = ["src/app/(public)", "src/app/(auth)", "src/app/patient", "src/app/abha-address", "src/components/ui"];

function filesIn(folder: string): string[] {
  const files: string[] = [];
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const fullPath = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      files.push(...filesIn(fullPath));
    } else if (entry.name.endsWith(".tsx")) {
      files.push(fullPath);
    }
  }
  return files;
}

function phrasesIn(source: string): string[] {
  const phrases: string[] = [];
  const patterns = [
    /<T(?: values=\{\{[^}]*\}\})?>\s*([^<{]+?)\s*<\/T>/g,
    /<T(?: values=\{\{[^}]*\}\})?>\s*\{"([^"]+)"\}\s*<\/T>/g,
    /\b(?:t|showToast)\("([^"]+)"/g,
    /\b(?:label|empty|text|title|question|answer|link|tab|hint|detail|caption|kicker|message)(?:: |=|:\n\s+)"([^"\n]+)"/g,
  ];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      phrases.push(match[1].replace(/\s+/g, " ").replaceAll("&apos;", "'"));
    }
  }
  return phrases;
}

describe("Hindi dictionary", () => {
  it("has a Hindi line for every phrase on the public, login and patient pages", () => {
    const missing = new Set<string>();
    for (const folder of FOLDERS) {
      for (const file of filesIn(folder)) {
        for (const phrase of phrasesIn(fs.readFileSync(file, "utf8"))) {
          const isTabTitle = phrase.includes(" | ");
          if (!HINDI[phrase] && !isTabTitle) {
            missing.add(phrase + " (" + path.basename(path.dirname(file)) + "/" + path.basename(file) + ")");
          }
        }
      }
    }
    expect([...missing]).toEqual([]);
  });

  it("keeps the same {values} in every translation", () => {
    for (const [english, hindi] of Object.entries(HINDI)) {
      const wanted = (english.match(/\{\w+\}/g) || []).sort();
      const found = (hindi.match(/\{\w+\}/g) || []).sort();
      expect(found, english).toEqual(wanted);
    }
  });
});

describe("translate", () => {
  it("gives Hindi when Hindi is chosen, with values filled in", () => {
    expect(translate("hi", "Log out")).toBe("लॉग आउट");
    expect(translate("hi", "{days} days", { days: 14 })).toBe("14 दिन");
  });

  it("gives English when English is chosen", () => {
    expect(translate("en", "Log out")).toBe("Log out");
    expect(translate("en", "{days} days", { days: 14 })).toBe("14 days");
  });

  it("shows text it doesn't know, such as a doctor's name, unchanged", () => {
    expect(translate("hi", "Cardiology follow-up")).toBe("Cardiology follow-up");
  });

  it("translates the month in a date", () => {
    expect(translateDate("en", "2026-11-24T18:19:00Z")).toBe("24 Nov 2026, 11:49 PM");
    expect(translateDate("hi", "2026-11-24T18:19:00Z")).toBe("24 नव. 2026, 11:49 PM");
  });
});

describe("language rules", () => {
  it("treats anything except hi as English", () => {
    expect(toLanguage("hi")).toBe("hi");
    expect(toLanguage("fr")).toBe("en");
    expect(toLanguage(undefined)).toBe("en");
  });

  it("keeps the staff areas in English", () => {
    expect(isStaffArea("/doctor/patients")).toBe(true);
    expect(isStaffArea("/admin")).toBe(true);
    expect(isStaffArea("/patient")).toBe(false);
    expect(isStaffArea("/staff/login")).toBe(false);
  });
});
