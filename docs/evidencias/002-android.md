# Android · 13/12/2026

Na primeira avaliação o host conseguiu exportar o pacote, mas não havia AVD. A retomada em `14a6920` usou o Pixel 8 ARM64 com Android 16, SDK 36.1, via ADB em emulator-5554. O impedimento de ambiente foi resolvido. T035 concluída. T044 parcial.

A suíte nativa e a automação com ADB passaram pela confirmação manual offline, cancelamento do primeiro diálogo, PDF, encerramento do processo e reabertura. A rede padrão estava ausente. O Metro continuou acessível por redirecionamento local do ADB. Ver [matriz e evidências](nativo-14a6920/README.md), [paginação](002-paginacao.md) e [leitor de tela](android.md).

O aceite final exige escuta humana, cobertura em tela ampla e os cenários restantes de G–H. Repetir os passos da [lista de verificação](nativo-14a6920/README.md#procedimento-humano) em base sintética.

## Complemento de 14/12/2026

A largura lógica de 1080 dp com fonte em 2,0 foi exercitada na [retomada](nativo-14a6920/README.md#retomada-de-14122026). A exposição das ações iniciais foi verificada. A escuta humana continua pendente.

A entrega do [PDF inteligente](nativo-14a6920/inteligente14.pdf) ao receptor local confirmou reemissão em outro dia sem rede padrão. [Verificação do arquivo e navegação por teclado](nativo-14a6920/README.md#verificações-complementares).

[Atualização de 14/12 com resultados por critério e limitações da escuta](nativo-14a6920/acessibilidade.md)

[APK preview 1.0.0 em 14/12](apk-preview.md) · Persistência offline, interpretação simulada, arquivo recebido e ressalva no descarte manual. T044 permanece parcial.

**Atualização de 15/12/2026** · [Aceite do APK 1.0.1](apk-1.0.1/README.md). O mock passou para HTTPS independente do Mac. Descarte aprovado no binário Android. T044 segue parcial pela acessibilidade e cobertura operacional restante. Os procedimentos anteriores de túnel são históricos.
