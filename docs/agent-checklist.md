# Studio Capta — Agent Checklist

## Propósito

Este documento define as regras e limites para que **agentes de IA trabalhem em paralelo** no Studio Capta **sem conflitos**. Cada agente deve respeitar seu domínio e usar os contratos definidos.

---

## 1. Domínios de Trabalho (Ownership)

> [!IMPORTANT]
> Cada agente deve trabalhar EXCLUSIVAMENTE em seu domínio. Modificações fora do domínio requerem coordenação.

| Domínio | Arquivos | Owner |
|---------|----------|-------|
| **UI Core** | `App.tsx`, `index.tsx` | Agent-UI |
| **Componentes** | `components/*.tsx` | Agent-UI |
| **Serviços IA** | `services/gemini.ts` | Agent-AI |
| **Utilitários** | `utils/*.ts` | Agent-Core |
| **Tipos** | `types.ts` | Agent-Core |
| **Constantes** | `constants.tsx` | Agent-UI |
| **Config** | `vite.config.ts`, `tsconfig.json` | Agent-DevOps |
| **Documentação** | `docs/*.md` | Agent-Docs |
| **Testes** | `__tests__/*.test.ts` | Agent-QA |
| **Integração Backend** | `hooks/useAPI*.ts` | Agent-Integration |

---

## 2. Contratos de Interface

### 2.1 Entre UI e Services

```typescript
// Agent-UI consome, Agent-AI implementa
interface GeminiServiceContract {
  refineCinematicPrompt(prompt: string, camera: CameraMovement, lens: LensType, lighting?: LightingStyle): Promise<string>;
  analyzeScript(text: string): Promise<ScriptAnalysis>;
  generateHelenaVoice(text: string): Promise<string>;
  startVideoGeneration(...): Promise<Operation>;
  pollVideoOperation(op: Operation): Promise<Operation>;
}
```

### 2.2 Entre UI e Utils

```typescript
// Agent-UI consome, Agent-Core implementa
interface CryptoContract {
  sha256(data: string): Promise<string>;
  hashFile(blob: Blob): Promise<string>;
}

interface ProvenanceContract {
  buildAuditHashChain(logs: AuditLog[]): Promise<AuditLog[]>;
  buildC2PASidecarManifest(...): Promise<C2PAManifest>;
}
```

---

## 3. Regras de Modificação

### 3.1 Arquivos NUNCA Modificar Diretamente

| Arquivo | Razão |
|---------|-------|
| `types.ts` | Requer RFC + aprovação de todos os agentes |
| `App.tsx` (estado global) | Alta probabilidade de conflito |
| `package.json` | Requer coordenação DevOps |

### 3.2 Processo para Mudanças Cross-Domain

1. Criar issue descrevendo a mudança
2. Obter aprovação do agent owner
3. Implementar em branch separada
4. Review por agent afetado
5. Merge após aprovação

---

## 4. Checklist por Tipo de Tarefa

### 4.1 Novo Componente UI

```markdown
- [ ] Criar arquivo em `components/NomeComponente.tsx`
- [ ] Importar types de `../types`
- [ ] Props tipadas com interface local
- [ ] JSDoc no export default
- [ ] Não adicionar estado global (usar props)
- [ ] Testar isoladamente antes de integrar
```

### 4.2 Nova Função de Serviço IA

```markdown
- [ ] Adicionar em `services/gemini.ts`
- [ ] JSDoc com @param e @returns
- [ ] Error handling com try/catch
- [ ] Log de erro no console
- [ ] Atualizar contrato na spec.md
```

### 4.3 Novo Tipo/Interface

```markdown
- [ ] Criar RFC em `docs/rfcs/RFC-XXX.md`
- [ ] Descrever motivação e impacto
- [ ] Listar arquivos afetados
- [ ] Aguardar aprovação
- [ ] Implementar em `types.ts`
- [ ] Atualizar spec.md
```

### 4.4 Integração com Backend

```markdown
- [ ] Criar hook em `hooks/useAPIXxx.ts`
- [ ] Definir tipos de request/response
- [ ] Implementar error handling
- [ ] Adicionar loading states
- [ ] Documentar endpoint em prd.md
```

---

## 5. Comunicação Entre Agentes

### 5.1 Formato de Mensagem

```json
{
  "from": "Agent-UI",
  "to": "Agent-AI",
  "type": "REQUEST_CHANGE",
  "domain": "services/gemini.ts",
  "description": "Adicionar parâmetro 'seed' em startVideoGeneration",
  "priority": "MEDIUM",
  "deadline": "2026-02-07"
}
```

### 5.2 Canais

| Canal | Propósito |
|-------|-----------|
| `#studio-capta-sync` | Coordenação geral |
| `#studio-capta-rfc` | Discussão de RFCs |
| `#studio-capta-bugs` | Report de bugs |

---

## 6. Prioridades de Trabalho

### 6.1 Criticidade

| Nível | Arquivos | Impacto |
|-------|----------|---------|
| 🔴 Critical | `App.tsx`, `types.ts`, `gemini.ts` | Bloqueia todos |
| 🟠 High | `VideoPreview.tsx`, `OSCPanel.tsx`, `provenance.ts` | Bloqueia features |
| 🟡 Medium | `Timeline.tsx`, `BrandKitPanel.tsx` | Afeta UX |
| 🟢 Low | `Dashboard.tsx`, `VisualMonitor.tsx` | Cosmético |

### 6.2 Ordem de Implementação

1. Types e Interfaces
2. Services
3. Utils
4. Components
5. Integration Hooks
6. Tests
7. Documentation

---

## 7. Validação Pré-Commit

```bash
# Cada agente deve rodar antes de commit
npm run build          # Verifica build
npm run lint           # Verifica linting
npm run typecheck      # Verifica tipos
```

---

## 8. Resolução de Conflitos

### 8.1 Se Dois Agentes Modificam o Mesmo Arquivo

1. Pausar trabalho imediatamente
2. Identificar owner do arquivo
3. Owner decide qual mudança entra primeiro
4. Segundo agente faz rebase
5. Revisar integração

### 8.2 Regra de Ouro

> [!CAUTION]
> **Nunca** faça push de mudanças em arquivos fora do seu domínio sem coordenação prévia explícita.

---

## 9. Extensibilidade

### 9.1 Adicionando Novo Domínio

1. Definir owner
2. Criar entrada nesta tabela
3. Definir contratos de interface
4. Documentar dependências
5. Atualizar este checklist

### 9.2 Novos Agentes

| Agent Name | Domínio | Responsabilidade |
|------------|---------|------------------|
| Agent-Mobile | `hooks/useMobile*.ts` | Deep linking, push |
| Agent-Analytics | `services/analytics.ts` | Tracking, métricas |
| Agent-i18n | `locales/*.json` | Internacionalização |

---

## 10. Quick Reference

### Comandos Úteis

```bash
# Desenvolvimento
npm run dev            # Inicia servidor de desenvolvimento

# Build
npm run build          # Build de produção

# Preview
npm run preview        # Preview do build
```

### Links Importantes

- [PRD](./prd.md) - Requisitos do produto
- [Blueprint](./blueprint.md) - Arquitetura
- [Spec](./spec.md) - Especificação técnica
