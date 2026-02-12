# Studio_Capta/AGENTS

Studio area rules for dossier generation/signing workflows.

## What Can Be Edited Here
- `Studio_Capta/components/**`
- `Studio_Capta/services/**`
- `Studio_Capta/utils/**`
- `Studio_Capta/src/**` (if present)

Do not edit backend/frontend/mobile files from studio cards unless explicitly authorized by the card scope.

## Standard Test Commands
- `npm --prefix Studio_Capta run build`
- `npm --prefix Studio_Capta test`

## Logging And Evidence
- Keep build/test logs in `demo_reports/YYYY-MM-DD_HH-MM/`.
- For PAdES-related cards, include:
  - `<card-id>_checklist.md`
  - `<card-id>_logs.log`
  - produced artifacts (`dossie.pdf`, `dossie_signed.pdf`, validation json)

## Common Dangers
- Presenting PAdES as production-ready while still stub.
- Breaking dossier hash traceability during PDF generation.
- Missing explicit validation status in the Studio UI.
- Mixing Studio evidence with unrelated card artifacts.

