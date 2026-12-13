# Modelo de dados e consultas

Fase 1 · [Plano](plan.md) · [Modelo da 001](../001-orcamento-inteligente/data-model.md) · [Migração atual](../../src/database/migrations.ts)

## Persistência no arquivo orcafacil.db

| Entidade | Dados e restrições |
|---|---|
| Serviço | `Servico.id` não vazio, `Servico.nome` de 1 a 100 caracteres após aparar, `Servico.descricao` até 300, `Servico.codigoUnidade` do catálogo, `Servico.aceitaFracoes` e `Servico.gratuito` booleanos, `Servico.precoCentavos` inteiro seguro não negativo e zero se e somente se gratuito. Reusar [schema vigente](../../src/domain/orcamento/catalogo.ts). |
| Orçamento | Tabela orcamentos. `Orcamento.id` textual, chave primária imutável. `Orcamento.confirmado_em` ISO UTC, `Orcamento.total_centavos` inteiro seguro não negativo igual à soma dos subtotais. Nova coluna `Orcamento.origem` TEXT NOT NULL DEFAULT 'inteligente' com CHECK para 'manual' ou 'inteligente'. |
| Item | Tabela itens_orcamento. `Item.orcamento_id` referencia o cabeçalho e forma a chave com `Item.id`. `Item.ordem` única por orçamento a partir de zero. `Item.quantidade` decimal positivo canônico em texto, `Item.subtotal_centavos` inteiro seguro não negativo. `Item.unidade_assumida` vale 0 ou 1, no manual vale 0. `Item.contexto` é texto opcional. `Item.origens` é uma lista JSON de contextos opcionais e snapshots consolidados da 001, distinta da origem do cabeçalho. Cada confirmação possui pelo menos um item. |
| Snapshot | Na linha do item, `Snapshot.servico_id`, `Snapshot.nome`, `Snapshot.descricao`, `Snapshot.unidade`, `Snapshot.aceita_fracoes`, `Snapshot.gratuito` e `Snapshot.preco_centavos` preservam os campos correspondentes do serviço e suas restrições, com booleanos gravados como 0 ou 1. Sem vínculo de exclusão com o catálogo. |

Revisão, filtros, indicadores e URI temporária não geram tabelas. Cada item repetido recebe ID próprio. A ordem parte de zero e segue a sequência revisada. No manual, contexto nulo, origens vazias e unidade do catálogo explicitada na tela. Não há unidade inferida de texto. Exibir “Unidade do catálogo” no manual.

## Migração incremental e transações

1. Em [connection.ts](../../src/database/connection.ts), conservar a abertura compartilhada para consultas. Para migração e confirmação usar adaptador de transação do projeto com uma conexão privada ao **mesmo arquivo** (`useNewConnection`), inclusive nos bancos temporários de teste. Habilitar e ler `PRAGMA foreign_keys` antes de BEGIN em cada conexão. Se o retorno não for 1, falhar com segurança.
2. Serializar as escritas de confirmação. Na conexão privada iniciar BEGIN IMMEDIATE, executar todas as operações pelo mesmo executor e finalizar com COMMIT. Em erro após início, ROLLBACK, propagar erro controlado e fechar a conexão privada em todos os caminhos. Não misturar chamadas da conexão de leitura. Adaptar a ponte host para o mesmo contrato, sem abrir outro banco em memória.
3. Ler `user_version` dentro da transação. Em 0 criar a estrutura v1 existente e continuar até v2 na mesma abertura. Em 1 aplicar apenas o incremento. Em 2 não repetir DDL. Rejeitar versão desconhecida, estrutura inconsistente ou mais nova sem recriar dados.
4. Na passagem 1 → 2 adicionar a coluna acima por ALTER TABLE. Todos os registros v1 passam a ser lidos como inteligentes. Criar índice sobre `confirmado_em DESC, id ASC`. Não regravar horários nem itens. Conferir existência da coluna, origens válidas, contagens antes/depois e `foreign_key_check` vazio. Definir `user_version = 2` por último e confirmar. Em falha de abertura, limpar a promessa de conexão para permitir nova tentativa.
5. Em novos registros, exigir origem explícita no tipo, no schema e na inserção. Confirmar cabeçalho e todos os itens juntos. Se o ID existir, comparar a confirmação persistida completa com a tentativa validada. Apenas igualdade admite sucesso idempotente. Divergência gera conflito, sem sobrescrita ou duplicação.

## Estados e validações

- Criação → revisão pendente ou válida → diálogo → gravação → confirmado. Cancelar volta à revisão. Descarte explícito encerra sem persistir. Uma falha conserva itens e tentativa para repetição. Alterar a proposta invalida a tentativa anterior. Confirmado é somente leitura.
- A revisão chama as funções da 001 para normalizar quantidade positiva com parte inteira até 999999999 e até seis casas decimais após remover zeros finais, validar frações, limites e gratuidade, calcular HALF_UP por item e somar subtotais em centavos. Não converter quantidade para ponto flutuante. Reutilizar o limite integral e de precisão de [quantidade.ts](../../src/domain/orcamento/quantidade.ts).
- Capturar ao selecionar, substituir ou reincluir após consultar o catálogo vigente. Se o serviço mudou desde a exibição, pedir nova seleção. Editar quantidade conserva o snapshot. Ler booleanos SQLite apenas de 0 ou 1, validar os campos persistidos e o JSON de origens com Zod. Dados inválidos geram erro de leitura, sem corrigir silenciosamente ou exportar valores divergentes.
- Documento ausente → gerando → disponível para abrir ou compartilhar. Falha permite repetir. Descarte pelo sistema torna o documento ausente. A confirmação permanece inalterada.

## Consultas parametrizadas

| Leitura | Estratégia |
|---|---|
| Histórico | Projetar ID, origem, instante e total. Combinar condições opcionais por AND. Ordenar por instante UTC completo decrescente e ID crescente. Usar a mesma chave temporal normalizada para comparar, ordenar e filtrar bases mistas com ou sem milissegundos, por exemplo `strftime('%Y-%m-%dT%H:%M:%fZ', confirmado_em)`, também no painel. Não alterar a data gravada. O índice de data bruta pode não atender à ordenação por expressão. Priorizar a ordem correta. |
| Datas | Validar data civil e intervalo antes da consulta. Converter início local inclusivo e meia-noite local do dia seguinte ao fim, exclusiva, para UTC com a mesma precisão. Construir o dia seguinte pelo calendário local, sem somar 24 horas fixas. Omitir limites ausentes. |
| Texto | Sem termo, ler apenas cabeçalhos. Com termo, obter também nomes dos itens históricos em uma consulta ordenada. Aplicar trim, NFD, remoção de marcas e minúsculas pt-BR a termo, ID e nomes. Usar inclusão literal, inclusive para % e _. Reter uma linha por ID se houver correspondência em qualquer campo, antes de limitar a exibição. |
| Detalhe | Buscar cabeçalho por ID e itens por orcamento_id ordenados por ordem. Ausência é distinta de erro. Sem JOIN com serviços atuais. Compartilhar essa leitura com o PDF. |
| Painel | Ler todos os cabeçalhos ordenados uma vez. Contar linhas, passar os totais inteiros ao `total()` do domínio e tomar os cinco primeiros. Consultar COUNT(*) de serviços separadamente. Não somar itens unidos ao cabeçalho. Em estouro, preservar contagens e recentes e exibir “Valor fora do limite”. |

Usar parâmetros vinculados para valores externos e apenas trechos fixos de SQL. Descartar respostas de consultas obsoletas quando o filtro mudar ou a tela perder foco. Não registrar conteúdo, HTML ou nomes em logs.
