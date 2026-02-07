# Studio Capta — Blueprint (Arquitetura)

## 1. Visão Geral da Arquitetura

```mermaid
graph TB
    subgraph UI["UI Layer (React 19)"]
        APP[App.tsx]
        HEADER[Header]
        SCENES[SceneCard]
        VP[VideoPreview]
        TL[Timeline]
        OSC[OSCPanel]
        BRAND[BrandKitPanel]
        COLLAB[CollaborationPanel]
        SCRIPT[ScriptPanel]
        DASH[Dashboard]
        VM[VisualMonitor]
        DM[DossierModal]
        AM[AdminModal]
    end
    
    subgraph Services["Service Layer"]
        GEMINI[gemini.ts]
    end
    
    subgraph Utils["Utility Layer"]
        CRYPTO[crypto.ts]
        PROV[provenance.ts]
    end
    
    subgraph Types["Type Definitions"]
        TYPES[types.ts]
        CONST[constants.tsx]
    end
    
    subgraph External["External APIs"]
        GEMINI_API[Gemini 3 Pro]
        VEO_API[Veo 3.1]
        TTS_API[Gemini TTS]
    end
    
    APP --> HEADER
    APP --> SCENES
    APP --> VP
    APP --> TL
    APP --> OSC
    APP --> BRAND
    APP --> COLLAB
    APP --> SCRIPT
    APP --> DASH
    APP --> VM
    APP --> DM
    APP --> AM
    
    APP --> GEMINI
    GEMINI --> GEMINI_API
    GEMINI --> VEO_API
    GEMINI --> TTS_API
    
    APP --> PROV
    PROV --> CRYPTO
    
    APP --> TYPES
    APP --> CONST
```

---

## 2. Componentes

### 2.1 Camada UI

| Componente | Responsabilidade | LOC | Prioridade |
|------------|------------------|-----|------------|
| `App.tsx` | Orquestrador principal, estado global | 297 | Critical |
| `VideoPreview.tsx` | Player de vídeo com efeitos visuais | 7.7k | High |
| `OSCPanel.tsx` | Gestão de evidências e tipos de projeto OSC | 7.8k | High |
| `DossierModal.tsx` | Export de dossiê de transparência | 6.7k | High |
| `Timeline.tsx` | Navegação temporal entre cenas | 6.1k | Medium |
| `ScriptPanel.tsx` | Editor de roteiro + análise IA | 5.1k | Medium |
| `CollaborationPanel.tsx` | Comentários e anotações | 5.4k | Medium |
| `BrandKitPanel.tsx` | Configuração de identidade visual | 4.9k | Medium |
| `VisualMonitor.tsx` | Monitoramento de parâmetros visuais | 4.5k | Low |
| `Header.tsx` | Navegação principal | 4.1k | Low |
| `ProductivityPanel.tsx` | Métricas de produtividade | 9.9k | Low |
| `AdminModal.tsx` | Configurações administrativas | 18k | Low |
| `SceneCard.tsx` | Card individual de cena | 2.4k | Low |
| `Dashboard.tsx` | Estatísticas de uso | 2.7k | Low |
| `CaptionOverlay.tsx` | Legendas sincronizadas | 2.8k | Low |
| `GrowthPanel.tsx` | Insights de crescimento | 3.9k | Low |
| `ShoppablePanel.tsx` | Tags de produto | 4.0k | Low |

### 2.2 Camada de Serviços

| Serviço | Funções Exportadas | Dependência Externa |
|---------|-------------------|---------------------|
| `gemini.ts` | `refineCinematicPrompt`, `analyzeScript`, `generateHelenaVoice`, `startVideoGeneration`, `pollVideoOperation`, `fetchVideoUrl` | @google/genai |

### 2.3 Camada de Utilitários

| Utilitário | Funções | Propósito |
|------------|---------|-----------|
| `crypto.ts` | `sha256`, `hashFile` | Hashing para integridade |
| `provenance.ts` | `buildAuditHashChain`, `buildC2PASidecarManifest` | Proveniência e compliance |

---

## 3. Modelo de Dados

### 3.1 Entities Principais

```mermaid
erDiagram
    SCENE ||--o{ COMMENT : has
    SCENE ||--o{ VERSION : has
    SCENE ||--o| EVIDENCE : links
    SCENE {
        string id PK
        SceneType type
        string title
        string prompt
        SceneStatus status
        string videoUrl
        string audioData
    }
    
    COMMENT {
        string id PK
        string author
        string text
        number timestamp
        boolean isResolved
        string versionId FK
    }
    
    VERSION {
        string id PK
        string label
        string videoUrl
        VisualSettings settings
    }
    
    EVIDENCE {
        string id PK
        string type
        string label
        string fileUrl
        boolean isSensitive
    }
    
    AUDIT_LOG {
        string id PK
        string action
        AuditEventType eventType
        string previousHash
        string hash
    }
    
    BRAND_KIT {
        string primaryColor
        string secondaryColor
        string fontFamily
        string[] allowedKeywords
        OSCProfile oscProfile
    }
```

