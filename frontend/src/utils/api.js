import { API_BASE_URL, API_ORIGIN } from "../config";

let refreshPromise = null;

function getAccessToken() {
    return localStorage.getItem("access_token");
}

function getRefreshToken() {
    return localStorage.getItem("refresh_token");
}

function clearAuth() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
}

async function refreshTokens() {
    // mehrere parallele 401s sollen sich einen Refresh teilen
    if (!refreshPromise) {
        refreshPromise = (async () => {
            const refreshToken = getRefreshToken();
            if (!refreshToken) {
                throw new Error("No refresh token");
            }

            const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${refreshToken}`,
                },
            });

            if (!res.ok) {
                throw new Error("Refresh failed");
            }

            const data = await res.json();
            localStorage.setItem("access_token", data.access_token);
            localStorage.setItem("refresh_token", data.refresh_token);
            if (data.user) {
                localStorage.setItem("user", JSON.stringify(data.user));
            }

            return data.access_token;
        })().finally(() => {
            refreshPromise = null;
        });
    }

    return refreshPromise;
}

async function request(baseUrl, path, options = {}) {
    const accessToken = getAccessToken();

    const headers = {
        ...(options.headers || {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    };

    let res = await fetch(`${baseUrl}${path}`, { ...options, headers });

    if (res.status === 401 && getRefreshToken()) {
        try {
            const newAccessToken = await refreshTokens();
            res = await fetch(`${baseUrl}${path}`, {
                ...options,
                headers: {
                    ...(options.headers || {}),
                    Authorization: `Bearer ${newAccessToken}`,
                },
            });
        } catch {
            clearAuth();
            window.location.href = "/login";
            throw new Error("Session expired");
        }
    }

    if (res.status === 401) {
        clearAuth();
        window.location.href = "/login";
        throw new Error("Not authenticated");
    }

    return res;
}

// fetch basierend auf relativem pfad, zb /characters
export async function apiFetch(path, options = {}) {
    return request(API_BASE_URL, path, options);
}

// wie apiFetch, aber für hateos href links
export async function apiFetchHref(href, options = {}) {
    return request(API_ORIGIN, href, options);
}

async function toJson(res) {
    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `Request failed: ${res.status}`);
    }

    if (res.status === 204) {
        return null;
    }

    return res.json();
}

export async function apiFetchJson(path, options = {}) {
    return toJson(await apiFetch(path, options));
}

export async function apiFetchHrefJson(href, options = {}) {
    return toJson(await apiFetchHref(href, options));
}

/**
 * verwaltung+prüfung etags
 */
const etagCache = new Map();
export async function publicFetch(path) {
    const url = `${API_BASE_URL}${path}`;
    const cached = etagCache.get(url);

    const headers = {};
    if (cached) headers['If-None-Match'] = cached.etag;

    const res = await fetch(url, { headers });

    if (res.status === 304 && cached) return cached.data;

    const data = await res.json();
    const etag = res.headers.get('ETag');
    if (etag) etagCache.set(url, { etag, data });
    return data;
}
