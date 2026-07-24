# Volce Finance

O **Volce Finance** é uma aplicação completa de gestão financeira pessoal desenvolvida como projeto de portfólio. A solução reúne organização de movimentações, planejamento de objetivos, acompanhamento de contas e análises financeiras em uma interface responsiva, acessível e orientada a dados.

## Funcionalidades

- Dashboard financeiro reativo com indicadores consolidados;
- CRUD de transações;
- gerenciamento de carteiras e saldos;
- categorização de receitas e despesas;
- metas financeiras com progresso e status;
- contas a pagar e receber;
- contas recorrentes semanais, mensais e anuais;
- relatórios financeiros com filtros e detalhamento;
- exportação de transações filtradas em CSV;
- preferências da aplicação;
- temas claro, escuro e conforme o sistema;
- backup e importação dos dados locais;
- persistência no `localStorage`;
- layout responsivo com navegação adaptada para dispositivos móveis.

## Tecnologias

- [Angular](https://angular.dev/);
- TypeScript;
- Angular Signals (`signal` e `computed`);
- Angular Material;
- HTML;
- SCSS;
- Vitest;
- Git e GitHub.

## Arquitetura

O frontend utiliza componentes standalone do Angular e está organizado por funcionalidades em `apps/frontend/src/app/features`. O `FinanceStore` centraliza o estado financeiro, enquanto o `SettingsStore` gerencia preferências e operações de backup.

Signals e valores computados mantêm Dashboard, relatórios, saldos e demais indicadores sincronizados sem persistir dados derivados. A persistência é local e versionada por domínio no navegador.

Mais detalhes estão disponíveis em [docs/PROJECT.md](docs/PROJECT.md).

## Estrutura do projeto

```text
Volce Finance/
├── apps/
│   └── frontend/
│       ├── public/
│       └── src/
│           └── app/
│               ├── core/       # layout, serviços e estado global
│               ├── features/   # domínios funcionais da aplicação
│               └── shared/     # estilos e recursos compartilhados
├── docs/
│   ├── screenshots/
│   └── PROJECT.md
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

O projeto Angular e seus comandos ficam em `apps/frontend`. A raiz concentra a documentação e os arquivos de colaboração do repositório.

## Como executar

### Pré-requisitos

- Node.js compatível com Angular 22;
- npm.

### Windows (PowerShell)

```powershell
git clone https://github.com/mvolce/volce-finance.git
Set-Location .\volce-finance\apps\frontend
npm install
npm start
```

### Linux e macOS

```bash
git clone https://github.com/mvolce/volce-finance.git
cd volce-finance/apps/frontend
npm install
npm start
```

Depois, acesse `http://localhost:4200`.

## Testes

Dentro de `apps/frontend`, execute:

```bash
npm test -- --watch=false
```

O atalho equivalente também está disponível:

```bash
npm run test:run
```

## Build

Dentro de `apps/frontend`, execute:

```bash
npm run build
```

Os arquivos de produção serão gerados em `apps/frontend/dist/frontend`.

## Persistência

Os dados são armazenados no `localStorage` do navegador por meio de chaves versionadas. O projeto ainda não possui backend, banco de dados remoto ou sincronização entre dispositivos.

A tela de Configurações permite exportar e importar um backup JSON dos dados locais.

## Limitações atuais

- Projeto desenvolvido para demonstração em portfólio;
- execução local pelo servidor de desenvolvimento do Angular;
- ausência de autenticação;
- ausência de sincronização em nuvem;
- dados vinculados ao navegador e ao dispositivo em uso.

## Próximas evoluções

- Backend dedicado;
- banco de dados;
- autenticação e autorização;
- API REST;
- sincronização em nuvem;
- suporte a instalação como PWA.

## Documentação

- [Visão técnica do projeto](docs/PROJECT.md);
- [Guia de contribuição](CONTRIBUTING.md);
- [Orientações para capturas de tela](docs/screenshots/README.md).

## Autor

**Matheus Volce**

- GitHub: [github.com/mvolce](https://github.com/mvolce)
- LinkedIn: [Matheus Volce](https://www.linkedin.com/in/matheus-volce-1421b5205/)

## Licença

Este projeto está licenciado sob a [licença MIT](LICENSE).
