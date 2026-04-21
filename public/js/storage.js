const KEY = "vsps_auth";
export const authStore = {
    get() {
        const raw = localStorage.getItem(KEY);
        if (!raw)
            return null;
        try {
            return JSON.parse(raw);
        }
        catch {
            return null;
        }
    },
    set(auth) {
        localStorage.setItem(KEY, JSON.stringify(auth));
    },
    clear() {
        localStorage.removeItem(KEY);
    }
};
