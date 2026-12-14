import { TOKEN_KEY } from "../services/apiClient";

export const tokenStorage = {

    getToken(): string | null {
        return localStorage.getItem(TOKEN_KEY);
    },

    setToken(token: string): void {
        localStorage.setItem(TOKEN_KEY, token);
    },

    removeToken(): void {
        localStorage.removeItem(TOKEN_KEY);
    },

    hasToken(): boolean {
        return Boolean(
            localStorage.getItem(TOKEN_KEY)
        );
    }

};