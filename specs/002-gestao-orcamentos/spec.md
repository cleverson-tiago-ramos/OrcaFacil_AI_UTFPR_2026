# Especificação da Gestão de Orçamentos

- **Funcionalidade** — `002-gestao-orcamentos`
- **Criada em** — 13/12/2026
- **Status** — Esclarecida para planejamento em 13/12/2026
- **Entrega acadêmica prevista** — 16/12/2026

O prestador de serviços deve conseguir montar um orçamento sem internet, consultar os valores que confirmou e entregar o documento ao cliente. O painel reúne os orçamentos manuais e inteligentes do dispositivo. Esta entrega complementa a [especificação 001](../001-orcamento-inteligente/spec.md), especialmente RF-012.

## Clarifications

### Session 2026-12-13

Decisões de compatibilidade com a 001 e critérios de apresentação definidos na revisão documental, sem perguntas ao usuário.

- O fluxo manual compartilha as regras de revisão, cálculo e confirmação da 001. A cópia do serviço é capturada na seleção, antes da confirmação.
- A origem identifica o fluxo do orçamento. As origens dos itens consolidados preservam a composição desses itens e não classificam o orçamento.
- O identificador existente vincula confirmação, histórico e PDF. O painel conta cada confirmação uma vez.
- A emissão local e a escolha do destino são ações separadas. Fechar o seletor não comprova entrega.

## Cenários de usuário e testes

### História 1 — Criar e confirmar um orçamento manual (P1)

Como prestador, quero selecionar serviços e revisar o preço final mesmo quando a IA estiver indisponível. Esse fluxo permite concluir o atendimento sem rede.

**Teste independente** — Com três serviços cadastrados, desligar a rede, montar o exemplo de CS-001, confirmar e reabrir o aplicativo.

1. **Dado** um catálogo vazio, **quando** eu iniciar um orçamento manual, **então** verei como cadastrar um serviço e poderei retornar à criação sem salvar um orçamento vazio.
2. **Dados** vários serviços, **quando** incluir, repetir, remover ou alterar a quantidade de um item, **então** verei unidade, preço unitário, subtotal e total atualizados. Cada inclusão mantém sua própria linha. A unidade vem do serviço e a quantidade inicial é 1, editável antes da confirmação.
3. **Dada** uma quantidade inválida, **quando** eu revisar, **então** verei a causa no item e apenas a soma parcial dos válidos. Corrigir ou remover a pendência libera a confirmação se restar ao menos um item válido.
4. **Dada** uma revisão válida, **quando** eu cancelar a confirmação, **então** continuarei editando. Ao confirmar explicitamente, receberei a identificação do orçamento salvo e acesso ao detalhe. Toques repetidos geram um único registro.
5. **Dado** um serviço selecionado a R$ 100,00, **quando** seu preço passar a R$ 120,00 e eu alterar a quantidade para 2, **então** o subtotal continuará em R$ 200,00. Se eu remover e reincluir o serviço com quantidade 2, verei R$ 240,00. Um serviço excluído permanece no item já selecionado e fica indisponível para nova inclusão.

### História 2 — Localizar e conferir um orçamento (P1)

Como prestador, quero recuperar a proposta original para responder ao cliente mesmo após reajustes no catálogo.

**Teste independente** — Usar registros confirmados de ambas as origens e datas distintas, inclusive um orçamento da versão 001. Alterar o catálogo antes da consulta.

1. **Dado** o histórico, **quando** eu combinar pesquisa, origem e período, **então** verei apenas os registros que satisfazem todos os critérios. Sem resultados, poderei limpar os filtros em uma ação.
2. **Dado** um serviço alterado ou excluído, **quando** eu pesquisar pelo nome original e abrir o orçamento, **então** verei os dados capturados na seleção e preservados na confirmação. Voltar preserva a consulta.
3. **Dada** uma instalação da versão 001, **quando** eu abrir a nova versão duas vezes, **então** os orçamentos anteriores continuarão disponíveis uma única vez, com a origem definida em RF-006.

### História 3 — Emitir e compartilhar o PDF (P1)

Como prestador, quero entregar ao cliente uma cópia legível do orçamento confirmado sem redigitar valores.

**Teste independente** — Abrir um orçamento confirmado de cada origem, emitir o PDF, inspecionar o arquivo e abrir o compartilhamento nativo em Android e iOS.

1. **Dado** um orçamento confirmado, **quando** eu gerar o PDF, **então** poderei abrir o documento e conferir identificação, datas, itens e total com o detalhe.
2. **Dado** um documento com várias páginas, **quando** eu o abrir, **então** lerei todos os itens na ordem original, com cabeçalhos de coluna repetidos e um único total geral ao final.
3. **Dado** um PDF válido, **quando** eu tocar em compartilhar, **então** o sistema apresentará os destinos disponíveis para aquele arquivo. Cancelar retorna ao detalhe sem alterar o orçamento ou alegar envio.
4. **Dada** uma falha de geração ou indisponibilidade do compartilhamento, **quando** eu tentar a ação, **então** verei uma mensagem e poderei tentar novamente, sem compartilhar arquivo incompleto ou de outro orçamento.

