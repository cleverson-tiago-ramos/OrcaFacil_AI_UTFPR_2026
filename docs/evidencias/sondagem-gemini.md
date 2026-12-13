# Sondagem Gemini — 12/12/2026

A credencial ficou disponível em `backend/.env` durante a execução. O SDK confirmou acesso aos dois modelos e recebeu um embedding de 768 dimensões. A primeira geração estruturada foi rejeitada com HTTP 400. Após reduzir as restrições do schema enviado ao provedor, o ensaio explícito de integração concluiu a extração estruturada e a recuperação.

Houve quota disponível para as chamadas bem-sucedidas deste ensaio. O limite total da conta não foi confirmado. Nenhum valor de credencial foi registrado.

[Procedimento de sondagem](../desenvolvimento/sondagem-gemini.md).

## Revalidação com a credencial local

A execução explícita de `sondar` pelo SDK oficial confirmou o acesso aos dois modelos, a geração de texto em JSON estruturado e o embedding de 768 dimensões. A suíte `test:real` passou em 1 de 1 teste com o pedido sintético `Pintar 2,5 m² na cozinha`. A duração informada do caso completo foi de 2.340,76 ms. A quota permitiu essas consultas. Elas não estabelecem o limite total da conta.
