import { Evidence, AuditLog, BrandKit, Scene, OSCProjectType } from '../types';
import { sha256, hashFile, hashBytes } from './crypto';
import { buildAuditHashChain } from './provenance';

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_LEFT = 50;
const MARGIN_TOP = 780;
const LINE_HEIGHT = 12;
const MAX_LINES_PER_PAGE = 58;

export interface EvidenceHashEntry {
  evidenceId: string;
  label: string;
  type: Evidence['type'];
  metadataHash: string;
  fileHash?: string;
  combinedHash: string;
  source: 'metadata' | 'metadata+file';
}

export interface DossierPdfState {
  pdfBytes: Uint8Array;
  pages: string[][];
  generatedAt: string;
  documentHash: string;
  evidenceHashes: EvidenceHashEntry[];
  auditChainHash?: string | null;
  totalPages: number;
}

function toAscii(input: string) {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, '');
}

function escapePdfText(input: string) {
  return input.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function chunkLines(lines: string[]) {
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += MAX_LINES_PER_PAGE) {
    pages.push(lines.slice(i, i + MAX_LINES_PER_PAGE));
  }
  return pages.length > 0 ? pages : [[]];
}

function buildContentStream(lines: string[]) {
  const contentLines = lines.map(line => `(${escapePdfText(toAscii(line))}) Tj`);
  const movements = contentLines.map((line, idx) => (idx === 0 ? line : `0 -${LINE_HEIGHT} Td\n${line}`));
  return `BT\n/F1 10 Tf\n${MARGIN_LEFT} ${MARGIN_TOP} Td\n${movements.join('\n')}\nET`;
}

