# Descarte de proposta · 15/12/2026

A [falha no APK 1.0.0](../apk-preview.md) foi corrigida no código candidato a 1.0.1. Os ensaios usaram Expo Go com cópia temporária das telas e hook corrigidos, Metro local e bancos sintéticos isolados. Nenhum APK novo foi gerado.

## Causa e correção

O callback de usePreventRemove despachava novamente a ação enquanto a condição de proteção seguia verdadeira. Reiniciar a confirmação manual não esvaziava os itens. No fluxo inteligente, cancelar a geração mantinha o pedido. O [hook](../../../src/hooks/use-descarte-proposta.ts) agora usa repeat do Expo Router, que desativa a interceptação antes de retomar a mesma ação. Só a decisão explícita limpa o estado local. Continuar não altera a proposta. O bloqueio durante gravação permanece.

O [teste de regressão](../../../tests/unit/descarte-navegacao.test.ts) falhou no código anterior ao detectar o despacho direto. Na correção, verifica cancelamento, limpeza antes da retomada única e bloqueio durante gravação. A suíte existente cobre cancelamento da tentativa inteligente.

| Cenário | Pixel 8 Android 16 via ADB | iPhone 17 iOS 26.5 via XCTest |
|---|---|---|
| Continuar no manual | [Diálogo](a-dialogo15.png) e [item preservado](a-continua15.png) | [Pintura, quantidade 1 e R$ 25,00](i-manualcontinua.png) |
| Descartar no manual | [Seta](a-volta15.png) e [botão do sistema](a-sistema15.png) voltaram ao painel | [Volta pelo cabeçalho](i-manualsai.png) |
| Inteligente sem gerar | [Texto preservado](a-iacontinua15.png) e [saída](a-iasai15.png) | [Texto preservado](i-iacontinua.png) e [saída](i-iasai.png) |

No Android, a [base inicial](a-inicio15.png) e o [painel após force-stop e reabertura](a-reinicio15.png) mostram os mesmos dois IDs abreviados, R$ 1.695,00 e três serviços. Verificação funcional sem acesso direto à base privada. No iOS, a consulta SQLite somente leitura manteve os dois IDs, origens e seis itens. [Resultados](resultados.txt). Nenhum orçamento novo observado. O aceite integral de acessibilidade e a validação do APK assinado continuam separados.

## Preparação do build

A configuração Expo local indica 1.0.1, código Android 2. Em 15/12 o mock local respondeu SIMULADO, mas o domínio da 1.0.0 não resolveu, o túnel indicou zero conexões e registrou Unauthorized: Tunnel not found. Processos e URL preservados. Para demonstrar a interpretação, validar primeiro uma origem HTTPS operacional no preview. A alteração da origem exige nova incorporação ao aplicativo.

Executar da raiz somente após autorização para gerar o APK. A verificação interrompe o bloco se o endereço já configurado não identificar o mock.

```sh
(
  set -eu
  url=$(npx eas-cli@latest env:list --environment preview | sed -n 's/^EXPO_PUBLIC_API_URL=//p')
  case "$url" in https://?*) ;; *) exit 1 ;; esac
  curl -fsS --max-time 15 "${url%/}/health" | node -e 'const x=JSON.parse(require("fs").readFileSync(0)); if(x.status!=="ok" || x.ambiente!=="SIMULADO") process.exit(1)'
  npm run validate
  npx expo-doctor
  git diff --check
  EAS_NO_VCS=1 npx eas-cli@latest build --platform android --profile preview
)
```

Repetir os dois caminhos de saída no APK instalado antes da publicação.

**Atualização de 15/12/2026** · [Aceite do APK 1.0.1](../apk-1.0.1/README.md). O mock passou para HTTPS independente do Mac. Descarte aprovado no binário Android. T044 segue parcial pela acessibilidade e cobertura operacional restante. Os procedimentos anteriores de túnel são históricos.
