// http.ts

const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 1000;
const RETRYABLE_STATUS_CODES = [408, 429, 500, 502, 503, 504];

function isRetryableError(error: any): boolean {
    if (error.name === 'AbortError') {
        return false;
    }
    if (error.message && (
        error.message.includes('NetworkError') ||
        error.message.includes('Failed to fetch') ||
        error.message.includes('network') ||
        error.message.includes('timeout')
    )) {
        return true;
    }
    if (error.status && RETRYABLE_STATUS_CODES.includes(error.status)) {
        return true;
    }
    return false;
}

function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export function getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};
    const token = localStorage.getItem('access_token');
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
}

async function executeWithRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = MAX_RETRIES,
    initialDelay: number = INITIAL_RETRY_DELAY
): Promise<T> {
    let lastError: any;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await operation();
        } catch (error: any) {
            lastError = error;
            
            if (attempt === maxRetries) {
                break;
            }
            
            if (!isRetryableError(error)) {
                throw error;
            }
            
            const delayMs = initialDelay * Math.pow(2, attempt);
            const jitter = Math.random() * 0.1 * delayMs;
            const waitTime = delayMs + jitter;
            
            console.warn(`Request failed, retrying in ${waitTime.toFixed(0)}ms (attempt ${attempt + 1}/${maxRetries})`);
            await delay(waitTime);
        }
    }
    
    throw lastError;
}

export async function getRequest<T>(url: string): Promise<T | undefined> {
    return executeWithRetry(async () => {
        try {
            const authHeaders = getAuthHeaders();
            const response = await fetch(url, {
                method: 'GET',
                credentials: 'include',
                headers: authHeaders
            });

            if (!response.ok) {
                const error: any = new Error(`GET request failed: ${response.statusText}`);
                error.status = response.status;
                throw error;
            }

            return await response.json() as T;
        } catch (error) {
            console.error('GET request error:', error);
            throw error;
        }
    }).catch(() => undefined);
}

export async function postRequest<T>(url: string, body: any, customHeaders?: any): Promise<T | undefined> {
    return executeWithRetry(async () => {
        try {
            const isFormData = body instanceof FormData;
            const authHeaders = getAuthHeaders();
            const headers = isFormData 
                ? { ...customHeaders, ...authHeaders }
                : { ...customHeaders, ...authHeaders, 'Content-Type': 'application/json' };

            const response = await fetch(url, {
                method: 'POST',
                headers,
                credentials: 'include',
                body: isFormData ? body : JSON.stringify(body),
            });

            if (!response.ok) {
                const error: any = new Error(`POST request failed: ${response.statusText}`);
                error.status = response.status;
                throw error;
            }

            return await response.json() as T;
        } catch (error) {
            console.error('POST request error:', error);
            throw error;
        }
    }).catch(() => undefined);
}

export async function putRequest<T>(url: string, body: any, customHeaders?: any): Promise<T | undefined> {
    return executeWithRetry(async () => {
        try {
            const isFormData = body instanceof FormData;
            const authHeaders = getAuthHeaders();
            const headers = isFormData 
                ? { ...customHeaders, ...authHeaders }
                : { ...customHeaders, ...authHeaders, 'Content-Type': 'application/json' };
            const response = await fetch(url, {
                method: 'PUT',
                headers,
                credentials: 'include',
                body: isFormData ? body : JSON.stringify(body),
            });

            if (!response.ok) {
                const error: any = new Error(`PUT request failed: ${response.statusText}`);
                error.status = response.status;
                throw error;
            }

            const contentType = response.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
                return await response.json() as T;
            }

            return undefined;
        } catch (error) {
            console.error('PUT request error:', error);
            throw error;
        }
    }).catch(() => undefined);
}

export async function deleteRequest<T>(url: string): Promise<T | undefined> {
    return executeWithRetry(async () => {
        try {
            const authHeaders = getAuthHeaders();
            const response = await fetch(url, {
                method: 'DELETE',
                credentials: 'include',
                headers: authHeaders
            });

            if (!response.ok) {
                const error: any = new Error(`DELETE request failed: ${response.statusText}`);
                error.status = response.status;
                throw error;
            }

            console.log('Resource deleted successfully');
            return await response.json() as T;
        } catch (error) {
            console.error('DELETE request error:', error);
            throw error;
        }
    }).catch(() => undefined);
}

export async function login(username: string, password: string) {
    try {
        const baseURL = import.meta.env.VITE_APP_BASE_URL || 'http://127.0.0.1:9988';
        const response = await fetch(`${baseURL}/v1/api/mark/account/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            throw new Error('登录失败');
        }

        const result = await response.json();
        if (result.code === 200) {
            if (result.data?.access_token) {
                localStorage.setItem('access_token', result.data.access_token);
            }
            return result;
        }
        
        throw new Error(result.message || '登录失败');
    } catch (error) {
        console.error('Login error:', error);
        throw error;
    }
}

export async function signup(username: string, password: string) {
    try {
        const baseURL = import.meta.env.VITE_APP_BASE_URL || 'http://127.0.0.1:9988';
        const response = await fetch(`${baseURL}/v1/api/mark/account/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            throw new Error('注册失败');
        }

        const result = await response.json();
        if (result.code === 200) {
            if (result.data?.access_token) {
                localStorage.setItem('access_token', result.data.access_token);
            }
            return result;
        }
        
        throw new Error(result.message || '注册失败');
    } catch (error) {
        console.error('Signup error:', error);
        throw error;
    }
}

export async function signupAdmin(username: string, password: string, adminKey: string) {
    try {
        const baseURL = import.meta.env.VITE_APP_BASE_URL || 'http://127.0.0.1:9988';
        const response = await fetch(`${baseURL}/v1/api/mark/account/signup_admin`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({ username, password, admin_key: adminKey })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || '管理员注册失败');
        }

        const result = await response.json();
        if (result.code === 200) {
            if (result.data?.access_token) {
                localStorage.setItem('access_token', result.data.access_token);
            }
            return result;
        }
        
        throw new Error(result.message || '管理员注册失败');
    } catch (error) {
        console.error('Admin Signup error:', error);
        throw error;
    }
}
