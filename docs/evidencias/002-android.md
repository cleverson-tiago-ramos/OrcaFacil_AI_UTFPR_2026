# Android · 13/12/2026

T044 e parte de T035 bloqueadas. Nenhum dispositivo em `adb devices -l`, nenhum AVD em `emulator -list-avds`, sem imagens locais no SDK e sem sdkmanager disponível. A exportação com `EXPO_OFFLINE=1 npx expo export --platform android --output-dir /tmp/orca-243-android --max-workers 2` passou. Ela verifica o empacotamento JavaScript.

Em aparelho ou AVD, executar o [roteiro A–I](../../specs/002-gestao-orcamentos/quickstart.md), registrar versão, FK, reabertura, confirmação por toque, filtros, indicadores, PDFs por origem, arquivo recebido e cancelamento. Separar execução sem rede de regressão com mock. Conferir TalkBack, fonte ampliada, contraste, teclado, foco, erros e retorno.
