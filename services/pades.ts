import { hashBytes, sha256 } from '../utils/crypto';

export interface PadesSignature {
  id: string;
  signer: string;
  signedAt: string;
  documentHash: string;
  signatureHash: string;
  algorithm: string;
}

export interface PadesVerification {
  valid: boolean;
  reason: string;
}

export interface PadesValidationReport {
  generatedAt: string;
  profile: 'PAdES-STUB-SHA256';
  result: 'valid' | 'invalid';
  reason: string;
  documentHash: string;
  signature: PadesSignature;
}

export async function signPadesStub(pdfBytes: Uint8Array, signer: string): Promise<PadesSignature> {
  const signedAt = new Date().toISOString();
  const documentHash = await hashBytes(pdfBytes);
  const signatureHash = await sha256(`${documentHash}:${signer}:${signedAt}`);

  return {
    id: `pades-${Date.now()}`,
    signer,
    signedAt,
    documentHash,
    signatureHash,
    algorithm: 'SHA-256'
  };
}

export async function verifyPadesStub(signature: PadesSignature, pdfBytes: Uint8Array): Promise<PadesVerification> {
  const documentHash = await hashBytes(pdfBytes);
  if (documentHash !== signature.documentHash) {
    return { valid: false, reason: 'Hash do documento nao confere' };
  }

  const expected = await sha256(`${documentHash}:${signature.signer}:${signature.signedAt}`);
  if (expected !== signature.signatureHash) {
    return { valid: false, reason: 'Assinatura invalida (stub)' };
  }

  return { valid: true, reason: 'Assinatura valida (stub)' };
}

export function buildPadesValidationReport(
  signature: PadesSignature,
  verification: PadesVerification,
  documentHash: string
): PadesValidationReport {
  return {
    generatedAt: new Date().toISOString(),
    profile: 'PAdES-STUB-SHA256',
    result: verification.valid ? 'valid' : 'invalid',
    reason: verification.reason,
    documentHash,
    signature
  };
}