### História 4 — Acompanhar o trabalho no painel inicial (P2)

Como prestador, quero consultar o volume e o valor dos orçamentos e retomar os mais recentes. O painel depende dos registros das histórias anteriores e integra a entrega do MVP.

**Teste independente** — Abrir o painel sem dados e depois com seis confirmações de ambas as origens, uma proposta em revisão e três serviços cadastrados.

1. **Sem registros**, ao abrir o painel, verei indicadores zerados, orientação para começar e atalhos utilizáveis.
2. **Com registros**, ao voltar ao painel, verei as seis confirmações, a soma dos respectivos totais, três serviços e os cinco orçamentos mais recentes. A proposta em revisão fica fora dos indicadores.
3. **Ao tocar** em um registro recente, verei o mesmo detalhe do histórico. Ao cadastrar outro serviço, o contador passará para quatro sem alterar os valores confirmados.

### Casos de borda

- Se a atualização do banco local falhar, preservar integralmente o estado anterior, informar que os dados não puderam ser abertos e permitir nova tentativa. Não recriar o banco vazio nem apresentar uma atualização parcial.
- Se o orçamento solicitado não estiver disponível, informar a ausência, oferecer retorno à tela de origem e impedir a emissão ou o compartilhamento de outro registro em seu lugar.
- Se não houver visualizador de PDF, explicar a limitação e manter o compartilhamento disponível quando suportado. Se o seletor não puder abrir, manter o detalhe e permitir repetir a ação. Sem confirmação do resultado pelo sistema, retornar ao detalhe em estado neutro.

- Sair da criação com alterações exige escolher entre continuar e descartar. Falha ao salvar mantém a revisão e permite repetir a tentativa sem gravação parcial ou duplicada.
- Serviço gratuito explícito pode gerar total zero e conta como orçamento confirmado. Preço ausente, zero indevido, fração proibida, quantidade não positiva ou fora do limite impedem confirmar.
- Se a soma do painel ultrapassar o limite monetário suportado, informar que o valor está fora do limite e manter contagens e histórico acessíveis. Nunca arredondar para caber.
- Período invertido exige correção. Distinguir histórico vazio, pesquisa sem resultados e falha de leitura. Em falha, oferecer nova tentativa sem apresentar zeros como dados reais.
- Nomes extensos, acentos, m², símbolos como & e < e valores altos devem permanecer legíveis e literais no documento. Um arquivo temporário indisponível pode ser gerado de novo a partir da confirmação.

## Requisitos

### Requisitos funcionais

