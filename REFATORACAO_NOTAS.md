# MakerHub MVP Refatorado

## O que foi refatorado

- Fonte de dados unificada no `DataProvider`
- Persistência local com `localStorage`
- Recalculo automático de evolução ao salvar avaliações
- Dashboard ligado aos dados reais da demo
- Lista de alunos com busca e filtros mais consistentes
- Perfil do aluno usando o mesmo estado central
- Tela de evolução recalculada a partir das avaliações salvas
- Fluxo de PEI com:
  - geração de sugestão
  - edição manual real
  - salvamento de novas versões
  - aprovação
  - histórico de versões
  - restauração de versões anteriores
  - exportação para PDF local
- Simulação de perfis:
  - Gestor
  - Profissional

## Como rodar

```bash
npm install
npm run dev
```

ou, se preferir:

```bash
pnpm install
pnpm dev
```

## Observações

- Os dados da demo ficam salvos no navegador.
- Em **Configurações > Dados locais** você pode restaurar os dados originais.
- A exportação do PEI usa `jsPDF` e salva o arquivo PDF diretamente na máquina local.
