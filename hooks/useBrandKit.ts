/**
 * Studio Capta - Brand Kit Hook
 * Syncs brand kit with organization settings from Capta & Presta
 */

import { useState, useCallback, useEffect } from 'react';
import { useAPI } from './useAPI';
import { useAuth } from './useAuth';
import { ENDPOINTS } from '../config/api';
import { BrandKit } from '../types';

interface UseBrandKitReturn {
    brandKit: BrandKit | null;
    loading: boolean;
    error: string | null;
    fetchBrandKit: () => Promise<void>;
    updateBrandKit: (updates: Partial<BrandKit>) => Promise<BrandKit>;
    syncFromBackend: () => Promise<void>;
}

const DEFAULT_BRAND_KIT: BrandKit = {
    primaryColor: '#D4AF37',
    secondaryColor: '#1A2B4C',
    fontFamily: 'Montserrat',
    allowedKeywords: ['professional', 'elegant', 'cinematic realism'],
    forbiddenElements: ['low quality', 'blurry faces'],
    oscProfile: {
        organizationName: 'Capta & Presta OSC',
        cnpj: '00.000.000/0001-00',
    },
};

/**
 * Hook for managing brand kit in Studio Capta
 * Syncs with organization settings from Capta & Presta backend
 */
export function useBrandKit(): UseBrandKitReturn {
    const [brandKit, setBrandKit] = useState<BrandKit | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const api = useAPI<BrandKit>();
    const { user, isAuthenticated } = useAuth();

    // Auto-fetch brand kit when user is authenticated
    useEffect(() => {
        if (isAuthenticated && user?.organizationId) {
            fetchBrandKit();
        } else {
            // Use default brand kit when not authenticated
            setBrandKit(DEFAULT_BRAND_KIT);
        }
    }, [isAuthenticated, user?.organizationId]);

    const fetchBrandKit = useCallback(async () => {
        if (!user?.organizationId) {
            setBrandKit(DEFAULT_BRAND_KIT);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await api.get(ENDPOINTS.BRAND_KIT.GET(user.organizationId));
            setBrandKit(response as BrandKit);
        } catch (err) {
            // Fall back to default if backend fails
            console.warn('[Studio Capta] Failed to fetch brand kit, using defaults:', err);
            setBrandKit(DEFAULT_BRAND_KIT);
        } finally {
            setLoading(false);
        }
    }, [api, user?.organizationId]);

    const updateBrandKit = useCallback(async (updates: Partial<BrandKit>): Promise<BrandKit> => {
        if (!user?.organizationId) {
            // Local update only if not authenticated
            const updatedKit = { ...DEFAULT_BRAND_KIT, ...brandKit, ...updates };
            setBrandKit(updatedKit);
            return updatedKit;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await api.put(
                ENDPOINTS.BRAND_KIT.UPDATE(user.organizationId),
                updates
            );
            const updatedKit = response as BrandKit;
            setBrandKit(updatedKit);
            return updatedKit;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to update brand kit';
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    }, [api, user?.organizationId, brandKit]);

    const syncFromBackend = useCallback(async () => {
        await fetchBrandKit();
    }, [fetchBrandKit]);

    return {
        brandKit,
        loading,
        error,
        fetchBrandKit,
        updateBrandKit,
        syncFromBackend,
    };
}

export default useBrandKit;
