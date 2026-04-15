// http.ts

const DEFAULT_TIMEOUT = 30000;

export const saveToken = (token: string) => {
    console.warn('saveToken is deprecated, using httpOnly cookie instead');
};

export const getToken = () => {
    console.warn('getToken is deprecated, using httpOnly cookie instead');
    return null;
};

export const removeToken = () => {
    console.warn('removeToken is deprecated, use logout() instead');
};

export async function logout() {
    try {
        const baseURL = import.meta.env.VITE_APP_BASE_URL || 'http://127.0.0.1:9988';
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT);

        const response = await fetch(`${baseURL}/v1/api/mark/account/logout`, {
            method: 'POST',
            credentials: 'include',
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error('登出失败');
        }

        return await response.json();
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error('请求超时，请重试');
        }
        console.error('Logout error:', error);
        throw error;
    }
}

const getAuthHeaders = (customHeaders?: any) => {
    return customHeaders ? { ...customHeaders } : {};
};

export async function getRequest<T>(url: string, timeout: number = DEFAULT_TIMEOUT): Promise<T> {
    try {
        const headers = getAuthHeaders();
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
            method: 'GET',
            headers,
            credentials: 'include',
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            if (response.status === 401) {
                // 401 时不再需要手动清除 token，cookie 会在登出时清除
            }
            throw new Error(`GET request failed: ${response.statusText}`);
        }

        return await response.json() as T;
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error('请求超时，请重试');
        }
        console.error('GET request error:', error);
        throw error;
    }
}

export async function postRequest<T>(url: string, body: any, customHeaders?: any, timeout: number = DEFAULT_TIMEOUT): Promise<T> {
    try {
        const isFormData = body instanceof FormData;
        const headers = isFormData 
            ? { ...getAuthHeaders(customHeaders) }
            : {...getAuthHeaders(customHeaders),'Content-Type': 'application/json'};

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: isFormData ? body : JSON.stringify(body),
            credentials: 'include',
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            if (response.status === 401) {
                // 401 时不再需要手动清除 token
            }
            throw new Error(`POST request failed: ${response.statusText}`);
        }

        return await response.json() as T;
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error('请求超时，请重试');
        }
        console.error('POST request error:', error);
        throw error;
    }
}

export async function putRequest<T>(url: string, body: any, customHeaders?: any, timeout: number = DEFAULT_TIMEOUT): Promise<T> {
    try {
        const isFormData = body instanceof FormData;
        const headers = isFormData 
            ? { ...getAuthHeaders(customHeaders) }
            : {...getAuthHeaders(customHeaders),'Content-Type': 'application/json'};

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
            method: 'PUT',
            headers,
            body: isFormData ? body : JSON.stringify(body),
            credentials: 'include',
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            if (response.status === 401) {
                // 401 时不再需要手动清除 token
            }
            throw new Error(`PUT request failed: ${response.statusText}`);
        }

        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
            return await response.json() as T;
        }

        throw new Error('响应不是有效的 JSON 格式');
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error('请求超时，请重试');
        }
        console.error('PUT request error:', error);
        throw error;
    }
}

export async function deleteRequest<T>(url: string, timeout: number = DEFAULT_TIMEOUT): Promise<T> {
    try {
        const headers = getAuthHeaders();
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
            method: 'DELETE',
            headers,
            credentials: 'include',
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            if (response.status === 401) {
                // 401 时不再需要手动清除 token
            }
            throw new Error(`DELETE request failed: ${response.statusText}`);
        }

        console.log('Resource deleted successfully');
        return await response.json() as T;
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error('请求超时，请重试');
        }
        console.error('DELETE request error:', error);
        throw error;
    }
}

export async function login(username: string, password: string) {
    try {
        const baseURL = import.meta.env.VITE_APP_BASE_URL || 'http://127.0.0.1:9988';
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT);

        const response = await fetch(`${baseURL}/v1/api/mark/account/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
            credentials: 'include',
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error('登录失败');
        }

        const result = await response.json();
        if (result.code === 200) {
            return result;
        }
        
        throw new Error(result.message || '登录失败');
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error('请求超时，请重试');
        }
        console.error('Login error:', error);
        throw error;
    }
}

export async function signup(username: string, password: string) {
    try {
        const baseURL = import.meta.env.VITE_APP_BASE_URL || 'http://127.0.0.1:9988';
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT);

        const response = await fetch(`${baseURL}/v1/api/mark/account/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
            credentials: 'include',
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error('注册失败');
        }

        const result = await response.json();
        if (result.code === 200) {
            return result;
        }
        
        throw new Error(result.message || '注册失败');
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error('请求超时，请重试');
        }
        console.error('Signup error:', error);
        throw error;
    }
}

export async function signupAdmin(username: string, password: string, adminKey: string) {
    try {
        const baseURL = import.meta.env.VITE_APP_BASE_URL || 'http://127.0.0.1:9988';
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT);

        const response = await fetch(`${baseURL}/v1/api/mark/account/signup_admin`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password, admin_key: adminKey }),
            credentials: 'include',
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || '管理员注册失败');
        }

        const result = await response.json();
        if (result.code === 200) {
            return result;
        }
        
        throw new Error(result.message || '管理员注册失败');
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error('请求超时，请重试');
        }
        console.error('Admin Signup error:', error);
        throw error;
    }
}
