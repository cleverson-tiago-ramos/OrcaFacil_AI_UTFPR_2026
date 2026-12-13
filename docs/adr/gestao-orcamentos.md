# Gestão local dos orçamentos · 13/12/2026

Decisões adotadas para a [002](../../specs/002-gestao-orcamentos/plan.md).

- **Persistência** — Uma migração incremental para v2 mantém IDs, itens e valores. O único fluxo anterior era inteligente, portanto os legados recebem essa origem. Novos registros usam a origem do fluxo mesmo após correção humana. Uma segunda base exigiria conciliar histórico e totais.
- **Valores** — As duas entradas compartilham revisão, confirmação e gravação transacional. Centavos inteiros e HALF_UP por linha preservam a soma exibida. Histórico e PDF leem snapshots. Consultar preços atuais mudaria documentos antigos.
- **Consultas** — SQLite local e normalização em código atendem ao volume acadêmico. O painel usa cabeçalhos para evitar multiplicação por itens. A leitura em memória exige nova medição para bases maiores. Soma insegura fica indisponível.
- **Documento** — O detalhe confirmado fornece os campos públicos. HTML escapado, Expo Print, cache local e ações distintas para abrir e compartilhar evitam um servidor de documentos. O cache pode ser removido pelo sistema. O seletor não comprova entrega. O destino escolhido controla a cópia externa.
- **Privacidade** — Sem autenticação ou sincronização. O dispositivo guarda o histórico. Apenas a interpretação inteligente depende do backend. A revisão humana e a calibração da 001 permanecem vigentes.
