# PageGuard — Sensitive Data Detector

Extensão Chrome (Manifest V3) que **detecta e destaca** possíveis dados sensíveis (PII) na **aba ativa**, com **popup em React + TypeScript**, **service worker** para orquestração, **content script** injetado sob demanda e **armazenamento local** (`chrome.storage.local`). Nenhum dado é enviado para servidores externos.

## Funcionalidades

- Detecção por regex: e-mail, SSN (formato US), telefone (US), cartão de crédito (com **Luhn**).
- **Highlights** na página com cores por categoria + botão flutuante **PageGuard** para ligar/desligar visibilidade dos destaques.
- **Popup**: scan, resumo por categoria, lista **mascarada**, configuração de tipos ativos, histórico (últimos 10), exportação do histórico em **JSON**.
- **Badge** na ação com total de achados na aba.
- Permissões mínimas: `storage`, `activeTab`, `scripting` (sem `host_permissions` amplas; o content script é injetado com `scripting.executeScript` após o gesto do usuário no popup).

## Stack

- Manifest V3, React 18, TypeScript, Vite 5, Tailwind CSS 3, Vitest.

### Por que Vite em dois passos?

O **popup** e o **service worker** são empacotados como **ES modules**. O **content script** precisa rodar como script “clássico” (bundle **IIFE**), pois `executeScript({ files })` não carrega módulos ES no contexto da página. Por isso o build roda `vite build` e em seguida `vite build --config vite.content.config.ts` com `emptyOutDir: false`.

O arquivo base do manifest é [`manifest.base.json`](manifest.base.json); o plugin em [`vite.config.ts`](vite.config.ts) gera `dist/manifest.json` com `default_popup` e `background` para não ser sobrescrito por arquivos estáticos.

## Pré-requisitos

- Node.js 18+
- Chrome 120+

## Instalação e uso

```bash
cd pageguard-extension
npm install
npm run build
```

No Chrome: **Extensões** → **Modo do desenvolvedor** → **Carregar sem compactação** → selecione a pasta `pageguard-extension/dist`.

1. Abra um site `https://` com texto de exemplo (e-mails, SSN fictício, etc.).
2. Clique no ícone da extensão e em **Escanear página**.
3. Veja os destaques na página e o resumo no popup.

## Desenvolvimento

```bash
npm run build   # ou: npm run dev (watch do bundle principal; após mudanças no CS, rode o segundo passo manualmente se necessário)
npm test
npm run lint
```

Para iterar rápido no popup, `vite build --watch` recompila o popup e o service worker; alterações no content script exigem o segundo build ou um script que encadeie os dois.

## Arquitetura (mensagens)

```mermaid
sequenceDiagram
  participant Popup
  participant ServiceWorker
  participant ContentScript
  Popup->>ServiceWorker: START_SCAN + ScanConfig
  ServiceWorker->>ContentScript: executeScript(content-script.js)
  ServiceWorker->>ContentScript: tabs.sendMessage RUN_SCAN
  ContentScript->>ContentScript: TreeWalker + regex + highlights
  ContentScript-->>ServiceWorker: result (mascarado)
  ServiceWorker->>ServiceWorker: storage + badge
  ServiceWorker-->>Popup: StartScanResponse
```

## Segurança e privacidade

- Valores exibidos no popup são **mascarados**; o histórico em `chrome.storage.local` também armazena apenas dados já sanitizados pelo content script.
- Evite testar com dados reais; o projeto é para **demonstração/educação**.
- Páginas restritas (`chrome://`, `edge://`, `about:`, etc.) são bloqueadas com mensagem amigável.

## Testes

```bash
npm test
```

Cobertura: Luhn, máscaras e motor de regex (`tests/`).

## Limitações conhecidas

- Iframes **não** são percorridos (apenas o documento principal).
- Falsos positivos são esperados (regex não substitui DLP enterprise).
- Páginas com CSP muito restritiva podem falhar na injeção.

## Documentação do desafio

Ver [`docs/CHALLENGE.md`](docs/CHALLENGE.md).

## Licença

MIT (uso educacional / portfólio).
