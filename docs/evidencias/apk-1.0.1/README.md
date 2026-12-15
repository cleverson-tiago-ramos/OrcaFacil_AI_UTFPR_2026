# Aceite Android 1.0.1 · 15/12/2026

**Aprovado com ressalvas para a demonstração acadêmica.** [APK assinado](https://expo.dev/artifacts/eas/OvKPOtxMeE6q4ctRBE-tQ7qAqHaOHyMK2Jztq7GayAY.apk) · [EAS Build](https://expo.dev/accounts/cleverson.ti/projects/OrcaFacil_AI_UTFPR_2026/builds/a6bbb453-0f0b-443e-a747-85d2bda62881) · [SHA-256](apk101.sha256). Expiração informada pelo EAS em 29/12/2026 às 11h12 de Brasília. Cópia conferida em ~/Downloads/OrcaFacil-1.0.1.apk. Distribuição interna preview, sem publicação de release.

## Recuperação do mock

O log do Cloudflare de 14/12 registrou timeout do resolvedor às 22h46 UTC, queda da conexão e rejeição do registro às 22h47 com “Unauthorized: Tunnel not found”. Em 15/12 o domínio não resolvia e o mock original retornava SIMULADO localmente. A perda do registro explica a indisponibilidade. O log não permite atribuir a causa inicial à suspensão do Mac ou à rede. [Quick Tunnels](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/) são temporários.

O novo endereço de preview no [Expo Hosting](https://docs.expo.dev/eas/hosting/introduction/) independe de Metro, Mac e túnel. O acesso depende da rede do aparelho e da disponibilidade do serviço gratuito. Manter o deployment ativo durante a apresentação. Usar somente dados sintéticos. Não há autenticação na demonstração.

- [GET /health](https://orcafacil-utfpr26-d25261--p568k7fomu.expo.app/health) retornou status ok e ambiente SIMULADO. [Manifesto das duas rotas](routes.json).
- POST /v1/orcamentos/interpretacoes retornou HTTP 200. [Pedido](pedido.json) e [resposta](resposta.json) demonstram 2,5, 3 e 10. Os serviços exigiram seleção humana.
- Deployment de preview criado separadamente em diretório temporário. Adaptador HTTP de Expo Router sobre criarMock('completa'), criarInterpretador, entradaSchema e criarLimites. O pacote isolado substitui o módulo do provedor real somente pela classe de erro usada nas validações. Sem cliente Gemini, chave, chamada real ou mapas de código enviados. O limite usa uma chave compartilhada por instância. Não usar para carga. Esse adaptador temporário não faz parte do aplicativo. Não substituir o deployment por uma exportação web comum do app.
- EXPO_PUBLIC_API_URL atualizada e conferida com env:list no ambiente preview e no bundle Hermes baixado. O caminho antigo de desenvolvimento continua reservado aos emuladores com Metro. O APK distribuído usa o HTTPS hospedado.

Antes da apresentação, conferir da raiz do projeto sem enviar dados pessoais.

```sh
url=https://orcafacil-utfpr26-d25261--p568k7fomu.expo.app
curl -fsS "$url/health"
curl -fsS -H 'Content-Type: application/json' --data-binary @docs/evidencias/apk-1.0.1/pedido.json "$url/v1/orcamentos/interpretacoes"
```

## Build e integridade

Base 7a1034b com a [correção local](../descarte-1.0.1/README.md), sem commit novo. O arquivo padrão inspecionado com build:inspect continha 18 MB de .git, apesar do .easignore. Com EAS_NO_VCS=1 a cópia ficou em 2,4 MB sem arquivos de backend, histórico, .env ou credenciais Android. A busca por padrões de chaves Google e PEM no envio e no bundle não encontrou ocorrências. Varredura heurística. Build com perfil preview, conta Free, uso Android de 2 para 3 de 15 e excedente de zero centavos.

[Validação local](validacao.txt) com lint, tipos, 41 testes do app e 17 do backend aprovados. Expo Doctor 20/20 e git diff --check limpo. apksigner verify passou, com o mesmo [certificado](certificado.txt) da [1.0.0](../apk-preview.md). aapt confirmou br.com.cleversonramos.orcafacilai, 1.0.1, código 2.

## Aceite no Pixel 8 ARM64 · Android 16 API 36.1

O AVD descartável estava sem o pacote. Reinstalei o APK 1.0.0 assinado, criei três serviços e um orçamento sintético e reabri o app. A base anterior ao teste é essa [instalação 1.0.0](versao100.txt). Não houve tentativa de recuperar dados pessoais ou copiar a base de outra sessão.

| Critério aprovado no recorte | Evidência |
|---|---|
| Atualização em cima da versão antiga | [adb install -r](instalacao101.txt) preservou firstInstallTime 11:09:41 e alterou lastUpdateTime para 11:34:24 na [1.0.1](versao101.txt). |
| Persistência SQLite | Mesmo ID f3dba69f39bd7620cbb550bd11fff858, data, três snapshots e total de R$ 847,50 [antes](a-detalhe100.png) e [depois](a-detalhe101.png). Conferência funcional sem extração da base privada. |
| Execução offline | [Partida a frio](partida101.txt), [sem rede padrão, Expo Go ou adb reverse](rede101.txt), [painel](a-painel101.png) e [histórico](a-historico101.png). |
| PDF e compartilhamento offline | [Geração](a-gerado101.png), [seletor](a-seletor101.png) e [PDF recebido](aceito101.pdf) pelo receptor local de teste. [PDFKit](aceito101-1.txt) confirmou 1 página, ID e subtotais 62,50 + 135,00 + 650,00. Multipágina não repetido. |
| Descarte manual offline | [Alerta](a-alertam101.png), [Continuar](a-mantemm101.png) preservou pintura de R$ 25,00. Descartar retornou pelo [cabeçalho](a-saim101.png) e pelo [Voltar do sistema](a-sistema101.png). |
| Interpretação online | [Identificação do mock](a-entrada101.png), [pedido longo](a-longo101.png), [três pendências](a-tres101.png), [seleções e total válido](a-pronto101.png). |
| Descarte inteligente | [Alerta](a-dialogo101.png), [Continuar](a-continuar101.png) preservou R$ 847,50 e [Descartar](a-saiu101.png) voltou ao painel. Também testado com [pedido curto](a-segunda101.png) e [pendência preservada](a-revisar101.png). |
| Nenhuma confirmação ao descartar | Após force-stop, [painel](a-final101.png) e [histórico](a-lista101.png) mantiveram somente o orçamento manual original. |

### Ressalva operacional

O Android [exibiu um aviso de aplicativo sem resposta](a-tela101.png) na primeira sequência com texto longo injetado via ADB. O [registro](anr101.txt) indica 5.021 ms aguardando KeyEvent. A resposta do mock chegou. Após abertura limpa, um pedido curto e o mesmo longo digitado em blocos passaram sem novo evento. A causa não foi isolada. Para a demonstração, digitar normalmente e manter o PDF e as capturas disponíveis. O teste ocorreu em emulador. Não comprova ausência de travamentos no aparelho físico ou aceite dos leitores de tela.
