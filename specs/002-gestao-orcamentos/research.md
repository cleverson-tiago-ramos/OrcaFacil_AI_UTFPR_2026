# Pesquisa técnica da gestão de orçamentos

13/12/2026 · Fase 0 · [Especificação](spec.md) · [Plano](plan.md)

Decisões para o MVP local, a partir da revisão do repositório e da documentação do [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/). São hipóteses de projeto a validar nos dispositivos.

## 1. Atualização do SQLite e integridade

**Decisão** — Manter o arquivo e as três tabelas da 001. Acrescentar uma coluna com domínio restrito, valor padrão para o legado e um índice para a ordem histórica. Abrir conexão dedicada à operação transacional, habilitar e verificar as chaves estrangeiras antes de iniciar a transação nessa conexão. Ver [modelo](data-model.md).

**Motivo** — O [Expo SQLite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) abre outra conexão em `withExclusiveTransactionAsync`. O código instalado em `node_modules/expo-sqlite/src/SQLiteDatabase.ts` inicia a transação antes de executar o callback. O [SQLite](https://www.sqlite.org/pragma.html#pragma_foreign_keys) não altera a imposição de chaves estrangeiras dentro de uma transação. A configuração atual de [migrations.ts](../../src/database/migrations.ts) não garante essa proteção em cada escrita.

**Alternativas** — Evitar reconstruir tabelas, manter outro banco ou usar a conexão compartilhada em transação que possa absorver escritas concorrentes. O [ADD COLUMN](https://www.sqlite.org/lang_altertable.html) atende ao legado com valor padrão constante. Rejeitar em teste a omissão de origem no caminho de gravação novo.

## 2. Reutilização financeira e identidade

**Decisão** — Reutilizar [revisao.ts](../../src/domain/orcamento/revisao.ts), [finalizar.ts](../../src/domain/orcamento/finalizar.ts), [financeiro.ts](../../src/domain/orcamento/financeiro.ts) e [id.ts](../../src/database/id.ts). Um item manual entra diretamente na revisão com quantidade 1. O fluxo define a origem. Identificador, instante e conteúdo ficam estáveis ao repetir uma gravação.

**Motivo** — A unidade vem do catálogo e a entrada manual não possui evidência textual. O ID gerado já é único sob a chave primária. A persistência atual ignora conflito de ID, portanto a gravação futura deve distinguir repetição idêntica de colisão com conteúdo diferente.

**Alternativas** — Não fabricar ocorrências de IA, introduzir numeração sequencial, inferir origem pelos itens ou recalcular documentos com o catálogo atualizado. Rejeitar preço livre e aritmética monetária em ponto flutuante.

## 3. Consulta local e painel

**Decisão** — Filtrar origem e intervalo no SQLite, normalizar texto em TypeScript e agrupar resultados por orçamento. Projetar cabeçalhos para os indicadores, somar pelo domínio e obter os cinco primeiros na mesma ordem do histórico.

**Motivo** — A [comparação textual padrão do SQLite](https://www.sqlite.org/lang_expr.html#like) não resolve toda a equivalência de acentos. A soma controlada evita estouro do agregado inteiro e arredondamento de valores convertidos para ponto flutuante. Os dados pertencem a um prestador no dispositivo.

**Alternativas** — Adiar FTS, colunas redundantes de busca e agregados materializados. Não limitar a pesquisa aos primeiros resultados. Se houver lentidão mensurada, processar lotes mantendo ordenação e busca globais antes de propor índices adicionais.

## 4. Emissão e visualização sem rede

**Decisão** — [Expo Print](https://docs.expo.dev/versions/v58.0.0/sdk/print/) com HTML completo e autocontido, blocos explícitos por página e dimensões A4. Usar [File.canPreview e File.preview](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/) para abrir o PDF local. O pacote `expo-file-system` está presente de forma transitiva. Declarar dependência direta com `npx expo install expo-file-system` somente na implementação e conferir o lockfile.

**Motivo** — O padrão de impressão é Carta. Margens variam conforme o motor Android. A contagem retornada não demonstra ausência de cortes. O iOS usa Quick Look e o Android depende de um visualizador instalado. Confirmar dimensões, paginação e legibilidade em arquivos reais nas duas plataformas logo no início.

**Alternativas** — Evitar conversor remoto, WebView adicional, fontes externas, imagens por caminho local e dependência exclusiva de repetição automática de cabeçalhos pelo CSS. Se a quebra divergir, ajustar margens e reduzir linhas por folha com a mesma estratégia de composição.

## 5. Compartilhamento e navegação

**Decisão** — [Expo Sharing](https://docs.expo.dev/versions/v58.0.0/sdk/sharing/) para arquivo local, com consulta de disponibilidade e retorno neutro. Usar a pilha existente do [Expo Router](https://docs.expo.dev/router/introduction/) e reutilizar proteção de saída e atualização ao receber foco.

**Motivo** — O retorno de `shareAsync` não comprova entrega nem distingue de forma portátil o cancelamento. Retornar ao detalhe e restaurar foco evita sucesso falso. O destino escolhido pode requerer rede, mas a aplicação não precisa dela para gerar, visualizar localmente ou invocar o seletor.

**Alternativas** — Evitar upload, marca de “enviado”, leitor de PDF próprio, segunda árvore de navegação e estado global adicional. Os detalhes da interação estão no [contrato interno](contracts/interfaces.md).
