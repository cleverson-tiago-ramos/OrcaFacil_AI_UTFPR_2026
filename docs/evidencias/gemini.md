# Integração Gemini real — 12/12/2026

`RUN_REAL_TESTS=1 npm --prefix backend run test:real` passou em **1 de 1 teste** após o ajuste de compatibilidade com o schema do provedor. O pedido sintético `Pintar 2 m²` retornou uma ocorrência com quantidade 2, e o caminho de recuperação usou embeddings reais de 768 dimensões.

O primeiro ensaio registrou HTTP 400 para o schema enviado. Foram removidos os limites de arrays do schema do provedor e simplificados os tipos anuláveis. Os limites, comprimentos das faixas e a verificação semântica continuam sob validação estrita no código. Esse ensaio valida o caminho de interpretação e não aprova a associação automática.

O ensaio foi repetido com `Pintar 2,5 m² na cozinha` e passou em **1 de 1** após normalizar a vírgula para o formato decimal do contrato. O resultado preservou o trecho literal e verificou 2,5 contra a evidência do pedido.
