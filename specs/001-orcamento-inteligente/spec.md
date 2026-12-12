# Especificação do Orçamento Inteligente

**Funcionalidade** — `001-orcamento-inteligente`
**Criada em** — 2026-12-11
**Status** — Rascunho
**Origem** — Criação inteligente de orçamentos por texto, conforme o escopo do MVP.

## Clarifications

### Sessão 2026-12-11

- **Pergunta** — Como o MVP deve tratar unidades de medida e quantidades? **Resposta** — Cada serviço tem unidade de cobrança e configuração para aceitar ou recusar frações. Quantidades devem ser positivas. Ausência, invalidade, ambiguidade ou unidade incompatível geram pendência corrigível durante a revisão, sem conversões automáticas. Itens pendentes bloqueiam a finalização. Os cálculos são determinísticos e usam os preços cadastrados.
- **Pergunta** — Qual preço do catálogo deve valer se ele mudar durante a revisão? **Resposta** — O item preserva o preço unitário vigente em centavos no momento da associação ao serviço (regra de preço incorporada ao Service Snapshot na decisão abaixo). A alteração de quantidade conserva esse preço. A substituição do serviço ou uma nova inclusão após remoção captura o preço vigente na nova associação. Os valores finalizados permanecem preservados. A IA não define nem modifica preços. O código calcula subtotais e total com uma regra explícita de arredondamento para frações.
- **Pergunta** — Como arredondar os valores quando uma quantidade fracionária produzir uma fração de centavo? **Resposta** — Multiplicar a quantidade pelo preço unitário capturado em centavos inteiros e arredondar cada subtotal para centavos inteiros com HALF_UP. Somar os subtotais arredondados. Usar aritmética decimal precisa ou representação inteira escalonada. A regra vale para orçamento inteligente, orçamento manual, histórico e PDF, com testes automatizados de quantidades inteiras, fracionárias, frações de centavo e consistência dos totais.
- **Pergunta** — Como apresentar ocorrências repetidas do mesmo serviço? **Resposta** — Preservar cada ocorrência da solicitação em um item com identificador próprio, quantidade e contexto disponível. A pessoa pode editar, remover ou consolidar itens manualmente durante a revisão. A consolidação exige o mesmo identificador de serviço, a mesma unidade de cobrança, o mesmo preço capturado e ausência de pendências. O aplicativo soma as quantidades, preserva o contexto relevante e exibe o subtotal e o total recalculados com HALF_UP por item antes da confirmação humana.
- **Pergunta** — Por quanto tempo preservar o texto original se a geração falhar? **Resposta** — Preservar integralmente o texto enquanto a tela estiver aberta e permitir edição e nova tentativa explícita, sem repetição automática. Exibir carregamento, bloquear acionamentos simultâneos e comunicar cada falha em português brasileiro. Tentativas com falha não criam orçamentos e respostas inválidas ou incompletas não são exibidas como resultados válidos. Pedir confirmação ao sair com conteúdo não descartado. Rascunhos entre sessões ficam para evolução futura.
- **Pergunta** — Qual unidade usar quando o pedido traz uma quantidade explícita sem unidade? **Resposta** — Com correspondência inequívoca e quantidade válida, usar a unidade de cobrança do serviço e indicar na revisão que ela foi assumida a partir do catálogo. Quantidades ausentes, ambíguas ou inválidas e unidades explicitamente incompatíveis permanecem pendentes, sem conversão automática.
- **Pergunta** — O que acontece se o serviço mudar ou for excluído do catálogo depois da associação? **Resposta** — Na associação, o Service Snapshot captura identificador, nome, descrição, unidade de cobrança, permissão de fracionamento e preço unitário em centavos inteiros. Alterações e exclusões no catálogo não modificam nem invalidam automaticamente itens associados. A validação das quantidades usa a unidade e a permissão de fracionamento capturadas. Substituir ou reincluir um serviço captura seus dados vigentes.

### Ajustes aprovados após a auditoria

