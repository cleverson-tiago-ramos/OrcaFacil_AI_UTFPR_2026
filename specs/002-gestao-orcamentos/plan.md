# Plano técnico da gestão de orçamentos

- **Funcionalidade** — `002-gestao-orcamentos` · [Especificação esclarecida](spec.md)
- **Data** — 13/12/2026 · Entrega acadêmica prevista para 16/12/2026
- **Contexto** — Git em `main`. O Spec Kit resolve a funcionalidade pela configuração local. Planejamento até a fase 1, sem implementação.

## Resumo

Completar o percurso do prestador no dispositivo. A criação manual e a inteligente compartilham revisão, confirmação e persistência. O histórico, o painel e o PDF leem os valores confirmados. O arquivo pode ser aberto e compartilhado localmente. A atualização visual abrange também início, catálogo e orçamento inteligente.

## Contexto técnico

| Aspecto | Decisão |
|---|---|
| Plataforma | Aplicativo Android e iOS, React Native 0.88.2, Expo SDK 58, TypeScript 6 strict, Expo Router e Zod 4. |
| Dependências | Expo SQLite, Expo Print, Expo Sharing e Lucide React Native já declarados. Na implementação declarar diretamente expo-file-system, hoje transitivo, para verificar e abrir o PDF. Nenhuma nova dependência de servidor. |
| Dados | Um prestador por dispositivo. Arquivo orcafacil.db v1 → v2, serviços e confirmações persistidos. Revisão em memória e PDF em cache local. |
| Escala e desempenho | Histórico local completo, lista virtualizada, filtros sem consulta por linha, recentes limitados a cinco. Contar consultas em ensaio com 100 confirmações sintéticas de vários itens. Uma consulta de listagem por filtro, duas leituras no painel, independentemente do número de itens. A massa de teste não limita o produto. |
| Qualidade | Node.js 24, node:test, SQLite do host, Expo SQLite nativo, ESLint, TypeScript, validação dos contratos e inspeção em ambas as plataformas. |
| Restrições | Sem rede nos fluxos da 002, sem chamadas ao Gemini, autenticação, sincronização, novas APIs ou alterações de esquema REST. A entrega externa pelo destino escolhido é responsabilidade desse aplicativo. |

## Verificação constitucional

Revisão antes da pesquisa e após o desenho, conforme a [constituição](../../.specify/memory/constitution.md), [AGENTS.md](../../AGENTS.md) e [contexto](../../docs/desenvolvimento/contexto.md). As duas verificações avaliam a proposta documental. A aprovação funcional depende dos testes futuros.

| Princípio | Entrada | Verificação após o desenho |
|---|---|---|
| I · Simplicidade | Atende | Domínio único, repositórios locais, rotas finas e adaptadores de arquivo sem estado global novo. |
| II · Mobile | Atende | Tecnologias prescritas, SDK 58, pilha existente e roteiro Android/iOS. |
| III · IA responsável | Atende | A 001 mantém interpretação, sugestões, calibração e guardrails. Nenhuma etapa nova requer prompt, embeddings ou recuperação semântica. Preço local e confirmação humana em ambos os fluxos. |
| IV · Segurança | Atende | Zod nas fronteiras, SQL vinculado, HTML escapado, conteúdo mínimo e compartilhamento explícito. Sem credenciais ou dados reais em ensaios. |
| V · SDD | Atende | Specify e Clarify preservados. Plan termina nos artefatos de desenho. Checklist, Tasks e Analyze antecedem implementação e Converge. |
| VI · Harness | Atende | Instruções e skills do projeto, fontes SDK versionadas e código instalado. O conector documental Gemini não é necessário. Manter hook de validação existente e supervisão humana. |
| VII · Qualidade | Atende | Roteiro rastreia RF-001 a RF-014 e CS-001 a CS-007. Testes antes das mudanças, regressão da 001, lint e tipos. Aceites nativos separados. |
| VIII · MVP | Atende | Painel, manual, histórico, PDF e compartilhamento com catálogo e criação inteligente existentes. Sem módulos adicionais. |

Nenhuma exceção constitucional identificada. Verificar novamente em Analyze e Converge.

## Estrutura do projeto

### Documentação desta funcionalidade

- Fase 0 — [Pesquisa e alternativas](research.md).
- Fase 1 — [Modelo e consultas](data-model.md), [contratos internos](contracts/interfaces.md) e [roteiro de validação](quickstart.md).
- Referências — [Checklist de requisitos](checklists/requirements.md) e [especificação 001](../001-orcamento-inteligente/spec.md). A etapa Tasks produz a [lista de tarefas](tasks.md).

### Organização proposta no repositório

| Caminho relativo à raiz | Responsabilidade |
|---|---|
| `src/app/_layout.tsx`, `index.tsx` | Pilha, títulos, retorno e painel com atalhos. |
| `src/app/orcamento/{manual,historico,[id]}.tsx` | Criação, listagem e detalhe com ações do PDF. Manter `orcamento-inteligente.tsx` e `servicos.tsx` nas rotas atuais. |
| `src/components/orcamento/`, `src/components/ui/`, `src/constants/theme.ts` | Evoluir controles, cartões, campos, revisão, indicadores, mensagens e tokens compartilhados. |
| `src/hooks/` | Reusar useCatalogoLocal e useDescarteProposta. Extrair fluxo comum de confirmação e consulta ao receber foco. |
| `src/domain/orcamento/` | Reutilizar catalogo, quantidade, financeiro, service-snapshot, revisao, consolidacao e finalizar. Acrescentar somente construção do item manual e identificação de origem onde necessário. |
| `src/database/` | Evoluir connection, tipos, migrations e orcamento-repository. Concentrar histórico, detalhe e painel em consultas locais compartilhadas. |
| `src/services/orcamentos/`, `src/services/pdf/` | Normalização de pesquisa e projeções puras. Separar composição de páginas e HTML dos adaptadores nativos de arquivo, impressão e compartilhamento. |
| `tests/unit/`, `tests/integration/`, `tests/helpers/`, `src/app/__testes-sqlite.tsx` | Ensaios puros, fixtures v1, testes portáveis de banco e executor restrito a desenvolvimento. |