- **RF-001** — Oferecer criação manual a partir do painel e acesso ao cadastro quando o catálogo estiver vazio. Permitir selecionar vários serviços, inclusive repetidos, editar quantidades e remover itens antes da confirmação.
- **RF-002** — Reutilizar o catálogo local e o mesmo domínio de revisão, cálculo e confirmação da 001 (RF-003, RF-004, RF-011, RF-012 e RF-018). Aceitar ponto ou vírgula decimal na entrada, aplicar os mesmos limites de quantidade e precisão e respeitar a permissão de frações do serviço. Capturar os dados vigentes ao selecionar ou reincluir. Preservá-los ao editar quantidades. Bloquear preço livre e conversão automática de unidade. Arredondar meio centavo para cima por item e somar os subtotais em centavos.
- **RF-003** — Exibir revisão com itens, pendências e total ou parcial. Exigir ao menos um item, ausência de erros e confirmação humana explícita do total. Permitir corrigir, cancelar e descartar conforme os casos de borda.
- **RF-004** — Salvar localmente a confirmação completa uma única vez, incluindo identificador único estável, origem, instante de confirmação, itens ordenados e total. Exibir sucesso somente após gravação integral. Preservar o orçamento ao reiniciar. Repetir a mesma confirmação sem alterações reutiliza sua identificação. Duas criações independentes com itens iguais têm identificadores distintos. Usar o identificador existente, completo no detalhe e no PDF, sem numeração paralela.
- **RF-005** — Listar somente confirmações, da mais recente à mais antiga, com desempate pelo identificador completo em ordem textual crescente quando os instantes de confirmação coincidirem. Comparar o instante completo antes de formatar a hora para exibição. Mostrar identificação, data e hora local, origem e total. O detalhe somente para leitura apresenta também cada nome, quantidade, unidade, preço unitário e subtotal originais.
- **RF-006** — Registrar em cada nova confirmação a origem “Manual” ou “Inteligente” pelo fluxo de criação, sem inferi-la de texto, candidatos ou itens. Uma proposta inteligente corrigida manualmente continua inteligente. Classificar os registros da versão 001 como inteligentes, sem mudar identificadores, datas, ordem, valores ou dados capturados. Manter o catálogo intacto. Aplicar essa atribuição somente aos registros legados sem origem. Reabrir a base atualizada preserva também as novas origens manuais.
- **RF-007** — Pesquisar por parte do identificador ou do nome salvo de qualquer serviço, ignorando maiúsculas e acentos. Combinar com origem (todas, manual ou inteligente) e datas inicial e final opcionais, inclusivas, pelo dia local da confirmação. Ignorar espaços nas extremidades da consulta. Texto vazio não restringe os resultados. Tratar a busca como trecho literal e mostrar cada orçamento uma vez, mesmo com vários itens correspondentes. Com apenas uma data, limitar apenas aquele extremo. Permitir limpar tudo e manter filtros e posição ao voltar do detalhe.
- **RF-008** — Exibir no painel OrçaFácil AI a quantidade e a soma de todos os orçamentos confirmados no dispositivo, a quantidade atual de serviços e até cinco confirmações na ordem de RF-005. Somar em centavos os totais gravados, uma vez por identificador, incluindo ambas as origens. Rotular como “Valor orçado”. Reemissões, compartilhamentos e alterações de catálogo não afetam a quantidade nem o valor dos orçamentos. Atualizar ao retornar, independentemente dos filtros do histórico.
- **RF-009** — Disponibilizar em um toque no painel os atalhos para orçamento manual, orçamento inteligente, catálogo e histórico. Abrir o detalhe pelos recentes. Voltar pelo cabeçalho, gesto do iOS ou comando do Android deve retornar à tela de origem com a mesma proteção de descarte. Durante leitura, gravação ou emissão, indicar a operação em andamento e impedir acionamentos duplicados. Exibir estado vazio apenas após leitura bem-sucedida. Em erro, informar qual ação falhou e como repetir sem perder entradas ou filtros.
- **RF-010** — Permitir gerar e abrir PDF somente de orçamento confirmado, a partir do detalhe. Incluir marca OrçaFácil AI, identificador, data de confirmação, data local de emissão, tabela de serviços com quantidade, unidade, valor unitário e subtotal, e total geral destacado. Usar A4 em retrato e a formatação de RF-012. Alinhar valores à direita, quebrar nomes longos dentro da coluna e manter cada item com seus valores na mesma página. Repetir o identificador e os títulos das colunas e numerar as páginas em sequência. Reservar espaço para o total junto ao último item. Reemitir mantém o identificador e os dados confirmados.
- **RF-011** — Compartilhar o PDF do orçamento aberto somente por ação explícita, usando a seleção nativa de destino. Se o arquivo não existir mais, regenerá-lo a partir do mesmo registro antes de abrir o seletor. Em falha, interromper a operação e oferecer nova tentativa. Cancelar a escolha é uma saída normal. Não enviar automaticamente, registrar entrega presumida ou incluir solicitação original, contexto interno, candidatos ou dados técnicos no arquivo.
- **RF-012** — Aplicar nos fluxos do MVP componentes reutilizáveis, ícones Lucide com significado acessível e a paleta abaixo. Usar português brasileiro, datas DD/MM/AAAA, hora de 24 horas, reais com duas casas e vírgula decimal nas quantidades, preservando a precisão confirmada.
- **RF-013** — Atender à acessibilidade da 001, RF-019. Nomear ações e estados, anunciar carregamento e erros, conduzir o foco à revisão ou ao erro e complementar cores com texto. Ao voltar do detalhe, devolver o foco ao orçamento de origem quando disponível. Ao fechar o seletor, devolver o foco à ação de compartilhar. Garantir contraste mínimo de 4,5:1 em texto normal e 3:1 em texto grande e indicadores essenciais. Manter alvos de 48 dp no Android e 44 pt no iOS. Adaptar telas estreitas e largas sem ocultar ações ou valores com fonte a 200%.
- **RF-014** — Permitir uso local do painel, criação manual, histórico e emissão sem internet ou IA. A abertura do seletor de compartilhamento independe do Gemini. A entrega pelo destino escolhido pode exigir rede. Preservar integralmente a revisão humana, privacidade, contratos e guardrails da 001.

| Papel visual | Cor | Uso previsto |
|---|---|---|
| Primary | `#2563EB` | Ações principais e destaques |
| Secondary | `#0F172A` | Títulos e conteúdo principal |
| Success | `#16A34A` | Indicador de sucesso acompanhado de texto legível |
| Background | `#F8FAFC` | Fundo das telas |
| Surface | `#FFFFFF` | Cartões e áreas de leitura |
| Muted | `#64748B` | Informação auxiliar em superfície com contraste suficiente |

