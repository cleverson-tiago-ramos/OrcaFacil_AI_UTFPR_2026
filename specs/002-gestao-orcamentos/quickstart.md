# Roteiro de validação da 002

[Plano](plan.md) · [Requisitos](spec.md) · [Contratos](contracts/interfaces.md) · [Guia do repositório](../../docs/desenvolvimento/validacao.md)

Este roteiro define resultados esperados para a implementação. A execução da suíte atual verifica a base da 001. Não comprova os módulos novos.

## Ambiente e comandos

Na raiz do projeto usar Node.js 24 e npm com os lockfiles. Em clone novo executar:

```sh
npm ci
npm --prefix backend ci
npm run validate
```

Na implementação, declarar a dependência direta de visualização indicada na [pesquisa](research.md) antes de validar o lockfile atualizado. Para diagnóstico isolado:

```sh
npm run lint
npm run typecheck
npm test
npm --prefix backend run lint
npm --prefix backend run typecheck
npm --prefix backend test
```

Para testar no runtime, iniciar Metro com `npm run ios` ou `npm run android` em ambiente compatível com SDK 58. Usar simulador/emulador ou dispositivo de teste, sem dados pessoais. Carregar o app antes de desligar a rede ou usar build local já instalado que incorpore o bundle. Manter o backend desligado nos testes locais. Para regressão inteligente iniciar apenas `npm --prefix backend run dev:mock` com cenário completa em terminal separado e conferir a URL do mock antes de gerar. Não executar scripts reais nem configurar chaves.

## Ensaios automatizados planejados

Usar `node:test` para domínio, projeções e gerador HTML puro. Rodar SQL com a ponte `tests/helpers/sqlite-host.ts` e testar arquivos temporários com nova conexão. Conectar novos ensaios de integração ao executor de `tests/unit/` ou à lista explícita de `npm test`. Reutilizar os cenários portáveis na rota de desenvolvimento `/__testes-sqlite` em bancos temporários isolados. Testar as fronteiras nativas com dublês e repetir com arquivos e seletores reais nas duas plataformas.

| Caso | Preparação e ação | Resultado exigido | Rastreio |
|---|---|---|---|
| A · Banco | Criar banco vazio e cópia sintética v1 congelada com serviço, confirmação, itens e origens. Atualizar cada base duas vezes, fechar e reabrir. Comparar projeções antigas campo a campo. Testar versão futura, falha antes do commit e item órfão. | v2 preserva IDs, datas, centavos, catálogo e JSON. Legado inteligente. Repetição preserva manual. FK ativa na conexão de escrita, nenhum órfão. Falha mantém v1 íntegra. Versão futura recusada sem alteração. | RF-004, RF-006, CS-003, CS-007 |
| B · Manual | Sem rede, partir do catálogo vazio, cadastrar pintura a R$ 25,00/m², tomada a R$ 45,00/un e piso a R$ 65,00/m². Selecionar 2,5, 3 e 10. Cancelar o diálogo, revisar e confirmar duas vezes rapidamente. Reiniciar. | Nenhuma linha antes do aceite. Um registro manual, três itens na ordem, subtotais R$ 62,50, R$ 135,00 e R$ 650,00, total R$ 847,50. | RF-001 a RF-004, CS-001 |
| C · Precisão | Repetir 0,5 de serviço fracionável de R$ 10,01 em duas linhas. Testar ponto e vírgula, gratuidade, zero inválido, fração proibida, quantidade vazia, negativa, excesso de precisão, subtotal e soma fora do limite. | R$ 5,01 por linha e R$ 10,02 no total. Gratuito válido. Demais erros bloqueiam, indicam causa e não permitem gravação parcial. | RF-002, RF-003, CS-002 |
| D · Snapshot | Selecionar a R$ 100,00, reajustar a R$ 120,00 e editar quantidade para 2. Remover e reincluir com 2. Excluir o serviço após confirmar. Simular falha no segundo item e repetir. | R$ 200,00 antes e R$ 240,00 após reinclusão. Histórico e PDF preservados. Rollback sem cabeçalho residual. Repetição igual idempotente, conteúdo diferente com mesmo ID recusado. | RF-002 a RF-006, CS-002, CS-003 |
| E · Histórico | Combinar “instalacao”, ID parcial, % literal, origem, datas isoladas, igualdade de dias, período invertido e dois nomes coincidentes no mesmo pedido. Incluir horários próximos à meia-noite local, empate e ISO com e sem milissegundos. | Um resultado por ID, instante completo decrescente e desempate por ID crescente. Validar extremos inclusivos, preservar posição e foco ao voltar, limpar em um toque e manter filtros ao voltar sem limpar. | RF-005 a RF-007, CS-004 |
| F · Painel | Combinar caso B e legado inteligente de mesmo total. Depois usar seis confirmações, três serviços e proposta pendente. Adicionar serviço, reemitir, filtrar histórico e simular estouro agregado. | Primeiro 2 e R$ 1.695,00. Depois 6 e cinco recentes, catálogo de 3 para 4. Sem dupla contagem. Estouro mantém contagens. Falha de leitura não exibe zero fictício. | RF-008, RF-009, CS-003, CS-007 |
| G · Documento | Gerar de ambas as origens, testar nome com acentos, m², aspas, & e tag de imagem fictícia. Variar volume até ultrapassar uma página, incluindo limite exato e última linha longa. Reemitir em outro dia. | HTML trata conteúdo como texto, sem recurso externo. PDF A4 retrato legível, identificação e cabeçalhos em cada página, sem cortes ou folha vazia. Total único com último item. Só a emissão muda. | RF-010, RF-012, CS-005 |
| H · Arquivo | Abrir offline, cancelar seletor, compartilhar para destino de teste local, remover cache e repetir. Simular ausência de visualizador, seletor indisponível, falha de geração, troca de detalhe e retorno tardio. | Destino recebe o PDF correto. Nenhum sucesso presumido, arquivo de outro ID ou dado interno. Falhas permitem recuperação e restauram foco. | RF-010, RF-011, RF-014, CS-005, CS-007 |
| I · Regressão | Repetir [roteiro da 001](../001-orcamento-inteligente/quickstart.md) apenas nas partes simuladas. Conferir catálogo, evidências, revisão, privacidade, descarte, erro, timeout e seleção manual de proposta inteligente. | Origem inteligente mesmo após correção. Guardrails e testes preservados. Fluxos locais independem da API. | RF-006, RF-014, CS-007 |

## Aceite por plataforma e documentação

Em Android com TalkBack e iOS com VoiceOver repetir A–H sem rede e as quatro histórias de usuário. Depois restabelecer apenas a conexão local com o mock para I. Em massa separada com 100 confirmações de vários itens, contar uma consulta de listagem por filtro e duas leituras do painel, sem consultas por linha. Para RF-009, RF-012, RF-013 e CS-006 testar em largura estreita e ampla, fonte a 200%, teclado aberto, gesto de retorno, botão físico quando disponível, cancelamento do descarte, navegação pelos quatro atalhos e estados vazio, carregando, erro e recuperação. Medir contraste, alvos e foco conforme o plano. Conferir que o participante identifica origem, total e pendências sem cor.

Registrar separadamente plataforma, versão, dispositivo, modo offline ou mock, massa sintética, resultado esperado e observado, captura ou arquivo conferido e falhas. Identificar quando houve apenas simulação de falha. Ausência de dispositivo, leitor, destino ou evidência mantém o respectivo aceite pendente. Repetir `npm run validate` e conferir o diff após implementar. Nenhum teste de host substitui a inspeção nativa.
