# Validação de persistência

No app de desenvolvimento, inicie com `npm run ios` ou `npm run android` e abra a rota `/__testes-sqlite`. A tela usa um arquivo efêmero, roda as mesmas migrações e os mesmos repositórios do aplicativo e remove o arquivo ao terminar. Registre separados catálogo e migração, snapshot preservado após exclusão do serviço, confirmação repetida e rollback. A rota redireciona em builds que não são de desenvolvimento.

No host, `npm test` verifica as mesmas instruções SQL usando SQLite do Node em memória. Essa execução valida as regras transacionais do SQL e complementa o ensaio nativo do Expo SQLite.

Para ensaiar também o cliente REST e a confirmação sobre esse banco efêmero, inicie o backend no cenário padrão e abra `/__testes-sqlite?executar=1&mock=1` no app de desenvolvimento.
