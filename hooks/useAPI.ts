/**
 * Studio Capta - Base API Hook
 * Provides a reusable fetch wrapper with authentication and error handling
 */

import { useState, useCallback } from 'react';
import { API_BASE_URL, getAuthHeaders, getUploadHeaders } from '../config/api';

export interface APIError {
    message: string;
    status: number;
    details?: Record<string, unknown>;
}

export interface APIState<T> {
    data: T | null;
    loading: boolean;
    error: APIError | null;
}

interface RequestOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    isFormData?: boolean;
}

/**
 * Base hook for making authenticated API requests
 * @returns API request utilities with loading and error states
 */
export function useAPI<T = unknown>() {
    const [state, setState] = useState<APIState<T>>({
        data: null,
        loading: false,
        error: null,
    });

    const getToken = useCallback((): string | null => {
        return localStorage.getItem('capta_token');
    }, []);

    const request = useCallback(async (
        endpoint: string,
        options: RequestOptions = {}
    ): Promise<T> => {
        const { method = 'GET', body, isFormData = false } = options;

        setState(prev => ({ ...prev, loading: true, error: null }));

        try {
            const token = getToken();
            const url = `${API_BASE_URL}${endpoint}`;

            const headers = isFormData
                ? getUploadHeaders(token)
                : getAuthHeaders(token);

            const fetchOptions: RequestInit = {
                method,
                headers,
                ...(body && !isFormData ? { body: JSON.stringify(body) } : {}),
                ...(body && isFormData ? { body: body as FormData } : {}),
            };

            const response = await fetch(url, fetchOptions);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const error: APIError = {
                    message: errorData.message || `HTTP Error: ${response.status}`,
                    status: response.status,
                    details: errorData,
                };
                setState(prev => ({ ...prev, loading: false, error }));
                throw error;
            }

            const data = await response.json() as T;
            setState({ data, loading: false, error: null });
            return data;
        } catch (err) {
            const error: APIError = err instanceof Error
                ? { message: err.message, status: 0 }
                : err as APIError;

            setState(prev => ({ ...prev, loading: false, error }));
            throw error;
        }
    }, [getToken]);

    const get = useCallback((endpoint: string) =>
        request(endpoint, { method: 'GET' }), [request]);

    const post = useCallback((endpoint: string, body: unknown) =>
        request(endpoint, { method: 'POST', body }), [request]);

    const put = useCallback((endpoint: string, body: unknown) =>
        request(endpoint, { method: 'PUT', body }), [request]);

    const patch = useCallback((endpoint: string, body: unknown) =>
        request(endpoint, { method: 'PATCH', body }), [request]);

    const del = useCallback((endpoint: string) =>
        request(endpoint, { method: 'DELETE' }), [request]);

    const upload = useCallback((endpoint: string, formData: FormData) =>
        request(endpoint, { method: 'POST', body: formData, isFormData: true }), [request]);

    return {
        ...state,
        request,
        get,
        post,
        put,
        patch,
        del,
        upload,
    };
}

export default useAPI;