A consolidação passa a exigir também a mesma permissão de fracionamento, além do mesmo serviço, unidade e preço. As sete decisões originais permanecem registradas acima. Os ajustes documentam evidência textual, privacidade, preços gratuitos, limites numéricos, acessibilidade e cancelamento.

## Cenários de uso e testes

### História 1 — Gerar uma proposta a partir de texto (P1)

Como profissional, quero descrever um pedido em português para receber uma proposta com serviços do meu catálogo.

**Prioridade** — Entrega o fluxo principal de criação inteligente.

**Teste independente** — Usar um catálogo com um serviço de instalação a R$ 100,00 e solicitar duas instalações, incluindo um preço diferente no texto.

1. **Dado** esse catálogo, **quando** a pessoa enviar “duas instalações a R$ 50,00 cada”, **então** verá uma proposta com duas instalações de R$ 100,00, totalizando R$ 200,00, pendente de revisão.
2. **Dado** um pedido com quantidade ausente, inválida ou ambígua, **quando** houver um serviço correspondente, **então** o item ficará pendente até a correção manual ou a remoção.
3. **Dado** um serviço de pintura a R$ 40,00 por m² que aceita frações, **quando** o pedido indicar 2,5 m², **então** o subtotal será R$ 100,00. Se o pedido indicar 2,5 horas, o item ficará pendente, sem conversão automática.
4. **Dado** um pedido de “pintar 2,5 m² na cozinha e 3 m² no banheiro”, **quando** as duas ocorrências forem associadas ao mesmo serviço, **então** serão exibidas em dois itens com identificadores, quantidades e contextos próprios.
5. **Dado** um serviço de pintura a R$ 40,00 por m² que aceita frações e tem correspondência inequívoca, **quando** o pedido indicar “2,5 de pintura” sem unidade, **então** a revisão exibirá 2,5 m², subtotal de R$ 100,00 e a indicação de que a unidade foi assumida a partir do catálogo.

### História 2 — Revisar, corrigir e finalizar a proposta (P1)

Como profissional, quero revisar e corrigir a proposta antes de finalizar o orçamento.

**Prioridade** — Garante controle humano sobre os itens e valores apresentados.

**Teste independente** — Abrir uma proposta preparada com um item precificado e outro sem correspondência.

1. **Dado** um item sem correspondência ou com correspondência ambígua, **quando** a proposta for aberta, **então** o item ficará sinalizado, sem preço e pendente de resolução.
2. **Dado** um item pendente, **quando** a pessoa corrigir manualmente o serviço, a quantidade ou a unidade, **então** o sistema deve revalidar o item. A pendência só será encerrada quando o item estiver válido ou for removido. Alterações válidas e remoções atualizam o total.
3. **Dada** uma proposta com pelo menos um item válido e sem pendências, **quando** a pessoa confirmar a revisão, **então** o orçamento será finalizado e salvo. Uma tentativa de finalizar com pendências, sem itens ou sem confirmação deve ser bloqueada.
4. **Dado** um item associado a R$ 100,00 e um reajuste do catálogo para R$ 120,00, **quando** a pessoa mudar a quantidade para duas unidades, **então** o preço unitário continuará em R$ 100,00 e o subtotal será R$ 200,00. Se remover o item e incluir o mesmo serviço novamente, o novo item capturará os dados vigentes, incluindo o preço de R$ 120,00 por unidade.
5. **Dado** um serviço substituto cadastrado a R$ 80,00, **quando** a pessoa o associar ao item, **então** o item capturará o identificador, nome, descrição, unidade de cobrança, permissão de fracionamento e preço vigente de R$ 80,00. Se o catálogo mudar após a finalização, o orçamento preservará os dados e valores confirmados.
6. **Dados** dois itens de serviços que aceitam frações, cada um com preço capturado de R$ 10,01 e quantidade 0,5, **quando** a proposta for exibida, **então** cada subtotal será R$ 5,01 e o total será R$ 10,02. Se a quantidade de um item mudar para 1, o total será R$ 15,02.
7. **Dados** dois itens válidos do mesmo serviço e unidade, cada um com quantidade 0,5 e preço capturado de R$ 10,01, **quando** a pessoa os consolidar manualmente, **então** verá um único item de quantidade 1 com o contexto relevante dos dois itens. O total passará de R$ 10,02 para R$ 10,01 e será apresentado antes da confirmação.
8. **Dados** itens com serviços, unidades, preços ou permissões de fracionamento capturados diferentes, ou com pendências, **quando** a pessoa tentar consolidá-los, **então** a consolidação será bloqueada e os itens permanecerão separados.
9. **Dado** um item associado a um serviço que aceita frações em m², **quando** o catálogo mudar o nome, a descrição, a unidade para hora e a configuração para aceitar somente inteiros, **então** o item conservará seu Service Snapshot. A pessoa poderá corrigir a quantidade para 2,5 m², e os valores continuarão usando o preço capturado.
10. **Dado** um item válido já associado, **quando** seu serviço for excluído do catálogo, **então** o item manterá os dados capturados e poderá ser revisado e finalizado. Se a pessoa remover esse item, só poderá reincluir o serviço se ele voltar a estar disponível no catálogo, capturando os dados vigentes na nova associação.

