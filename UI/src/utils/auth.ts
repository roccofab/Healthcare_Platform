import { ACCESS_TOKEN_STORAGE_KEY } from "../api/axios_client";

type JwtPayload = {
  userId?: number;
  role?: string;
  exp?: number;
  iat?: number;
};

type StoredUserProfile = {
  id?: number;
  email?: string;
  role?: string;
  name?: string;
};

export const getUserIdFromToken = (): number | null => {
  const token = localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);

  if (!token) {
    return null;
  }

  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) {
      return null;
    }

    const payload = JSON.parse(atob(payloadPart)) as JwtPayload;
    return typeof payload.userId === "number" ? payload.userId : null;
  } catch {
    return null;
  }
};

export const setToken = (token: string) => {
  localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
};

export const getToken = (): string | null => {
  return localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
};

export const removeToken = () => {
  localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
};

export const getStoredUserProfile = (): StoredUserProfile | null => {
  const rawUser = localStorage.getItem('healthcare_platform_current_user');

  if (!rawUser) {
    return null;
  }

  try {
    const parsedUser = JSON.parse(rawUser) as StoredUserProfile;
    return parsedUser;
  } catch {
    return null;
  }
};

/**
 * Validates the stored JWT token by checking its expiration.
 * Returns the decoded payload if the token is valid, null otherwise.
 * If the token is expired, it is automatically removed from storage.
 */
export const validateToken = (): JwtPayload | null => {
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

    const payload = JSON.parse(atob(payloadPart)) as JwtPayload;

    // Check token expiration: exp is in seconds, Date.now() is in milliseconds
    if (!payload.exp || payload.exp * 1000 < Date.now()) {
      removeToken();
      return null;
    }

    return payload;
  } catch {
    removeToken();
    return null;
  }
};

/**
 * Checks if a valid, non-expired token exists in storage.
 */
export const isTokenValid = (): boolean => {
  return validateToken() !== null;
};
