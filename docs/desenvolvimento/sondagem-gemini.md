# Sondagem inicial do Gemini

Configure `GEMINI_API_KEY` somente em `backend/.env`, usando `.env.example` como referência. Use o Google AI Studio do projeto ou o SDK oficial com a credencial lida do ambiente. Consulte acesso aos modelos e quota do projeto. Se houver acesso, faça uma geração estruturada mínima e uma consulta de embeddings com dados sintéticos. Confirme que o JSON segue o formato pedido e que o embedding tem a dimensão usada no plano.

Registre em [sondagem-gemini.md](../evidencias/sondagem-gemini.md) o modelo e recurso verificados, resultado e limite disponível quando informado. Credenciais, dados brutos da conta e erros com conteúdo sensível ficam fora do registro. A sondagem antecede o adaptador e segue independente dos testes simulados e das fundações.

Use `RUN_REAL_TESTS=1 npm --prefix backend run sondar` para verificar metadados, geração estruturada e embedding. O comando imprime somente o resultado e categorias sanitizadas de falha.
