
import { sha256 } from './crypto';
import { AuditLog, Scene, Evidence, BrandKit } from '../types';

export async function buildAuditHashChain(logs: AuditLog[]): Promise<AuditLog[]> {
  const chain: AuditLog[] = [];
  let previousHash = "GENESIS";

  for (const log of logs) {
    const dataToHash = JSON.stringify({
      id: log.id,
      action: log.action,
      timestamp: log.timestamp,
      eventType: log.eventType,
      meta: log.meta,
      previousHash
    });
    
    const hash = await sha256(dataToHash);
    chain.push({ ...log, previousHash, hash });
    previousHash = hash;
  }

  return chain;
}

export async function buildC2PASidecarManifest(
  scenes: Scene[],
  evidences: Evidence[],
  auditLogs: AuditLog[],
  brandKit: BrandKit,
  videoHash?: string
) {
  const timestamp = new Date().toISOString();
  
  const manifest = {
    label: "Capta & Presta - Cinema Masterpiece",
    claim_generator: "CaptaPresta_VEO_AI_Director/1.0",
    signature_info: {
      status: "UNSIGNED_MVP",
      compliance: ["C2PA-like", "W3C-VC-Ready"]
    },
    assertions: [
      {
        label: "c2pa.actions",
        data: {
          actions: auditLogs.map(l => ({
            action: l.eventType || "c2pa.edited",
            parameters: l.meta,
            softwareAgent: "Gemini-VEO-3.1",
            when: l.timestamp
          }))
        }
      },
      {
        label: "captaPresta.osc_context",
        data: {
          organization: brandKit.oscProfile?.organizationName,
          cnpj: brandKit.oscProfile?.cnpj,
          brand_palette: [brandKit.primaryColor, brandKit.secondaryColor]
        }
      },
      {
        label: "captaPresta.evidence_index",
        data: {
          total_evidences: evidences.length,
          links: scenes.filter(s => s.evidenceId).map(s => ({
            sceneId: s.id,
            evidenceId: s.evidenceId,
            timestamp: s.timecode
          }))
        }
      },
      {
        label: "captaPresta.audit_chain",
        data: {
          chain_hash: auditLogs.length > 0 ? auditLogs[auditLogs.length - 1].hash : null
        }
      }
    ],
    content_bindings: [
      {
        alg: "sha256",
        hash: videoHash || "PENDING_ASSET_HASH",
        mime_type: "video/mp4"
      }
    ]
  };

  return manifest;
}
