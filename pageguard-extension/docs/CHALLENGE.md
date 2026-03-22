# PageGuard — Desafio técnico (Senior Front-End / Chrome Extensions)

**Empresa fictícia:** ShieldSync — plataforma B2B SaaS de compliance e data privacy.

**Cenário:** Construir uma extensão Chrome (Manifest V3) que ajude equipes de compliance a identificar PII exposto em páginas web, com highlights no DOM, dashboard em React, histórico local e configurações mínimas de permissões.

Consulte o [README.md](../README.md) deste repositório para a implementação de referência, instruções de build e arquitetura.

## Requisitos obrigatórios

- Manifest V3; permissões mínimas (`activeTab`, `storage`, `scripting`).
- Content script injetado programaticamente no gesto do usuário (scan).
- Detecção de pelo menos: e-mail, SSN (US), cartão de crédito, telefone (US); highlights por categoria; botão flutuante para ligar/desligar highlights.
- Service worker orquestrando popup ↔ aba ativa; badge com contagem.
- Popup em React + TypeScript: scan, dashboard por categoria, lista mascarada, estados idle/scanning/done/error, configurações e histórico (últimos 10).
- Mensagens tipadas entre contextos; `chrome.storage.local` para settings e histórico.
- Segurança/UX: mascaramento no popup, sem envio de dados para fora da extensão, tratamento de páginas restritas.

## Diferenciais (bônus)

Export JSON/CSV, dark mode, side panel, testes (Jest), MutationObserver, i18n, acessibilidade, validação Luhn, CI.

## Avaliação sugerida

Funcionalidade (30%), arquitetura/código (25%), messaging (15%), UX (15%), segurança (10%), documentação (5%).

## Tempo sugerido

1 fim de semana (13–20 h).