### 3.2 Enums Críticos

| Enum | Valores |
|------|---------|
| `SceneType` | BUREAUCRACY, THE_TURN, REAL_WORLD, HUMAN_IMPACT, GRAND_FINALE, CUSTOM, DOC_THE_THEME, SCRIPT_TAKE, OSC_EVIDENCE, OSC_GOVERNANCE, MASTER_TAKE |
| `SceneStatus` | DRAFT, INTERNAL_REVIEW, CLIENT_REVIEW, APPROVED, REJECTED, AUDITED, MASTERED |
| `OSCProjectType` | GRANT_APPLICATION, EXPENSE_JUSTIFICATION, ACCOUNTABILITY_REPORT |
| `AuditEventType` | PROJECT_CREATED, EVIDENCE_LINKED, VIDEO_RENDER_STARTED, VIDEO_RENDER_COMPLETED, etc. |

---

## 4. Fluxo de Dados

```mermaid
sequenceDiagram
    participant User
    participant App
    participant GeminiService
    participant VeoAPI
    participant ProvenanceUtil
    
    User->>App: Seleciona cena e clica "PRODUZIR"
    App->>GeminiService: refineCinematicPrompt(prompt)
    GeminiService->>VeoAPI: generateVideos(enhancedPrompt)
    VeoAPI-->>GeminiService: operation
    
    loop Polling
        GeminiService->>VeoAPI: pollVideoOperation(operation)
        VeoAPI-->>GeminiService: status
    end
    
    VeoAPI-->>GeminiService: videoUrl
    GeminiService-->>App: videoBlob
    App->>ProvenanceUtil: hashFile(videoBlob)
    ProvenanceUtil-->>App: videoHash
    App->>App: Atualiza estado + cria versão
    App->>User: Exibe vídeo renderizado
```

---

## 5. Estrutura de Diretórios

```
Studio_Capta/
├── docs/                    # [NEW] Documentação
│   ├── prd.md
│   ├── blueprint.md
│   ├── spec.md
│   └── agent-checklist.md
├── components/              # 16 componentes React
│   ├── AdminModal.tsx
│   ├── BrandKitPanel.tsx
│   ├── CollaborationPanel.tsx
│   ├── Dashboard.tsx
│   ├── DossierModal.tsx
│   ├── Header.tsx
│   ├── OSCPanel.tsx
│   ├── SceneCard.tsx
│   ├── ScriptPanel.tsx
│   ├── Timeline.tsx
│   ├── VideoPreview.tsx
│   ├── VisualMonitor.tsx
│   └── ...
├── services/                # Integração IA
│   └── gemini.ts
├── utils/                   # Utilitários
│   ├── crypto.ts
│   └── provenance.ts
├── App.tsx                  # Entry point
├── types.ts                 # Type definitions
├── constants.tsx            # Cenas padrão + cores
├── index.tsx                # React DOM
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 6. Dependências

```json
{
  "dependencies": {
    "@google/genai": "^1.40.0",
    "react": "^19.2.4",
    "react-dom": "^19.2.4",
    "jszip": "^3.10.1"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "@vitejs/plugin-react": "^5.0.0",
    "typescript": "~5.8.2",
    "vite": "^6.2.0"
  }
}
```

---

## 7. Integrações Planejadas

### 7.1 Com Backend Capta & Presta

| Hook Point | Descrição | Status |
|------------|-----------|--------|
| `useEvidences` | Fetch/upload de evidências via API | ✅ Implementado |
| `useCases` | Vincular vídeos a casos | ✅ Implementado |
| `useAuth` | Autenticação JWT compartilhada | ✅ Implementado |
| `useBrandKit` | Sync de brand kit por organização | ✅ Implementado |
| `useAPI` | Cliente HTTP base com interceptors | ✅ Implementado |

### 7.2 Com Mobile

| Hook Point | Descrição | Status |
|------------|-----------|--------|
| Deep link | Abrir vídeo no studio via app | 🔴 Planejado |
| Push notification | Notificar conclusão de render | 🔴 Planejado |

### 7.3 Com Site

| Hook Point | Descrição | Status |
|------------|-----------|--------|
| Embed player | Componente React para embed | 🔴 Planejado |
| API pública | Fetch de vídeos por caso | 🔴 Planejado |
