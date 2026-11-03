import { ACCESS_TOKEN_STORAGE_KEY } from "../api/axios_client";
export const getUserIdFromToken = () => {
    const token = localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
    if (!token) {
        return null;
    }
    try {
        const payloadPart = token.split(".")[1];
        if (!payloadPart) {
            return null;
        }
        const payload = JSON.parse(atob(payloadPart));
        return typeof payload.userId === "number" ? payload.userId : null;
    }
    catch {
        return null;
    }
};
export const setToken = (token) => {
    localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
};
export const getToken = () => {
    return localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
};
export const removeToken = () => {
    localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
};
export const getStoredUserProfile = () => {
    const rawUser = localStorage.getItem('healthcare_platform_current_user');
    if (!rawUser) {
        return null;
    }
    try {
        const parsedUser = JSON.parse(rawUser);
        return parsedUser;
    }
    catch {
        return null;
    }
};
/**
 * Validates the stored JWT token by checking its expiration.
 * Returns the decoded payload if the token is valid, null otherwise.
 * If the token is expired, it is automatically removed from storage.
 */
export const validateToken = () => {
    const token = getToken();
    if (!token) {
        return null;
    }
    try {
        const payloadPart = token.split(".")[1];
        if (!payloadPart) {
            removeToken();
            return null;
        }
        const payload = JSON.parse(atob(payloadPart));
        // Check token expiration: exp is in seconds, Date.now() is in milliseconds
        if (!payload.exp || payload.exp * 1000 < Date.now()) {
            removeToken();
            return null;
        }
        return payload;
    }
    catch {
        removeToken();
        return null;
    }
};
/**
 * Checks if a valid, non-expired token exists in storage.
 */
export const isTokenValid = () => {
    return validateToken() !== null;
};
