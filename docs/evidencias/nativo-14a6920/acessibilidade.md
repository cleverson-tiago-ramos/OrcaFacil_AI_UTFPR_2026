# Acessibilidade e aceite operacional · 14/12/2026

Base 9af4362, Expo Go, banco sintético separado e backend simulado. O [relatório integrado](README.md) mantém as capturas das duas rodadas, incluindo os PDFs multipágina da T035. Cada aprovação abaixo vale somente para a observação descrita.

| Critério | Estado | Evidência e limite |
|---|---|---|
| Android, ativação do TalkBack | Aprovado | No Pixel 8 API 36.1, o [serviço vinculado](talkback-escuta.txt) e o [contorno de foco no Histórico](a-ouvir14.png) confirmam a ativação. |
| Android, ordem e foco | Parcial | [Tab no erro](foco-android.txt) e foco inicial visível. O retorno pelo leitor após detalhe e seletor ainda precisa de observação. |
| Android, escuta | Não executado | Sem confirmação humana da fala, inclusive de erro, pendência e valor. |
| iPhone 17 iOS 26.5, semântica | Aprovado nos elementos citados | A [hierarquia do XCTest](hierarquia-ios.txt) expõe origem, data, R$ 847,50 e ID nas duas entradas. A [revisão](i-revisaoax.png) expõe quantidade 2, m², uma pendência e botão de confirmação desabilitado. |
| iOS, navegação e foco | Parcial | XCTest percorreu painel, histórico, detalhe, catálogo, manual, inteligente e revisão. Buscar ficou disponível ao voltar do detalhe. A árvore não comprova a posição do cursor do leitor nem a ordem falada. |
| iOS, auditoria automática | Parcial | O teste de navegação passou. O coletor registrou oito avisos sem falhar o teste. |
| Accessibility Inspector gráfico | Não executado | Ferramenta aberta, controle da janela via osascript negado pelo macOS (-25211). Sem inspeção por ponteiro ou relatório gráfico. |
| VoiceOver físico | Não executado | Limitação operacional por ausência de iPhone físico. Sem confirmação de fala ou foco do VoiceOver. |
| Texto ampliado e responsividade | Parcial | [Pixel com escala 2,0](a-ampla14.png) e [iPhone com Dynamic Type accessibility-extra-large](i-ampliado.png). A categoria iOS não comprova 200% exatos. |
| Persistência, PDF e operação local | Parcial no conjunto | SQLite e recebimento local nas duas plataformas documentados no relatório. Falta cobrir toda a matriz offline a frio, falhas e retorno do foco. |

O XCTest verificou contraste, detecção de elementos, área de toque, descrições, recorte de texto e atributos. Encontrou o rótulo técnico `gearshape.fill` nas sete telas. Conferir em versão autônoma para identificar se pertence ao Expo Go. No histórico houve um aviso de texto potencialmente inacessível sem elemento identificado. Localizar o trecho antes de propor alterações.

## Conferência humana

1. No Pixel, deslizar para a direita no Histórico e anotar como o TalkBack lê Manual, Inteligente e R$ 847,50. Abrir Manual com dois toques, voltar e registrar qual item recebeu foco. Cancelar o compartilhamento e registrar se o foco retorna a Compartilhar PDF.
2. Seguir os passos de revisão e erro do [roteiro integrado](README.md). Registrar literalmente a pendência, o estado bloqueado, o erro e a confirmação ouvida. Se houver silêncio, registrar a saída de áudio e o ponto do teste.
3. No Mac, abrir Xcode → Open Developer Tool → Accessibility Inspector. Selecionar o simulador iPhone 17, usar a mira no histórico e na revisão, conferir Label, Value, Traits e hierarquia. Em Audit, executar Run Audit e salvar os achados com a tela correspondente. Este procedimento independe de iPhone físico.

T053, T054, T044 e T045 seguem parciais. T047 permanece aberta. A ausência de aparelho físico não impede a demonstração com mock nem a preparação do APK. T050 e T051 continuam sem aprovação e a associação automática permanece desabilitada.

