/**
 * Studio Capta - API Configuration
 * Centralizes all API endpoints and configuration for Capta & Presta integration
 */

/** Base URL for the Capta & Presta backend API */
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

/** API Endpoints */
export const ENDPOINTS = {
    // Authentication
    AUTH: {
        LOGIN: '/auth/login',
        REFRESH: '/auth/refresh',
        ME: '/auth/me',
    },

    // Cases
    CASES: {
        LIST: '/cases',
        GET: (id: string) => `/cases/${id}`,
        VIDEOS: (id: string) => `/cases/${id}/videos`,
    },

    // Evidences
    EVIDENCES: {
        LIST: '/evidences',
        UPLOAD: '/evidences/upload',
        GET: (id: string) => `/evidences/${id}`,
    },

    // Brand Kit
    BRAND_KIT: {
        GET: (orgId: string) => `/organizations/${orgId}/brand-kit`,
        UPDATE: (orgId: string) => `/organizations/${orgId}/brand-kit`,
    },

    // Audit Logs
    AUDIT: {
        LIST: '/audit-logs',
        CREATE: '/audit-logs',
    },

    // Organizations
    ORGANIZATIONS: {
        GET: (id: string) => `/organizations/${id}`,
        LIST: '/organizations',
    },
} as const;

/** HTTP Headers for API requests */
export const getAuthHeaders = (token: string | null) => ({
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
});

/** HTTP Headers for file uploads */
export const getUploadHeaders = (token: string | null) => ({
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
});
