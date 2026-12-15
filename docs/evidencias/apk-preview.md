# Android 1.0.0 · preparação de distribuição interna

14/12/2026 · Base 68c9a24 com alterações locais de distribuição. Este registro complementa o parecer anterior ao vínculo EAS.

## Verificado

- A sessão Expo confirmou a conta cleverson.ti e o vínculo com [OrcaFacil_AI_UTFPR_2026](https://expo.dev/accounts/cleverson.ti/projects/OrcaFacil_AI_UTFPR_2026), ID d25261d7-356c-4201-bda3-a38464007199. O identificador Android confirmado é br.com.cleversonramos.orcafacilai. O perfil preview pede distribuição interna em APK.
- O perfil identifica a simulação no formulário inteligente com EXPO_PUBLIC_MOCK=1. Essa indicação é visual. O endereço configurado no build determina o servidor. Verificar a origem antes de cada geração.
- A inspeção local com EAS_NO_VCS=1 e .easignore resultou em 2,4 MB sem arquivos de backend, .git, .env, credentials.json ou .jks. A execução convencional da inspeção incluía metadados Git.
- O mock isolado iniciou sem variáveis de ambiente herdadas. Só há GET /health com marcador SIMULADO e POST /v1/orcamentos/interpretacoes. A [entrada sintética](../../tests/integration/aceite-tres-servicos.ts) retornou três ocorrências locais com quantidades 2,5, 3 e 10. A segunda não traz unidade explícita. Cabe à pessoa conferir os serviços e as unidades.
- npm run validate passou com 39 testes mobile e 17 de backend. Expo Doctor aprovou 20/20. O Pixel_8 ARM64 iniciou em sessão descartável, com o receptor local de PDF disponível.

## Túnel da demonstração

O processo Node atende somente em 127.0.0.1:3919 no Mac. O cloudflared encaminha HTTPS para esse processo. O APK usa a origem pública registrada no preview. Não usar dados pessoais. A URL é pública e temporária. O mock não requer credenciais. A cópia em /tmp/n14 é temporária, portanto não reiniciar o Mac durante a demonstração.

No Mac, manter a tampa aberta, conectado à energia e à internet. Os processos já estão em execução. Para evitar repouso ocioso enquanto o túnel estiver ativo, executar em um terminal separado.

```sh
caffeinate -i -w 30116
```

Para monitorar, verificar primeiro os nomes e os PIDs desta sessão. A resposta esperada contém SIMULADO. O endpoint de métricas é local.

```sh
ps -p 28178,30116 -o pid,etime,comm
curl -fsS http://127.0.0.1:3919/health
curl -fsS "$(cat /tmp/n14/url-apk)/health"
curl -fsS http://127.0.0.1:20241/metrics | grep '^cloudflared_tunnel_ha_connections '
tail -n 5 /tmp/n14/tunnel-apk.log
```

Se apenas o mock parar, conferir se a porta está livre e executar da raiz do projeto, mantendo o túnel original.

```sh
env -i "$(node -p process.execPath)" /tmp/n14/apkmock.mjs
```

Se o túnel encerrar, a URL pode mudar. Um novo processo não conserva o endereço. Somente em caso de perda, iniciar outro túnel e validar o novo HTTPS. Atualizar EXPO_PUBLIC_API_URL em preview e gerar outro APK para usar a nova origem. Alterar a variável no servidor não atualiza o aplicativo instalado.

```sh
/tmp/n14/cloudflared tunnel --no-autoupdate --protocol http2 --url http://127.0.0.1:3919
```

Ao encerrar a demonstração, conferir os PIDs e encerrar apenas os processos correspondentes ao túnel e ao mock. As funções locais permanecem disponíveis sem esses serviços.

## Envio ao EAS

Plano Free com um dos 15 builds Android utilizados antes da solicitação. O DNS propagou após falhas iniciais. Mac e Pixel resolveram o domínio. O GET público retornou o marcador SIMULADO e o POST sintético retornou 2,5, 3 e 10. A origem foi conferida com env:list. A CLI confirmou EXPO_PUBLIC_API_URL e EXPO_PUBLIC_MOCK e recebeu autorização para criar o keystore Android remoto. [Build preview](https://expo.dev/accounts/cleverson.ti/projects/OrcaFacil_AI_UTFPR_2026/builds/261ccecd-585c-4fbe-803f-22889572a91f) enviado com EAS_NO_VCS=1.

## Resultado de 14/12/2026

**FINISHED · [Baixar APK](https://expo.dev/artifacts/eas/0wWwavTB6qs6AW1F9rUAKg0zy54XCaE2cNqh1ccmbYg.apk)**. O EAS indica expiração em 28/12/2026 às 14h35 de Brasília. Cópia local em ~/Downloads/OrcaFacil-1.0.0.apk, 116.455.313 bytes. Plano Free após geração com 2/15 builds Android usados e zero centavos de excedente. Sem publicação de release.

- apksigner verify passou. SHA-256 do certificado público `bce5d1c5f38fb429ab1b67315c5306c9b1fa28ce9086d4a6cac440054207da75`. O [SHA-256 do APK](apk-1.0.0/apk.sha256) confere com a cópia em Downloads. aapt confirmou br.com.cleversonramos.orcafacilai, versionName 1.0.0 e versionCode 1. O bundle Hermes contém a URL HTTPS verificada e a varredura não detectou padrões de chave Google ou privada PEM.
- ADB retornou Success em emulator-5554. [Início offline](apk-1.0.0/a-apk-inicio.png) em modo avião, [sem rede padrão](apk-1.0.0/offline-apk.txt), sem redirecionamentos ADB e sem processo Expo Go. O número inicial 1 indica modo avião e 5401 é o PID do APK. A abertura independente comprova que o APK dispensa Metro.
- [Fração bloqueada](apk-1.0.0/a-apk-bloqueio.png) enquanto o cadastro de teste estava sem permissão. Após editar a opção, [revisão](apk-1.0.0/a-apk-manual.png) de R$ 62,50 + R$ 135,00 + R$ 650,00 e [confirmação](apk-1.0.0/a-apk-salvo.png). A [partida a frio](apk-1.0.0/partida-apk.txt) após force-stop preservou [três serviços e um orçamento](apk-1.0.0/a-apk-reaberto.png). O [detalhe](apk-1.0.0/a-apk-detalhe.png) e o documento mantiveram o mesmo ID. Evidência funcional de persistência SQLite, sem extração do banco privado.
- Ainda offline, [geração](apk-1.0.0/a-apk-pdf.png), [seletor](apk-1.0.0/a-apk-seletor.png) e [PDF recebido](apk-1.0.0/apkmanual.pdf) pelo receptor local. [PDFKit](apk-1.0.0/apkmanual-1.txt) confirmou uma página e as três linhas. O multipágina tem evidência anterior e não foi repetido neste APK.
- Após restaurar a rede, [aviso de simulação](apk-1.0.0/a-apk-simulado.png), [evento do mock](apk-1.0.0/mock.jsonl), [três pendências](apk-1.0.0/a-apk-pendente.png), [revisão após seleção](apk-1.0.0/a-apk-ia-revisada.png) e [salvamento](apk-1.0.0/a-apk-ia-salva.png). Nova partida a frio mostrou [dois orçamentos com R$ 1.695,00](apk-1.0.0/a-apk-painel.png) e [ambas as origens](apk-1.0.0/a-apk-duas.png).
- O [recorte da árvore Android](apk-1.0.0/ax-apk.txt) mostra Navigate up em inglês. O controle flutuante do Expo Go não aparece nas capturas do APK. Isso não determina a origem do aviso gearshape.fill do iOS nem comprova escuta, retorno de foco ou aceite de acessibilidade.

### Ressalva reproduzida

Com um item manual não salvo, voltar pelo cabeçalho e tocar Descartar deixou o [diálogo](apk-1.0.0/a-apk-sair.png) [visível após a ação](apk-1.0.0/a-apk-descartada.png). Também observado com Voltar do Android. Continuar revisando, remover os itens e voltar funcionou. O [painel final](apk-1.0.0/a-apk-final.png) permaneceu em duas confirmações. Não considerar o descarte aprovado na T044. Investigar a interação entre usePreventRemove, o estado dos itens em manual.tsx e o despacho da navegação antes de outra versão. Não houve alteração desse fluxo no binário testado.

**Atualização de 15/12/2026** · [Aceite do APK 1.0.1](apk-1.0.1/README.md). O mock passou para HTTPS independente do Mac. Descarte aprovado no binário Android. T044 segue parcial pela acessibilidade e cobertura operacional restante. Os procedimentos anteriores de túnel são históricos.
