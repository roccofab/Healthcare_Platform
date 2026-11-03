import { defineStore } from 'pinia'
import apiClient from '../api/axios_client'
import { setToken, getToken, removeToken, isTokenValid, getStoredUserProfile } from "../utils/auth";

interface User {
    // Define the properties of the User interface based on application's requirements
    id: number;
    email: string;
    role: string;
    name?: string;
}

interface LoginResponse {
    // Define the properties of the LoginResponse interface based on the API response
    message: string;
    token: string;
    user: User;
}

interface AuthState {
    // Define the properties of the AuthState interface based on application's requirements
    isAuthenticated: boolean;
    user: User | null;
    token: string | null;
}

export const useAuthStore = defineStore("auth", {
    state: (): AuthState => ({
        isAuthenticated: false,
        user: null,
        token: null,
    }),
    actions: {
        async initializeStore() {
            if (this.token && isTokenValid()) return;

            const storedToken = getToken();
            const storedUser = getStoredUserProfile();
            const normalizedStoredUser: User | null = storedUser
                ? {
                    id: storedUser.id ?? 0,
                    email: storedUser.email ?? '',
                    role: storedUser.role ?? 'ADMIN',
                    name: storedUser.name ?? '',
                }
                : null;

            if (storedToken && isTokenValid()) {
                this.token = storedToken;
                this.isAuthenticated = true;
                this.user = normalizedStoredUser;
            } else {
                // Token is missing, expired, or invalid — clean up
                this.token = null;
                this.isAuthenticated = false;
                this.user = null;
                removeToken();
            }
        },
        // type the credentials parameter as a Record<string, string> to ensure it can accept any key-value pairs of strings
        async login(credentials: Record<string, string>) {
            try {
                // The apiClient is already configured with the baseURL, so we can directly call the login endpoint
                const response = await apiClient.post<LoginResponse>(
                    "/auth/login", // endpoint for login
                    credentials
                );

                const { token, user } = response.data;

                this.token = token;
                this.user = user;
                this.isAuthenticated = true;
                setToken(token);
                localStorage.setItem('healthcare_platform_current_user', JSON.stringify(user));
                return true;
            } catch (error) {
                console.error("Login failed:", error);
                this.isAuthenticated = false;
                this.user = null;
                this.token = null;
                removeToken();
                throw error;
            }
        },
        logout() {
            this.isAuthenticated = false;
            this.user = null;
            this.token = null;
            removeToken();
            localStorage.removeItem('healthcare_platform_current_user');
        },
    },
});