Os caminhos indicam destinos futuros. Nenhuma rota deve carregar diretamente SQL ou construir HTML. Não alterar o backend de produção.

## Arquitetura e percurso dos dados

1. **Fundação.** Fixar fixtures v1 antes de evoluir o esquema. Aplicar a atualização incremental e testar rollback, origem e chaves estrangeiras conforme o [modelo](data-model.md). Todas as escritas passam pelo mesmo contrato de confirmação.
2. **Revisão.** A tela manual seleciona serviços, captura snapshots e edita quantidades. Compartilhar seleção, remoção, pendências, total fixo, diálogo, controle de tentativas e gravação com a 001. Isolar em apresentação específica do inteligente os trechos do pedido, sugestões, correção de unidade e consolidação. O manual preserva linhas repetidas. Não exigir entrada textual de IA.
3. **Consulta.** Ao receber foco, painel e histórico consultam cabeçalhos persistidos. Histórico mantém pesquisa e filtros. O detalhe somente para leitura recupera os itens na ordem confirmada e fornece a mesma projeção para o documento. Falhas de consulta não simulam histórico vazio.
4. **Documento.** Compor PDF a partir do detalhe, conferir o arquivo local e oferecer ações separadas de abrir e compartilhar. O [contrato](contracts/interfaces.md) define campos permitidos, paginação A4, escape, disponibilidade, cancelamento e recuperação.
5. **Integração visual.** Aplicar tokens primeiro nos controles comuns e verificar as telas existentes após cada alteração. Não usar a atualização visual para mudar os critérios de confirmação, a classificação semântica ou o envio de dados da 001.

## Sistema visual e acessibilidade

| Token | Valor | Aplicação |
|---|---|---|
| Primary | `#2563EB` | Ação principal com texto branco e foco visível. |
| Secondary | `#0F172A` | Títulos, valores e texto principal. |
| Success | `#16A34A` | Ícone ou indicador sobre superfície clara com mensagem em Secondary. |
| Background | `#F8FAFC` | Fundo de tela. |
| Surface | `#FFFFFF` | Cartões e rodapé de confirmação. |
| Muted | `#64748B` | Texto auxiliar em Surface. Preferir Secondary quando o contraste for insuficiente. |

Usar fonte do sistema escalável, títulos 22–24, texto 16 e apoio 14 em unidades lógicas, valores alinhados e espaçamento em múltiplos de 4. Adaptar o tema escuro existente para preservar legibilidade. Painel com indicadores, quatro atalhos rotulados e lista recente. Reutilizar linhas de orçamento no histórico, cartões de serviço e mensagens de erro com ação. Ícones Lucide decorativos não duplicam anúncios.

Manter um cabeçalho por tela, respeitar áreas seguras e teclado, empilhar colunas estreitas e reservar espaço para o rodapé sem cobrir conteúdo. A 200% permitir quebra e rolagem de todas as ações. Contraste mínimo de 4,5:1 em texto normal e 3:1 em texto grande e indicadores essenciais. Alvos mínimos de 48 dp Android e 44 pt iOS. Verificar foco, anúncios, gesto de retorno e cancelamento com TalkBack e VoiceOver.

## Sequência recomendada e riscos

Estimativa para 16/12/2026, condicionada às próximas etapas do Spec Kit e à disponibilidade de dispositivos. Nenhuma linha representa execução concluída.

| Janela | Dependência e resultado previsto | Risco e mitigação |
|---|---|---|
| 13/12 | Fechar desenho, Checklist, Tasks e Analyze. Confirmar disponibilidade de Android e iOS. | Sem dispositivo ou destino de teste, registrar o bloqueio já no preparo. |
| 14/12 | Após Analyze, iniciar pelos testes v1, transações, origem e revisão manual. Provar cedo um PDF multipágina sintético nos dois sistemas. | Rollback e FK em conexão real. Ajustar dimensões e quebras antes de integrar o detalhe. |
| 15/12 | Integrar consultas, painel, histórico, detalhe, arquivo e seletor. Aplicar identidade também à 001. | Conferir busca por nomes capturados e empates. Revalidar controles reutilizados e cancelamentos. |
| 16/12 | Executar [roteiro](quickstart.md), documentar resultados, corrigir regressões e avaliar Converge. | Preservar evidências por plataforma. Pendências de acesso, acessibilidade ou arquivo permanecem explícitas. |

A sequência crítica é integridade do banco → confirmação compartilhada → leitura histórica → documento e seletor. O painel depende das consultas e pode evoluir junto com a apresentação. A prova antecipada de paginação usa dados sintéticos e não depende da migração. A indisponibilidade da IA não bloqueia o trabalho local.