### Entidades principais

- **Orçamento confirmado** — Registro imutável com uma origem, uma confirmação, um ou mais itens e um total. Uma reemissão não cria outro orçamento.
- **Item confirmado** — Posição, quantidade, subtotal e cópia imutável do serviço (identificador, nome, descrição, unidade, permissão de frações, gratuidade e preço unitário em centavos) no momento da associação, conforme o [modelo da 001](../001-orcamento-inteligente/data-model.md). O catálogo atual não substitui essa cópia.
- **Documento PDF** — Representação de uma confirmação em uma data de emissão. Painel, histórico e documento consultam a mesma confirmação.

## Critérios de sucesso

### Resultados mensuráveis

- **CS-001** — Sem rede, confirmar 2,5 m² de pintura a R$ 25,00, 3 tomadas a R$ 45,00 e 10 m² de piso a R$ 65,00. Após reiniciar, localizar exatamente um novo orçamento manual com subtotais de R$ 62,50, R$ 135,00 e R$ 650,00 e total de R$ 847,50.
- **CS-002** — Duas linhas de 0,5 unidade fracionável a R$ 10,01 cada resultam em R$ 5,01 por linha e R$ 10,02 no total. Nenhum caso inválido, cancelado ou descartado cria confirmação. Uma tentativa repetida após falha salva uma única vez.
- **CS-003** — Com um orçamento inteligente anterior e um manual de R$ 847,50 cada, o painel apresenta 2 e R$ 1.695,00. Após alterar e excluir serviços, 100% dos itens e totais permanecem iguais no histórico, detalhe e PDF. Reabrir duas vezes, reemitir um PDF e conferir que os dois identificadores, as origens e os indicadores permanecem iguais. Conferir também a ordenação e o limite de cinco recentes da história 4.
- **CS-004** — Em uma amostra com nomes acentuados, datas nos dois limites e ambas as origens, a busca individual e combinada retorna exatamente os registros esperados, sem duplicatas. Incluir dois registros no mesmo instante, um com dois itens correspondentes, e verificar o desempate de RF-005. Testar cada limite de data isolado e um período invertido. Limpar recupera a lista completa.
- **CS-005** — Em Android e iOS, conferir um PDF de cada origem e pelo menos um com várias páginas. Todos os itens e valores devem coincidir com o detalhe, sem cortes. Verificar sequência das páginas, identificadores, cabeçalhos, um único total e reemissão em outro dia com nova data de emissão e confirmação inalterada. Abrir o seletor, testar cancelamento e verificar o arquivo recebido em um destino de teste disponível em cada plataforma.
- **CS-006** — Em cada plataforma, concluir os quatro roteiros com TalkBack ou VoiceOver, verificar fonte a 200% em tela estreita e ampla e confirmar que nenhuma ação essencial fica inacessível. O participante deve conseguir identificar a origem, explicar o total e distinguir uma pendência de uma confirmação sem depender da cor.
- **CS-007** — Com a IA indisponível, concluir os fluxos locais de RF-014 sem solicitar credenciais. Simular falha de atualização da base anterior, leitura, gravação, geração e abertura do seletor. Verificar mensagem, nova tentativa e ausência de duplicação ou perda. Excluir o arquivo temporário e conferir que a próxima ação de compartilhar usa o mesmo orçamento.

## Premissas e dependências

- O MVP atende um prestador por dispositivo. Os indicadores abrangem todo o histórico local. Cinco recentes e pesquisa por serviço ou identificador são escolhas de escopo para a demonstração.
- A versão 001 oferece apenas criação inteligente e seu banco SQLite na versão 1 não registra a origem do orçamento. Essa é a base para classificar os registros anteriores. A data de emissão corresponde à geração de cada PDF, inclusive em reemissões posteriores.
- A [constituição](../../.specify/memory/constitution.md) e o [AGENTS.md](../../AGENTS.md) regem o planejamento. São restrições já definidas o reaproveitamento do SQLite e do domínio financeiro da 001, sem duplicar regras, a navegação com Expo Router, a emissão com `expo-print` e o compartilhamento com `expo-sharing`.
- Preservar os testes existentes. Prever testes automatizados das regras e da compatibilidade com registros anteriores, validação local com dados sintéticos e ensaios nas duas plataformas. Registrar evidências antes de concluir tarefas. A calibração e os ensaios reais da 001 seguem separados.
- Para 16/12/2026, priorizar o percurso de criação, consulta, emissão e compartilhamento e integrá-lo ao painel. Identidade visual e acessibilidade se aplicam a todas as histórias. Ficam fora autenticação, sincronização, novos servidores, cadastro de clientes, edição ou exclusão de confirmados, assinatura, pagamentos e personalização de modelos de PDF.
