/**
 * Studio Capta - Evidences Hook
 * Manages evidence upload and retrieval for OSC compliance
 */

import { useState, useCallback } from 'react';
import { useAPI } from './useAPI';
import { ENDPOINTS } from '../config/api';
import { Evidence } from '../types';

interface EvidenceUploadPayload {
    type: Evidence['type'];
    label: string;
    description: string;
    activityLink: string;
    metaData: Evidence['metaData'];
    isSensitive: boolean;
    file?: File;
}

interface UseEvidencesReturn {
    evidences: Evidence[];
    loading: boolean;
    error: string | null;
    fetchEvidences: () => Promise<void>;
    uploadEvidence: (payload: EvidenceUploadPayload) => Promise<Evidence>;
    getEvidence: (id: string) => Promise<Evidence>;
    linkEvidenceToScene: (evidenceId: string, sceneId: string) => void;
}

/**
 * Hook for managing evidences in Studio Capta
 * Connects to Capta & Presta backend for OSC compliance
 */
export function useEvidences(): UseEvidencesReturn {
    const [evidences, setEvidences] = useState<Evidence[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const api = useAPI<Evidence | Evidence[]>();

    const fetchEvidences = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await api.get(ENDPOINTS.EVIDENCES.LIST);
            setEvidences(response as Evidence[]);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch evidences');
        } finally {
            setLoading(false);
        }
    }, [api]);

    const uploadEvidence = useCallback(async (payload: EvidenceUploadPayload): Promise<Evidence> => {
        setLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('type', payload.type);
            formData.append('label', payload.label);
            formData.append('description', payload.description);
            formData.append('activityLink', payload.activityLink);
            formData.append('metaData', JSON.stringify(payload.metaData));
            formData.append('isSensitive', String(payload.isSensitive));

            if (payload.file) {
                formData.append('file', payload.file);
            }

            const response = await api.upload(ENDPOINTS.EVIDENCES.UPLOAD, formData);
            const newEvidence = response as Evidence;

            setEvidences(prev => [newEvidence, ...prev]);
            return newEvidence;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to upload evidence';
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    }, [api]);

    const getEvidence = useCallback(async (id: string): Promise<Evidence> => {
        const response = await api.get(ENDPOINTS.EVIDENCES.GET(id));
        return response as Evidence;
    }, [api]);

    const linkEvidenceToScene = useCallback((evidenceId: string, sceneId: string) => {
        // This is handled locally in App.tsx state
        // Backend sync happens when video is exported
        console.log(`[Studio Capta] Linking evidence ${evidenceId} to scene ${sceneId}`);
    }, []);

    return {
        evidences,
        loading,
        error,
        fetchEvidences,
        uploadEvidence,
        getEvidence,
        linkEvidenceToScene,
    };
}

export default useEvidences;