function buildPdfFromPages(pages: string[][]) {
  const objects: string[] = [];
  const addObject = (body: string) => {
    objects.push(body);
    return objects.length;
  };

  const pagesObjNum = addObject('');
  const fontObjNum = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');

  const pageObjNums: number[] = [];
  const contentObjNums: number[] = [];

  pages.forEach(pageLines => {
    const content = buildContentStream(pageLines);
    const contentObjNum = addObject(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    contentObjNums.push(contentObjNum);
  });

  contentObjNums.forEach(contentObjNum => {
    const pageObjNum = addObject(
      `<< /Type /Page /Parent ${pagesObjNum} 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 ${fontObjNum} 0 R >> >> /Contents ${contentObjNum} 0 R >>`
    );
    pageObjNums.push(pageObjNum);
  });

  objects[pagesObjNum - 1] = `<< /Type /Pages /Kids [${pageObjNums.map(n => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>`;
  const catalogObjNum = addObject(`<< /Type /Catalog /Pages ${pagesObjNum} 0 R >>`);

  let offset = 0;
  const header = '%PDF-1.4\n';
  const bodyParts: string[] = [header];
  offset += header.length;

  const xrefOffsets: number[] = [0];
  objects.forEach((body, idx) => {
    xrefOffsets.push(offset);
    const objectNumber = idx + 1;
    const objText = `${objectNumber} 0 obj\n${body}\nendobj\n`;
    bodyParts.push(objText);
    offset += objText.length;
  });

  const xrefStart = offset;
  const xrefLines = ['xref', `0 ${objects.length + 1}`, '0000000000 65535 f '];
  for (let i = 1; i < xrefOffsets.length; i += 1) {
    const off = xrefOffsets[i].toString().padStart(10, '0');
    xrefLines.push(`${off} 00000 n `);
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root ${catalogObjNum} 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  bodyParts.push(`${xrefLines.join('\n')}\n${trailer}`);

  const pdfText = bodyParts.join('');
  return new TextEncoder().encode(pdfText);
}

async function buildEvidenceHashes(evidences: Evidence[]): Promise<EvidenceHashEntry[]> {
  const results: EvidenceHashEntry[] = [];
  for (let index = 0; index < evidences.length; index += 1) {
    const evidence = evidences[index];
    const evidenceId = evidence.id || `evidence-${index + 1}`;
    const metadataHash = await sha256(JSON.stringify({
      id: evidenceId,
      type: evidence.type,
      label: evidence.label,
      description: evidence.description,
      metaData: evidence.metaData,
      fileUrl: evidence.fileUrl || null,
      isSensitive: evidence.isSensitive
    }));

    let fileHash: string | undefined;
    if (evidence.fileUrl) {
      try {
        const response = await fetch(evidence.fileUrl);
        if (response.ok) {
          const blob = await response.blob();
          fileHash = await hashFile(blob);
        }
      } catch {
        fileHash = undefined;
      }
    }

    const combinedHash = fileHash ? await sha256(`${metadataHash}:${fileHash}`) : metadataHash;
    results.push({
      evidenceId,
      label: evidence.label,
      type: evidence.type,
      metadataHash,
      fileHash,
      combinedHash,
      source: fileHash ? 'metadata+file' : 'metadata'
    });
  }
  return results;
}

function buildProjectTypeLabel(type: OSCProjectType) {
  if (type === OSCProjectType.GRANT_APPLICATION) return 'Edital - Inscricao';
  if (type === OSCProjectType.EXPENSE_JUSTIFICATION) return 'Comprovacao de Despesa';
  return 'Relato de Execucao';
}

function buildDossierLines(
  brandKit: BrandKit,
  scenes: Scene[],
  evidences: Evidence[],
  auditLogs: AuditLog[],
  evidenceHashes: EvidenceHashEntry[],
  auditChainHash: string | null,
  projectType: OSCProjectType,
  generatedAt: string
) {
  const masteredScenes = scenes.filter(scene => scene.status === 'MASTERED').length;
  const complianceScore = scenes.length > 0 ? Math.round((masteredScenes / scenes.length) * 100) : 0;
  const organization = brandKit.oscProfile?.organizationName || 'N/D';
  const cnpj = brandKit.oscProfile?.cnpj || 'N/D';

  const lines: string[] = [];
  lines.push('CAPTA & PRESTA - DOSSIER DE TRANSPARENCIA');
  lines.push(`Gerado em: ${generatedAt}`);
  lines.push(`Organizacao: ${organization}`);
  lines.push(`CNPJ: ${cnpj}`);
  lines.push(`Projeto OSC: ${buildProjectTypeLabel(projectType)}`);
  lines.push(`Cenas: ${scenes.length} | Masterizadas: ${masteredScenes} | Compliance: ${complianceScore}%`);
  lines.push('');
  lines.push('EVIDENCIAS (HASHES)');

  if (evidenceHashes.length === 0) {
    lines.push('Nenhuma evidencia cadastrada.');
  } else {
    evidenceHashes.forEach((entry, idx) => {
      const label = entry.label || `Evidencia ${idx + 1}`;
      lines.push(`${idx + 1}. ${label} [${entry.type}]`);
      lines.push(`   Hash: ${entry.combinedHash}`);
      lines.push(`   Fonte: ${entry.source}`);
      if (entry.fileHash) {
        lines.push(`   File: ${entry.fileHash}`);
      }
    });
  }

  lines.push('');
  lines.push('AUDITORIA (HASH-CHAIN)');
  lines.push(`Eventos: ${auditLogs.length}`);
  lines.push(`Hash final: ${auditChainHash || 'N/D'}`);
  lines.push('');
  lines.push('OBSERVACOES');
  lines.push('- Documento gerado no Studio Capta & Presta.');
  lines.push('- Assinatura PAdES pode ser aplicada no fluxo de assinatura.');

  return lines;
}

export async function generateDossierPdf(options: {
  brandKit: BrandKit;
  scenes: Scene[];
  evidences: Evidence[];
  auditLogs: AuditLog[];
  projectType: OSCProjectType;
}) : Promise<DossierPdfState> {
  const generatedAt = new Date().toISOString();
  const evidenceHashes = await buildEvidenceHashes(options.evidences);
  const chainedAuditLogs = await buildAuditHashChain(options.auditLogs);
  const auditChainHash = chainedAuditLogs.length > 0 ? chainedAuditLogs[chainedAuditLogs.length - 1].hash || null : null;

  const lines = buildDossierLines(
    options.brandKit,
    options.scenes,
    options.evidences,
    options.auditLogs,
    evidenceHashes,
    auditChainHash,
    options.projectType,
    generatedAt
  );

  const pages = chunkLines(lines);
  const pdfBytes = buildPdfFromPages(pages);
  const documentHash = await hashBytes(pdfBytes);

  return {
    pdfBytes,
    pages,
    generatedAt,
    documentHash,
    evidenceHashes,
    auditChainHash,
    totalPages: pages.length
  };
}

export async function applyPadesStub(
  pages: string[][],
  signature: {
    id: string;
    signer: string;
    signedAt: string;
    documentHash: string;
    signatureHash: string;
    algorithm: string;
  }
) {
  const signatureLines = [
    'ASSINATURA PAdES (STUB)',
    `Assinante: ${signature.signer}`,
    `Data: ${signature.signedAt}`,
    `Documento: ${signature.documentHash}`,
    `Assinatura: ${signature.signatureHash}`,
    `Algoritmo: ${signature.algorithm}`,
    'Status: Assinado (stub operacional)'
  ];

  const signedPages = [...pages, signatureLines];
  return buildPdfFromPages(signedPages);
}
