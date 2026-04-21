import type { JwtUser } from "./types.js";

type StoredAuth = { token: string; user: JwtUser };

const KEY = "vsps_auth";

export const authStore = {
  get(): StoredAuth | null {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as StoredAuth;
    } catch {
      return null;
    }
  },
  set(auth: StoredAuth) {
    localStorage.setItem(KEY, JSON.stringify(auth));
  },
  clear() {
    localStorage.removeItem(KEY);
  }
};

