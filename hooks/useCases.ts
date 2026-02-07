/**
 * Studio Capta - Cases Hook
 * Manages case data and video linking for Capta & Presta integration
 */

import { useState, useCallback } from 'react';
import { useAPI } from './useAPI';
import { ENDPOINTS } from '../config/api';

export interface Case {
    id: string;
    title: string;
    description: string;
    status: 'DRAFT' | 'SUBMITTED' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED';
    organizationId: string;
    createdAt: string;
    updatedAt: string;
    videos?: CaseVideo[];
}

export interface CaseVideo {
    id: string;
    caseId: string;
    videoUrl: string;
    videoHash: string;
    sceneIds: string[];
    c2paManifest?: object;
    createdAt: string;
}

interface LinkVideoPayload {
    videoUrl: string;
    videoHash: string;
    sceneIds: string[];
    c2paManifest?: object;
}

interface UseCasesReturn {
    cases: Case[];
    selectedCase: Case | null;
    loading: boolean;
    error: string | null;
    fetchCases: () => Promise<void>;
    getCase: (id: string) => Promise<Case>;
    selectCase: (caseItem: Case | null) => void;
    linkVideoToCase: (caseId: string, payload: LinkVideoPayload) => Promise<CaseVideo>;
}

/**
 * Hook for managing cases in Studio Capta
 * Enables linking generated videos to cases in Capta & Presta
 */
export function useCases(): UseCasesReturn {
    const [cases, setCases] = useState<Case[]>([]);
    const [selectedCase, setSelectedCase] = useState<Case | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const api = useAPI<Case | Case[] | CaseVideo>();

    const fetchCases = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await api.get(ENDPOINTS.CASES.LIST);
            setCases(response as Case[]);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch cases');
        } finally {
            setLoading(false);
        }
    }, [api]);

    const getCase = useCallback(async (id: string): Promise<Case> => {
        setLoading(true);
        setError(null);

        try {
            const response = await api.get(ENDPOINTS.CASES.GET(id));
            const caseData = response as Case;
            setSelectedCase(caseData);
            return caseData;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to fetch case';
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    }, [api]);

    const selectCase = useCallback((caseItem: Case | null) => {
        setSelectedCase(caseItem);
    }, []);

    const linkVideoToCase = useCallback(async (
        caseId: string,
        payload: LinkVideoPayload
    ): Promise<CaseVideo> => {
        setLoading(true);
        setError(null);

        try {
            const response = await api.post(ENDPOINTS.CASES.VIDEOS(caseId), payload);
            const linkedVideo = response as CaseVideo;

            // Update local state with the new video
            setCases(prev => prev.map(c => {
                if (c.id === caseId) {
                    return {
                        ...c,
                        videos: [...(c.videos || []), linkedVideo],
                    };
                }
                return c;
            }));

            return linkedVideo;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to link video to case';
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    }, [api]);

    return {
        cases,
        selectedCase,
        loading,
        error,
        fetchCases,
        getCase,
        selectCase,
        linkVideoToCase,
    };
}

export default useCases;
