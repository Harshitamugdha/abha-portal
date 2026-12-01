import { LANGUAGE_COOKIE, toLanguage, type Language } from "./language";

const CHANGED = "portal-language-changed";
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

export function readLanguage(): Language {
  for (const cookie of document.cookie.split("; ")) {
    if (cookie.startsWith(LANGUAGE_COOKIE + "=")) {
      return toLanguage(cookie.slice(LANGUAGE_COOKIE.length + 1));
    }
  }
  return "en";
}

export function saveLanguage(language: Language) {
  document.cookie = `${LANGUAGE_COOKIE}=${language}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
  window.dispatchEvent(new Event(CHANGED));
}

export function subscribeToLanguage(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
}
