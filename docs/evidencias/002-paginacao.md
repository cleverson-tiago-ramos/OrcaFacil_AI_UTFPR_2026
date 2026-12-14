# Impressão local · T035 concluída em 13/12/2026

Em 13/12/2026, Expo Print no iPhone 17 simulado, com conferência pelo PDFKit no macOS. Páginas em retrato de 595 × 842 pontos.

| Documento sintético | Páginas | Resultado |
|---|---:|---|
| [Manual](002/manual-84750.pdf) | 1 | Três serviços, R$ 847,50 |
| [Multipágina](002/multipagina-ios.pdf) | 4 | 11 + 11 + 11 + 7 linhas de pintura, R$ 2.500,00 |

Identificação e títulos repetidos. A última linha e o total único aparecem na quarta folha. O [teste de HTML](../../tests/unit/pdf.test.ts) cobre os limites de quebra e escape de conteúdo. A [prévia iOS](002/ios-abertura.png) veio de outra emissão.

## Revalidação Android e iOS em 14a6920

No Pixel 8 com API 36.1, Expo Print gerou o arquivo mas o Expo Go impediu a leitura do caminho original. [Falha reproduzida](nativo-14a6920/a-perm.png). A emissão passa a solicitar Base64 no Expo Go Android e grava uma cópia no cache do projeto somente se o original não for legível. A validação da assinatura PDF foi mantida. A entrega foi conferida em receptor local sem acesso à rede.

| Documento recebido | Caixa física em pontos | Conferência |
|---|---|---|
| [Android simples](nativo-14a6920/simples.pdf) | 594,96 × 840,96 | Três itens, R$ 847,50, uma página |
| [Android longo](nativo-14a6920/multipagina.pdf) | 594,96 × 840,96 | 11 + 11 + 11 + 7 itens, quatro páginas |
| [iOS longo](nativo-14a6920/ios-recebido.pdf) | 595 × 842 | 11 + 11 + 11 + 7 itens, quatro páginas |

[Leitura pelo PDFKit](nativo-14a6920/conferencia.txt). A caixa do Android diverge em cerca de um ponto na altura da configuração solicitada. A inspeção das páginas em retrato confirmou margens visíveis, títulos repetidos, numeração, ausência de cortes e de folhas em branco. A linha 40 precede o único total de R$ 2.500,00. A prova de paginação independe do aceite de acessibilidade.
