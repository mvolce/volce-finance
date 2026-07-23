# Contribuindo com o Volce Finance

Obrigado pelo interesse em contribuir. Antes de iniciar, abra uma issue ou alinhe a proposta para evitar trabalho duplicado.

## Instalação

```bash
git clone https://github.com/mvolce/volce-finance.git
cd volce-finance/apps/frontend
npm install
npm start
```

No Windows PowerShell, use `Set-Location .\volce-finance\apps\frontend` no lugar de `cd`, se preferir.

## Fluxo de branches

Atualize sua branch base e crie uma branch descritiva:

```bash
git switch main
git pull --ff-only
git switch -c feat/nome-da-mudanca
```

Use prefixos como `feat/`, `fix/`, `docs/`, `test/` ou `chore/`.

## Commits

Prefira commits pequenos e objetivos, seguindo um padrão semelhante ao Conventional Commits:

```text
feat: add transaction summary
fix: prevent duplicate payment
docs: update setup guide
```

## Validação

Antes de enviar a contribuição, execute dentro de `apps/frontend`:

```bash
npm run build
npm run test:run
npm run typecheck
```

## Pull requests

Ao abrir um pull request:

- descreva o problema e a solução;
- informe o impacto para o usuário;
- liste os testes executados;
- inclua capturas de tela quando houver mudança visual;
- mantenha o PR focado em um único objetivo;
- não inclua arquivos gerados, dependências instaladas ou dados pessoais.
