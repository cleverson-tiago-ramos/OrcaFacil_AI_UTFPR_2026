# Histórico e detalhe · 13/12/2026

Etapa E no host, T023–T029. O comando `npm run validate` executou [filtros](../../tests/unit/filtros.test.ts), [histórico](../../tests/unit/historico.test.ts) e [integração](../../tests/unit/gestao-integrada.test.ts) com sucesso.

A busca tratou acentos, caixa e símbolos literais. A consulta combinou origem e limites de data local, ordenou os instantes UTC com desempate por ID e evitou duplicar cabeçalhos para itens repetidos. Foram 100 orçamentos de três itens em uma consulta por filtro.

Após a migração e a exclusão do catálogo, a busca por INSTALACAO com cada origem recuperou somente o ID correspondente em duas reaberturas. Os detalhes permaneceram iguais aos originais. Ver [lista](002/002-historico.png) e [detalhe após confirmar](002/ios-gerado.png).