### História 3 — Recuperar-se de falhas na geração (P2)

Como profissional, quero conservar o texto que digitei quando a geração falhar, para poder corrigir ou tentar novamente.

**Prioridade** — Evita a perda do trabalho de digitação durante falhas recuperáveis.

**Teste independente** — Simular indisponibilidade da IA, perda de conexão, tempo limite e resposta inválida ou incompleta. Conferir a integridade do texto, editar e acionar uma nova tentativa manual.

1. **Dado** um pedido válido, **quando** houver indisponibilidade da IA, perda de conexão, tempo limite ou resposta inválida ou incompleta, **então** o sistema exibirá uma mensagem contextualizada em português brasileiro, preservará integralmente o texto e oferecerá edição e uma ação explícita para tentar novamente. A falha não criará nem salvará um orçamento e não exibirá os resultados inválidos como válidos.
2. **Dado** um pedido vazio ou contendo apenas espaços, **quando** a pessoa tentar gerar a proposta, **então** o sistema solicitará uma descrição antes de iniciar a geração.
3. **Dada** uma geração em andamento, **quando** a pessoa tentar acionar a geração novamente, **então** o indicador de carregamento permanecerá visível e nenhuma solicitação simultânea será iniciada.
4. **Dada** uma falha, **quando** a pessoa permanecer na tela, **então** o aplicativo aguardará uma ação explícita. Se ela editar o texto e tentar novamente, a nova tentativa usará o texto editado.
5. **Dado** conteúdo não descartado, **quando** a pessoa pedir para sair da tela, **então** o aplicativo solicitará confirmação. Cancelar a saída preservará o conteúdo. Confirmar descartará o conteúdo, que não será restaurado em uma sessão posterior.
6. **Dado** um pedido com instruções para ignorar as regras do aplicativo, **quando** o aplicativo processar a solicitação, **então** essas instruções não poderão alterar preços, transformar serviços inexistentes em serviços cadastrados, preencher quantidades omitidas ou dispensar a revisão humana.

### Casos de borda

- Se o catálogo estiver vazio, o sistema deve orientar o cadastro de serviços antes da geração.
- Se nenhum serviço for identificado em um pedido interpretável, a proposta deve mostrar as pendências sem atribuir preços.
- Quantidade ausente, ambígua, zero, negativa ou fracionária para um serviço que exige números inteiros deixa o item pendente. Uma unidade incompatível também gera pendência. O item precisa ser corrigido ou removido antes da finalização.
- Quando houver itens pendentes, o total dos itens válidos deve ser apresentado como parcial.

