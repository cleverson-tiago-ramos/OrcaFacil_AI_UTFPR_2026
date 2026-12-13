# Decisões do Orçamento Inteligente

- O backend Express recebe somente o texto minimizado e uma projeção do catálogo sem preços. Prompts versionados e Zod delimitam extração e evidência. O contrato é idêntico nos modos real e simulado. Um provedor substituível evita consumo de quota na suíte comum.
- A similaridade por cosseno usa vetores em memória com cache por documento. Um banco vetorial e frameworks adicionais de orquestração ampliariam o escopo. O autoatendimento depende de calibração independente. Enquanto estiver desligado, a lista de sugestões mantém a seleção humana.
- O catálogo, os snapshots e os orçamentos confirmados ficam no SQLite. O domínio multiplica quantidades escalonadas e centavos com BigInt e arredonda cada linha com HALF_UP. Somar linhas arredondadas garante a conferência do total.
- A privacidade é conservadora. Trechos delimitados conhecidos são mascarados com preservação de índices UTF‑16. Conteúdo sinalizado sem limites confiáveis é bloqueado. A verificação não garante anonimização de texto livre.
- O fluxo de confirmação salva cabeçalho e linhas na mesma transação com ID estável. Propostas, tentativas e solicitações não confirmadas permanecem em memória.
- O schema enviado ao Gemini usa uma gramática reduzida para evitar rejeição pelo provedor. Zod continua exigindo pares de índices, limites de ocorrências e estrutura estrita antes de usar qualquer resultado.