Validação local em 14/12 com npm run validate, 39 testes do aplicativo e 17 do backend aprovados, sem falhas. Expo Doctor aprovou 20 de 20 verificações.

## Tela ampla no simulador

No iPad A16 com iOS 26.5 e tamanho `accessibility-extra-large` confirmado por simctl, a [captura do painel vazio](ipad-painel.png) mostra os três indicadores zerados e os quatro atalhos legíveis. XCTest encontrou também o botão Ver todo o histórico. Aprovada a visualização inicial nesse recorte. Os fluxos internos em tela ampla continuam parciais. A escala voltou a `large` ao encerrar o ensaio.

## Complemento para Converge · iPhone 17, iOS 26.5

### Comprovado no simulador

- Na [árvore XCTest](hierarquia-ios.txt), após o botão de voltar, a sequência de controles do Histórico é Pesquisar orçamento, Filtros, Buscar, Manual e Inteligente. Os dois últimos são botões com origem, data, valor e ID no rótulo. O campo Pesquisar orçamento expõe o placeholder Identificador ou nome do serviço. A sequência é estrutural.
- O campo Quantidade expõe valor 2. A revisão mostra m², 1 item pendente e o botão de confirmação desabilitado. O [erro simulado](auditoria.txt) foi encontrado pelo rótulo de preservação do texto. O detalhe expõe Confirmado · Manual e a [tela de sucesso](i-salvo.png) registra a confirmação visual.
- O [ensaio de retorno](retorno-ios.txt) abriu o orçamento Manual, acionou Compartilhar PDF, tocou fora do seletor e voltou pelo botão da barra. [Compartilhar PDF](i-retornopdf.png) e a [linha Manual](i-retornolista.png) voltaram habilitados e acionáveis. O XCTest mediu hasFocus=false nos dois retornos e também antes das ações. A asserção verificou existência. O foco de interface não foi detectado e o cursor do VoiceOver continua sem aferição.
- O Histórico foi observado nas categorias [accessibility-medium](i-accessibility-medium.png) e [accessibility-large](i-maiorax.png). Os multiplicadores padrão no RCTAccessibilityManager.mm do React Native instalado são 1,786 e 2,143. São referências nominais em torno de 200%. O simctl seleciona categorias e não mediu 200% exatos. Na maior, os controles empilham e a segunda entrada precisa de rolagem.

### Limites das verificações

O código em src não declara accessibilityHint ou accessibilityValue explicitamente. O valor do campo foi observado na árvore nativa. O placeholder não comprova uma dica falada. Button, TextField e Disabled foram verificados pelo XCTest. O papel de alerta em estado-geracao.tsx e o cabeçalho de sucesso em confirmacao.tsx foram verificados no código. A exposição completa dos Traits e dos Hints no Inspector permanece pendente.

O processo do Accessibility Inspector estava ativo. O macOS voltou a negar o acesso assistivo via System Events (-1728). A seleção por mira, a leitura do elemento e a navegação com os controles de leitura não foram verificadas. No Mac, selecionar o simulador, inspecionar a linha Manual, avançar para Inteligente e testar a leitura se o controle estiver disponível. Registrar os campos e a frase ouvida. Repetir após fechar o seletor e o detalhe. Essa verificação gráfica pode ser feita sem aparelho físico.

A escuta real do VoiceOver e o retorno do cursor desse leitor exigem aparelho compatível disponível em outra sessão. No Pixel, o TalkBack continuou vinculado e o foco inicial permaneceu em Voltar. A escuta e os dois retornos continuam aguardando confirmação humana. Para Converge, manter T053, T054, T044, T045 e T047 abertas até haver evidência dos respectivos critérios.

Em accessibility-large, o XCTest confirmou que a [segunda linha após rolagem](i-rolagemax.png) aceita toque e abre o [detalhe Inteligente](i-detalheax.png), com origem e R$ 847,50 legíveis. A escala original large foi restaurada e consultada por simctl.