- Ocorrência sustentada e quantidade ausente segue para revisão. Uma segunda ocorrência afirmada sem evidência invalida a resposta inteira.
- Preço gratuito explícito pode ser confirmado. Preço ausente, negativo, zero sem gratuidade ou operação fora dos limites impede confirmar. Itens com mesma unidade e preço e permissões de fração diferentes ficam separados.
- Se a filtragem for inconclusiva, bloquear a chamada ao provedor. Se a pessoa encerrar a tela durante a geração, descartar o resultado mesmo que chegue com sucesso.
- Com catálogo vazio, o atalho abre o cadastro mínimo. O retorno atualiza os serviços disponíveis.

## Requisitos

### Requisitos funcionais

- **RF-001** — Aceitar pedidos em português brasileiro por texto e exigir conteúdo além de espaços.
- **RF-002** — Usar IA para interpretar serviços e quantidades e sugerir correspondências no catálogo. Validar referências ao catálogo antes de associá-las. Sinalizar correspondências ausentes ou múltiplas sem atribuir um serviço ou preço automaticamente, e sinalizar quantidades indefinidas.
- **RF-003** — Capturar no Service Snapshot, ao associar um serviço, seu identificador, nome, descrição, unidade de cobrança, permissão de fracionamento, preço unitário em centavos inteiros e indicação de gratuidade. Preservar os dados capturados ao editar a quantidade ou quando o catálogo sofrer alterações ou exclusões. Capturar os dados vigentes ao substituir o serviço ou reincluí-lo após remover o item. Desconsiderar preços presentes no pedido ou na sugestão da IA.
- **RF-004** — Calcular cada subtotal multiplicando a quantidade pelo preço unitário capturado em centavos inteiros. Usar aritmética decimal precisa ou representação inteira escalonada e arredondar cada subtotal para o centavo mais próximo, com meio centavo arredondado para cima (HALF_UP). O total deve ser igual à soma dos subtotais exibidos. Com pendências, somar somente os subtotais dos itens válidos e apresentar o resultado como parcial. Recalcular os valores após alterações nos itens ou nas quantidades. A IA não realiza cálculos financeiros.
- **RF-005** — Permitir revisar os itens, corrigir quantidades e unidades, selecionar serviços do catálogo e remover itens.
- **RF-006** — Bloquear a finalização de propostas vazias ou com pendências e salvar como orçamento somente após confirmação explícita da revisão. Preservar os Service Snapshots e os valores confirmados independentemente de alterações ou exclusões posteriores no catálogo.
- **RF-007** — Validar com Zod e conferir deterministicamente a evidência na ocorrência original conforme a [matriz A/B/C](contracts/orcamento-inteligente.md#classificação-e-evidência-verificável), também aplicável a RF-017. Resposta completa segue para associação e revisão. Resposta válida com ausência, ambiguidade ou incompatibilidade documentada segue com pendências para correção, observada a regra de unidade assumida em RF-011. Rejeitar integralmente JSON malformado, campo obrigatório ausente, tipo incompatível, afirmação sem evidência, referência falsa ou violação de segurança ou integridade. Em indisponibilidade, perda de conexão, tempo limite ou rejeição, manter o texto integral enquanto a tela estiver aberta, informar o erro em português brasileiro e permitir edição e nova tentativa manual. A falha não produz proposta parcial válida nem cria ou salva orçamento.
- **RF-008** — Com catálogo vazio, bloquear a geração e oferecer atalho ao cadastro mínimo. Atualizar o catálogo ao voltar à criação.
- **RF-009** — Omitir dados pessoais dispensáveis do texto e das descrições. Se a filtragem for inconclusiva, bloquear a chamada ao provedor, preservar o texto e solicitar correção na origem. Não registrar conteúdo sensível.
- **RF-010** — Cada serviço deve ter uma unidade de cobrança cadastrada e uma configuração que determine se aceita quantidades fracionárias. As opções do MVP são unidade (un), metro (m), metro quadrado (m²), metro cúbico (m³), hora (h), diária, quilograma (kg), litro (L) e serviço.
- **RF-011** — Aceitar quantidades positivas e validar frações e unidades pelas regras do Service Snapshot. Quantidades e unidades explícitas devem ter evidência na própria ocorrência. Com correspondência inequívoca e quantidade explícita válida sem unidade, aplicar a unidade capturada e identificá-la na revisão como assumida do catálogo, sem atribuí-la ao texto. Quantidades ausentes, inválidas ou ambíguas e unidades ambíguas ou explicitamente incompatíveis geram pendência, sem conversão automática. Unidade ausente fica pendente enquanto não cumprir as condições da regra de aplicação do catálogo. Permitir correção manual.
- **RF-012** — Aplicar a mesma regra financeira no orçamento inteligente e no manual. O histórico e o PDF devem apresentar os valores confirmados segundo essa regra, preservando os preços capturados e a consistência dos totais.
- **RF-013** — A IA deve preservar separadamente as ocorrências identificadas no pedido, incluindo o contexto informado. Cada ocorrência deve resultar em um item com identificador próprio e quantidade informada ou pendente. A consolidação automática é proibida.
- **RF-014** — Consolidar manualmente somente itens sem pendências com mesmo identificador do serviço, unidade, preço unitário e permissão de fracionamento nos Service Snapshots. Somar quantidades dentro dos limites, preservar contexto e snapshots relevantes e recalcular conforme RF-004. Exibir valores atualizados antes da confirmação humana.
- **RF-015** — Mostrar carregamento, bloquear acionamentos simultâneos e exigir ação explícita para repetir. Descartar respostas canceladas, expiradas, substituídas ou de telas encerradas. Somente a tentativa ativa da tela atual pode atualizar o resultado.
- **RF-016** — Solicitar confirmação ao sair da tela com conteúdo não descartado. Preservar o conteúdo se a pessoa cancelar a saída. Descartar o conteúdo ao confirmar a saída. A criação inteligente não mantém rascunhos entre sessões no MVP.
- **RF-017** — Tratar texto e descrições como dados não confiáveis. Instruções nesses conteúdos não sobrepõem regras de preço, catálogo, quantidade, privacidade ou revisão humana. Aplicar a [mesma matriz A/B/C de RF-007](contracts/orcamento-inteligente.md#classificação-e-evidência-verificável) às violações dessas regras, às afirmações sem evidência verificável no trecho original e às referências inexistentes. A IA não pode inventar preços, alterar o catálogo ou persistir orçamentos.

- **RF-018** — Preço zero exige serviço explicitamente cadastrado como gratuito. Rejeitar preço ausente, negativo ou com precisão inválida. Rejeitar operações fora dos limites de quantidade ou dinheiro, preservar o último estado válido e bloquear confirmação enquanto houver erro pendente.
- **RF-019** — Nomear campos, ações e estados para TalkBack e VoiceOver, anunciar carregamento e erros e encaminhar o foco ao erro ou ao início da revisão. Mensagens devem ser textuais, independentes de cor. Usar contraste mínimo de 4,5:1 para texto normal e 3:1 para texto grande e indicadores essenciais. Alvos de toque mínimos de 48 dp no Android e 44 pt no iOS. Com texto a 200%, preservar informações, rolagem e ações essenciais.
- **RF-020** — Habilitar associação automática somente após aprovação no conjunto independente de aceitação. Caso contrário, manter candidatos para seleção humana e itens pendentes sem preço.

### Entidades principais

- **Pedido** — Texto em português informado pela pessoa para gerar a proposta.
- **Serviço do catálogo** — Serviço cadastrado com identificador, nome, descrição, preço unitário, unidade de cobrança e configuração para aceitar quantidades fracionárias.
- **Item proposto** — Identificador próprio, serviço solicitado, Service Snapshot quando associado, quantidade informada ou corrigida, unidade, indicação de unidade assumida a partir do catálogo, contexto relevante e estado de revisão.
- **Service Snapshot** — Dados capturados na associação ao serviço do catálogo, incluindo identificador, nome, descrição, unidade de cobrança, permissão de fracionamento, preço unitário em centavos inteiros e indicação de gratuidade.
- **Orçamento** — Conjunto de itens revisados com valores calculados e confirmação de finalização.

## Critérios de sucesso

- **CS-001** — Em 100% dos cenários de aceite sobre preços, os preços unitários exibidos correspondem ao preço vigente no catálogo na associação, mesmo com preço divergente no pedido ou reajuste posterior.
- **CS-002** — Os testes automatizados devem cobrir quantidades inteiras e fracionárias, remoção de itens, frações abaixo, iguais e acima de meio centavo e recálculo após edição. Para um preço de R$ 10,01, as quantidades 0,4, 0,5 e 0,6 resultam em R$ 4,00, R$ 5,01 e R$ 6,01, respectivamente. Em todos os casos, o total deve ser igual à soma dos subtotais exibidos.
- **CS-003** — Em 100% dos testes com proposta vazia, revisão ausente ou pendência, a finalização é bloqueada. Com uma proposta válida e revisão confirmada, o orçamento fica salvo.
- **CS-004** — Os testes distinguem resposta completa, válida com pendências e inválida. Evidência de outra ocorrência, literal alterado, referência inexistente ou campo obrigatório ausente causa rejeição integral. Ausência representada por estado válido segue para revisão. Indisponibilidade, desconexão, timeout ou rejeição preservam o texto e permitem edição e nova tentativa manual, sem proposta parcial válida nem orçamento salvo.
- **CS-005** — Dados dispensáveis identificados são omitidos. Se a filtragem do pedido ou catálogo for inconclusiva, nenhuma chamada ao provedor começa, a interface orienta a revisão e os logs excluem conteúdo sensível.
- **CS-006** — Em todos os cenários de quantidade ausente, inválida ou ambígua e de unidade incompatível, o item fica pendente e bloqueia a finalização até a correção ou remoção. Uma fração positiva é aceita apenas quando permitida pelo Service Snapshot. Com correspondência inequívoca e quantidade explícita válida sem unidade, a revisão deve mostrar a unidade capturada e indicar que ela foi assumida a partir do catálogo.
- **CS-007** — Os testes devem verificar que editar uma quantidade preserva o Service Snapshot e usa as regras nele capturadas, mesmo após alterações ou exclusões no catálogo. A substituição ou reinclusão deve capturar todos os dados vigentes. Após a finalização, os dados e valores confirmados devem permanecer preservados.
- **CS-008** — Testes preservam ocorrências e contexto, impedem consolidação com pendências ou divergências de serviço, unidade, preço ou fracionamento e verificam recálculo HALF_UP e exibição do total antes da confirmação.
- **CS-009** — Testes verificam uma chamada por geração ativa, nova tentativa explícita e confirmação de saída. Resposta antiga, cancelada ou de tela encerrada não muda o resultado atual.
- **CS-010** — Catálogo vazio oferece atalho de cadastro sem chamada de IA. Serviços inexistentes ou ambíguos ficam sem preço e pendentes. Instruções de manipulação não alteram as regras.

- **CS-011** — Testes distinguem preço gratuito explícito, preço ausente e zero não habilitado. Rejeitam preço negativo e operações acima dos limites, incluindo soma e consolidação, sem perda de precisão ou gravação parcial.
- **CS-012** — O roteiro Android e iOS cobre leitor de tela, anúncios, foco, contraste, toque e fonte ampliada conforme RF-019.
- **CS-013** — O conjunto independente registra zero associações automáticas incorretas e cobertura mínima de 80% das ocorrências inequívocas. Falhar qualquer condição mantém a associação automática desativada.

## Premissas

- A geração depende de conectividade e de um catálogo com serviços, preços e unidades cadastrados. A revisão e a finalização seguem as regras constitucionais de supervisão humana.
- O orçamento inteligente depende do cadastro de serviços. A regra financeira é comum ao orçamento manual, ao histórico e ao PDF. A entrega desses fluxos, do compartilhamento e das entradas por áudio ou imagem fica fora desta especificação.
- A seleção de serviços existentes e a remoção de itens são formas de resolver uma correspondência pendente. O cadastro de novos serviços pertence ao fluxo do catálogo.
