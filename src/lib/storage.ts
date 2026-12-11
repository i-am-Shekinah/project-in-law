import type { StateStorage } from "zustand/middleware";

export const safeLocalStorage: StateStorage = {
  getItem: (name: string): string | null => {
    if (typeof window === "undefined") return null;
    try {
      const value = window.localStorage.getItem(name);
      if (value === null) return null;
      JSON.parse(value);
      return value;
    } catch {
      try {
        window.localStorage.removeItem(name);
      } catch {
        // Ignore unavailable storage
      }
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore quota/storage errors gracefully
    }
  },
  removeItem: (name: string): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore unavailable storage
    }
  },
};

export function touchDemoSession(key: string): void {
  if (typeof window === "undefined") return;
  try {
    const existing = window.localStorage.getItem(key);
    if (!existing) {
      window.localStorage.setItem(
        key,
        JSON.stringify({
          mode: "demo",
          startedAt: new Date().toISOString(),
        })
      );
    }
  } catch {
    // Ignore storage errors
  }
}

export function resetDemoSessionKey(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      key,
      JSON.stringify({
        mode: "demo",
        startedAt: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage errors
  }
}
