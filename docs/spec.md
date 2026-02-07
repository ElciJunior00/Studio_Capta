# Studio Capta — Especificação Técnica (Spec)

## 1. Sumário Executivo

Este documento define as especificações técnicas detalhadas para o **Studio Capta**, incluindo APIs internas, contratos de dados, regras de negócio e requisitos de implementação.

---

## 2. Stack Tecnológica

| Camada | Tecnologia | Versão |
|--------|------------|--------|
| Frontend | React | 19.2.4 |
| Build | Vite | 6.2.0 |
| Linguagem | TypeScript | 5.8.2 |
| IA Generativa | @google/genai | 1.40.0 |
| Compressão | JSZip | 3.10.1 |
| Criptografia | Web Crypto API | Nativo |

---

## 3. APIs Internas

### 3.1 Gemini Service (`services/gemini.ts`)

#### `refineCinematicPrompt(prompt, camera, lens, lighting)`
```typescript
/**
 * Refina prompt bruto usando Gemini 3 Pro para maximizar qualidade Veo 3.1
 * @param prompt - Prompt base da cena
 * @param camera - CameraMovement (STATIC, DOLLY_IN, etc.)
 * @param lens - LensType (35MM_PRIME, ANAMORPHIC, etc.)
 * @param lighting - LightingStyle (NATURAL, GOLDEN_HOUR, etc.)
 * @returns Promise<string> - Prompt refinado em inglês
 */
```

#### `analyzeScript(text)`
```typescript
/**
 * Analisa roteiro e sugere takes cinematográficos
 * @param text - Roteiro em texto livre
 * @returns Promise<{directorNotes: string, suggestedTakes: Take[]}>
 */
interface Take {
  title: string;
  cameraMovement: string;
  lighting?: string;
  description: string;
  visualPrompt: string;
}
```

#### `generateHelenaVoice(text)`
```typescript
/**
 * Gera áudio com voz da Helena via Gemini TTS
 * @param text - Texto para narração
 * @returns Promise<string> - Base64 PCM audio
 */
```

#### `startVideoGeneration(prompt, aspectRatio, isMaster, movement, lens, lighting)`
```typescript
/**
 * Inicia geração de vídeo no Veo 3.1
 * @param isMaster - true = 1080p cinema, false = 720p draft
 * @returns Promise<Operation> - Operation ID para polling
 */
```

---

## 4. Tipos e Interfaces

### 4.1 Scene (Central)
```typescript
interface Scene {
  id: string;                    // UUID único
  type: SceneType;               // Enum de tipos permitidos
  title: string;                 // Título display
  description: string;           // Descrição curta
  prompt: string;                // Prompt para Veo
  timecode: string;              // "00:00 - 00:05"
  style: string;                 // Estilo visual
  concept: string;               // Conceito narrativo
  scriptText?: string;           // Narração
  audioData?: string;            // Base64 PCM
  videoUrl?: string;             // Blob URL do vídeo
  visualSettings?: VisualSettings;
  audioSettings?: AudioSettings;
  status: SceneStatus;           // DRAFT → MASTERED
  comments: Comment[];           // Array de comentários
  versions: ProjectVersion[];    // Histórico de versões
  activeVersionId: string;       // Versão ativa
  evidenceId?: string;           // Link para evidência OSC
}
```

### 4.2 VisualSettings
```typescript
interface VisualSettings {
  lut: LUTType;                  // Color grading
  showLetterbox: boolean;        // Barras cinema
  showFilmGrain: boolean;        // Grão de filme
  showCameraHUD: boolean;        // HUD técnico
  vignette: number;              // 0-1
  chromaticAberration: boolean;  // Aberração cromática
  blur: number;                  // Desfoque
  resolution: '720p' | '1080p' | '4K';
  upscaleFactor: number;         // AI upscale
  isColorMatched: boolean;       // Match de cor entre cenas
  interpolationMode: 'NORMAL' | 'SMOOTH_24' | 'FLOW_60';
  cameraMovement?: CameraMovement;
  lens?: LensType;
  lighting?: LightingStyle;
}
```

---

## 5. Regras de Negócio

### 5.1 Geração de Vídeo

| Regra | Descrição |
|-------|-----------|
| RN-VID-01 | Draft mode usa `veo-3.1-fast-generate-preview`, Master usa `veo-3.1-generate-preview` |
| RN-VID-02 | Todo prompt passa por `refineCinematicPrompt` antes de enviar ao Veo |
| RN-VID-03 | Polling interval fixo em 8 segundos |
| RN-VID-04 | Hash SHA-256 obrigatório para todo vídeo gerado |

### 5.2 Auditoria

| Regra | Descrição |
|-------|-----------|
| RN-AUD-01 | Todo evento crítico gera `AuditLog` |
| RN-AUD-02 | Hash chain começa com "GENESIS" |
| RN-AUD-03 | Cada log inclui hash do log anterior |
| RN-AUD-04 | Manifest C2PA gerado em cada export |

### 5.3 OSC Compliance

| Regra | Descrição |
|-------|-----------|
| RN-OSC-01 | Evidências sensíveis marcadas com `isSensitive: true` |
| RN-OSC-02 | CNPJ obrigatório no BrandKit para projetos de prestação de contas |
| RN-OSC-03 | Vídeos vinculados a evidências herdam metadados de despesa |

---

## 6. Estados e Transições

### 6.1 SceneStatus State Machine

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> INTERNAL_REVIEW : Gerar preview
    INTERNAL_REVIEW --> CLIENT_REVIEW : Aprovar interno
    INTERNAL_REVIEW --> DRAFT : Rejeitar
    CLIENT_REVIEW --> APPROVED : Cliente aprova
    CLIENT_REVIEW --> INTERNAL_REVIEW : Solicitar ajustes
    APPROVED --> MASTERED : Master render
    APPROVED --> AUDITED : Vincular evidência
    AUDITED --> MASTERED : Master render
    MASTERED --> [*]
```

---

## 7. Configurações de Ambiente

### 7.1 Variáveis de Ambiente
```env
API_KEY=<your-google-api-key>
```

### 7.2 Vite Config
```typescript
// vite.config.ts
export default defineConfig({
  plugins: [react()],
  define: {
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY)
  }
});
```

---

## 8. Padrões de Código

### 8.1 Nomenclatura
- **Componentes**: PascalCase (`VideoPreview.tsx`)
- **Hooks**: camelCase com prefixo `use` (`useVideoGeneration`)
- **Services**: camelCase (`gemini.ts`)
- **Constantes**: UPPER_SNAKE_CASE (`SCENES`, `COLORS`)

### 8.2 Estrutura de Componente
```typescript
// components/Example.tsx
import React from 'react';
import { ExampleProps } from '../types';

interface Props extends ExampleProps {
  // Props locais
}

export default function Example({ prop1, prop2 }: Props) {
  // Estado
  // Efeitos
  // Handlers
  // Render
}
```

---

## 9. Performance

| Métrica | Target | Medição |
|---------|--------|---------|
| First Contentful Paint | < 1.5s | Lighthouse |
| Time to Interactive | < 3s | Lighthouse |
| Bundle Size | < 500KB gzipped | `vite build` |
| Video Preview Load | < 2s | Custom timing |

---

## 10. Segurança

| Controle | Implementação |
|----------|---------------|
| API Key | Env variable, nunca hardcoded |
| CORS | Configurado no Vite dev server |
| CSP | Meta tag em index.html |
| Hash Integrity | SHA-256 via Web Crypto |
