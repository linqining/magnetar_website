import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Locale = "en" | "zh-CN";

export interface LocaleOption {
  code: Locale;
  label: string;
}

export const SUPPORTED_LOCALES: LocaleOption[] = [
  { code: "en", label: "English" },
  { code: "zh-CN", label: "简体中文" },
];

const STORAGE_KEY = "magnetar_locale";

const SKIP_KEYS = new Set([
  "id",
  "slug",
  "href",
  "code",
  "kind",
  "status",
  "filename",
  "accent",
]);

let cachedZhDict: Record<string, string> | null = null;
let pendingZhLoad: Promise<Record<string, string>> | null = null;

async function loadZhDict(): Promise<Record<string, string>> {
  if (cachedZhDict) return cachedZhDict;
  if (!pendingZhLoad) {
    pendingZhLoad = import("../data/zhTranslations").then((mod) => {
      cachedZhDict = mod.zhTranslations;
      return cachedZhDict;
    });
  }
  return pendingZhLoad;
}

function normalizeLocale(raw: string | null | undefined): Locale | null {
  if (!raw) return null;
  const lower = raw.trim().toLowerCase();
  if (lower === "zh" || lower === "zh-cn" || lower === "zh_cn" || lower.startsWith("zh-")) {
    return "zh-CN";
  }
  if (lower === "en" || lower.startsWith("en-")) {
    return "en";
  }
  return null;
}

function detectInitialLocale(): Locale {
  if (typeof window === "undefined") return "en";
  const params = new URLSearchParams(window.location.search);
  const fromQuery =
    normalizeLocale(params.get("ut_language")) ?? normalizeLocale(params.get("lang"));
  if (fromQuery) return fromQuery;

  try {
    const fromStorage = normalizeLocale(window.localStorage.getItem(STORAGE_KEY));
    if (fromStorage) return fromStorage;
  } catch {
    // ignore storage errors
  }

  return "en";
}

function syncUrlLocale(next: Locale) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (next === "zh-CN") {
    url.searchParams.set("ut_language", "zh-CN");
  } else {
    url.searchParams.delete("ut_language");
  }
  url.searchParams.delete("lang");
  const nextHref = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState(window.history.state, "", nextHref);
}

function translateRecursive<T>(value: T, dict: Record<string, string>, key?: string): T {
  if (key && SKIP_KEYS.has(key)) return value;
  if (typeof value === "string") {
    return (dict[value] ?? value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => translateRecursive(item, dict)) as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = translateRecursive(v, dict, k);
    }
    return out as T;
  }
  return value;
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: (text: string) => string;
  localize: <T>(data: T) => T;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "en",
  setLocale: () => {},
  t: (text) => text,
  localize: (data) => data,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);
  const [zhDict, setZhDict] = useState<Record<string, string> | null>(cachedZhDict);

  useEffect(() => {
    document.documentElement.lang = locale;
    if (locale === "zh-CN" && !zhDict) {
      let alive = true;
      loadZhDict().then((loaded) => {
        if (alive) setZhDict(loaded);
      });
      return () => {
        alive = false;
      };
    }
    return undefined;
  }, [locale, zhDict]);

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const fromQuery =
        normalizeLocale(params.get("ut_language")) ?? normalizeLocale(params.get("lang"));
      if (fromQuery) {
        setLocaleState(fromQuery);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    syncUrlLocale(next);
  }, []);

  const value = useMemo<I18nContextValue>(() => {
    const activeDict = locale === "zh-CN" ? zhDict : null;
    const t = (text: string) => {
      if (!activeDict) return text;
      return activeDict[text] ?? text;
    };
    const localize = <T,>(data: T): T => {
      if (!activeDict) return data;
      return translateRecursive(data, activeDict);
    };
    return { locale, setLocale, t, localize };
  }, [locale, setLocale, zhDict]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
