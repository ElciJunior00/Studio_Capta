# Studio Capta — Product Requirements Document (PRD)

## 1. Visão do Produto

**Studio Capta** é um estúdio de produção de vídeo alimentado por IA, desenvolvido para criar conteúdo cinematográfico de alta qualidade para OSCs (Organizações da Sociedade Civil) com rastreabilidade completa e conformidade regulatória.

### 1.1 Missão
Democratizar a produção de vídeo profissional para OSCs através de IA generativa, garantindo transparência, conformidade legal e qualidade cinematográfica.

### 1.2 Público-Alvo
- **Primário**: Gestores de OSCs que precisam de material audiovisual para prestação de contas
- **Secundário**: Equipes de marketing de terceiro setor
- **Terciário**: Agentes de IA trabalhando em colaboração no ecossistema Capta & Presta

---

## 2. Problemas a Resolver

| ID | Problema | Impacto |
|----|----------|---------|
| P1 | OSCs têm dificuldade em produzir vídeos profissionais com orçamento limitado | Alto |
| P2 | Documentação audiovisual para prestação de contas é complexa e cara | Alto |
| P3 | Rastreabilidade de evidências em vídeos institucionais é inexistente | Médio |
| P4 | Falta de padronização visual entre materiais de comunicação | Médio |

---

## 3. Features Principais

### 3.1 Geração de Vídeo com IA (Veo 3.1)
- **Draft Mode**: Geração rápida 720p para iteração
- **Master Mode**: Produção cinema-quality 1080p/4K

### 3.2 Diretor IA (Gemini 3 Pro)
- Análise de roteiro
- Sugestão de takes cinematográficos
- Refinamento automático de prompts

### 3.3 Voz IA Helena (TTS)
- Narração profissional com voz sintetizada
- Tom acolhedor e institucional

### 3.4 Painel OSC
- Vinculação de evidências a cenas
- Tipos de projeto: GRANT_APPLICATION, EXPENSE_JUSTIFICATION, ACCOUNTABILITY_REPORT

### 3.5 Brand Kit
- Paleta de cores institucional
- Keywords permitidas/proibidas
- Perfil OSC (CNPJ, nome)

### 3.6 Provenance & Auditoria
- Hash chain de todas as ações
- Manifest C2PA-like para W3C-VC
- Dossiê de transparência exportável

### 3.7 Colaboração
- Sistema de comentários por versão
- Anotações visuais no timeline
- Status de revisão (Draft → Approved → Mastered)

---

## 4. Requisitos Não-Funcionais

| ID | Requisito | Critério |
|----|-----------|----------|
| RNF1 | Performance | Geração de draft < 60s |
| RNF2 | Segurança | API Key via env, nunca hardcoded |
| RNF3 | Acessibilidade | WCAG 2.1 AA |
| RNF4 | Offline | Hash local via Web Crypto API |

---

## 5. Integração Capta & Presta

> [!IMPORTANT]
> Studio Capta é módulo independente mas INTEGRADO ao ecossistema.

### 5.1 Pontos de Integração

```mermaid
graph LR
    subgraph Backend["Backend Capta & Presta"]
        API[REST API]
        DB[(PostgreSQL)]
    end
    
    subgraph Studio["Studio Capta"]
        FE[React Frontend]
        GEMINI[Gemini Service]
    end
    
    subgraph Mobile["Mobile App"]
        APP[React Native]
    end
    
    subgraph Site["Site Institucional"]
        NEXT[Next.js]
    end
    
    FE -->|"POST /evidences"| API
    FE -->|"GET /cases/:id"| API
    APP -->|"Upload foto/doc"| API
    NEXT -->|"Embed videos"| FE
    API --> DB
```

### 5.2 Contratos de API

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/evidences` | POST | Upload de evidência (foto, doc, recibo) |
| `/api/cases/:id/videos` | POST | Vincular vídeo gerado a um caso |
| `/api/brand-kit/:orgId` | GET | Obter brand kit da organização |
| `/api/audit-logs` | POST | Registrar log de auditoria |

---

## 6. Roadmap

### 6.1 MVP (Atual)
- [x] Geração de vídeo via Veo 3.1
- [x] TTS com voz Helena
- [x] Painel OSC básico
- [x] Auditoria local

### 6.2 v1.1 (Próximo)
- [ ] Integração API Backend
- [ ] Multi-tenant com autenticação
- [ ] Export direto para YouTube/LinkedIn

### 6.3 v2.0 (Futuro)
- [ ] Batch rendering
- [ ] A/B testing de takes
- [ ] Analytics de engajamento

---

## 7. Métricas de Sucesso

| Métrica | Baseline | Target |
|---------|----------|--------|
| Tempo médio de produção de vídeo | 2 semanas (manual) | 30 minutos |
| Custo por vídeo institucional | R$ 5.000 | R$ 50 (tokens IA) |
| Taxa de conformidade em auditorias | 60% | 95% |

---

## 8. Riscos e Mitigações

| Risco | Probabilidade | Mitigação |
|-------|---------------|-----------|
| Quota de API Gemini/Veo esgotada | Média | Rate limiting + fallback |
| Inconsistência visual entre takes | Baixa | Seed + Brand Kit enforcement |
| LGPD em rostos gerados | Alta | Política de consentimento + blur |
