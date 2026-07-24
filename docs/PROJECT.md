# Visão técnica do Volce Finance

## Visão geral

O Volce Finance é uma aplicação frontend de gestão financeira pessoal. O projeto demonstra modelagem de domínio, estado reativo, persistência local, validações, relatórios e uma experiência responsiva sem depender de backend.

## Arquitetura

A aplicação utiliza Angular com componentes standalone. As rotas são renderizadas dentro do `MainLayout`, que reúne Topbar, sidebar e área principal. Cada domínio funcional possui sua própria pasta em `src/app/features`.

Os serviços centrais ficam em `src/app/core/services`:

- `FinanceStore`: estado e operações financeiras;
- `SettingsStore`: preferências, aparência, backup, importação e restauração.

## FinanceStore

O `FinanceStore` é a fonte central do estado financeiro. Ele concentra as coleções persistidas e as operações de criação, edição, exclusão e integração entre transações, carteiras, categorias, metas e contas.

As regras que atravessam mais de um domínio permanecem no store. Assim, o pagamento de uma conta, por exemplo, cria sua transação vinculada e mantém os consumidores sincronizados sem duplicar essa regra nos componentes.

## Signals

O estado utiliza Angular Signals. As coleções mutáveis são mantidas internamente e expostas para leitura, enquanto `computed` deriva saldos, totais, percentuais, status, rankings e séries usadas pelas páginas.

Essa abordagem evita persistir informações calculadas e permite que Dashboard, relatórios e demais componentes reajam imediatamente às alterações realizadas pelo usuário.

## Domínios

- **Dashboard:** visão consolidada e reativa;
- **Transações:** receitas e despesas associadas a carteira e categoria;
- **Carteiras:** saldos iniciais e movimentação acumulada;
- **Categorias:** classificação compatível com o tipo da movimentação;
- **Metas:** objetivos, progresso, prazo e status;
- **Contas:** compromissos pendentes ou pagos, incluindo recorrência;
- **Relatórios:** filtros, indicadores, agrupamentos, gráficos em HTML/SCSS e CSV;
- **Configurações:** preferências e gerenciamento seguro dos dados locais.

## Fluxo dos dados

As páginas acionam métodos do `FinanceStore`. O serviço atualiza sinais privados e expõe sinais somente leitura e valores `computed`. Os componentes consumidores reagem imediatamente a essas mudanças.

Por exemplo, pagar uma conta cria uma transação vinculada. Essa única alteração atualiza automaticamente saldo da carteira, Dashboard, indicadores e relatórios. Ao reabrir a conta, somente a transação gerada por ela é removida.

## Persistência

Os estados são serializados no `localStorage` em chaves independentes e versionadas:

- `volce-finance-data-v1`;
- `volce-finance-goals-v1`;
- `volce-finance-bills-v1`;
- `volce-finance-settings-v1`.

Percentuais, totais, status calculados, rankings e séries de gráficos não são persistidos. Eles são derivados em tempo de execução.

O backup JSON reúne os domínios persistidos, a versão do formato e a data de exportação. A importação valida o conteúdo antes de substituir o estado atual.

## Decisões técnicas

- **Componentes standalone:** reduzem configuração modular e deixam dependências explícitas;
- **Angular Signals:** oferecem atualização reativa com uma API direta;
- **Store central:** preserva consistência entre domínios relacionados;
- **HTML e SCSS para gráficos:** evita dependências adicionais para a escala atual;
- **CSV nativo:** usa APIs do navegador e formato compatível com Excel em pt-BR;
- **Persistência local:** mantém o projeto autônomo para demonstração;
- **Vitest:** cobre regras, integração entre stores, navegação e componentes.

## Estrutura de pastas

```text
Volce Finance/
├── apps/
│   └── frontend/
│       ├── public/
│       └── src/
│           └── app/
│               ├── core/
│               │   ├── layout/
│               │   └── services/
│               ├── features/
│               └── shared/
├── docs/
│   ├── PROJECT.md
│   └── screenshots/
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

## Futuras melhorias

- API REST e backend dedicado;
- banco de dados persistente;
- autenticação e autorização;
- sincronização entre dispositivos;
- testes end-to-end;
- PWA com suporte offline;
- internacionalização;
- implantação automatizada.
