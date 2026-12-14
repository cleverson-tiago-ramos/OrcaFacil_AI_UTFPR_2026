# Android

Bundle Android exportado com sucesso pelo Metro. O ADB não encontrou dispositivo conectado e o SDK local não apresentou AVD ou imagem de sistema disponível. O ensaio em execução, SQLite nativo e TalkBack permanecem pendentes.

## Retomada em 14a6920 · 13/12/2026

A indisponibilidade inicial foi resolvida. Pixel 8 emulado, Android 16, API 36.1, ARM64, 1080 × 2400. Expo Go com SQLite e mock local. [Base vazia](nativo-14a6920/a-atual.png), [suíte SQLite](nativo-14a6920/a-1.png), [revisão programática e persistência de três serviços](nativo-14a6920/a-aceite.png), [falhas controladas](nativo-14a6920/a-erros.png). O [registro de acessibilidade](nativo-14a6920/talkback.txt) confirma o vínculo do TalkBack. O foco inicial apareceu no [retorno do histórico](nativo-14a6920/a-voz.png). Os gestos sintéticos não comprovaram avanço de foco ou conteúdo falado. T053 parcial. [Procedimento humano](nativo-14a6920/README.md#procedimento-humano).

## Complemento de 14/12/2026

No Pixel em largura lógica ampliada e escala 2,0, o pedido foi preservado após rejeição simulada. [Captura do erro](nativo-14a6920/a-erro14.png). A navegação por teclado e as capturas não completam a escuta do TalkBack.

[Atualização de 14/12 com resultados por critério e limitações da escuta](nativo-14a6920/acessibilidade.md)
