# Roteiro de demonstração — 16/12/2026

Use Node 24 e os lockfiles da raiz e de `backend/`. Rode `npm run validate` antes do ensaio.

1. Inicie `npm --prefix backend run dev:mock`. Identifique o backend como **SIMULADO**. Use a fixture padrão completa. No Android emulador, o app usa `10.0.2.2:3000`. No iOS simulador usa o host local. Em aparelho físico, configure `EXPO_PUBLIC_API_URL` para a rede controlada.
2. Rode `npm run ios` ou `npm run android`. No OrçaFácil AI, abra o catálogo e cadastre **Pintura**, unidade **m²**, frações habilitadas e preço **R$ 40,00**.
3. Digite **Pintar 2,5 m² na cozinha** em Orçamento inteligente. O mock demonstra a extração e as evidências. Selecione **Pintura** manualmente, confira **R$ 100,00** e aceite a confirmação para gravar no SQLite local.
4. Para consolidação, peça **Pintar 0,5 m² na cozinha e pintar 0,5 m² na sala**, associe os dois itens ao mesmo serviço, marque ambos e consolide. Para ver um centavo de diferença de arredondamento, use um serviço sintético de **R$ 10,01 por m²**.
5. Reinicie o backend com `MOCK_CENARIO=timeout npm --prefix backend run dev:mock`. Demonstre o erro e que o texto continua editável. Volte ao mock padrão e acione a nova tentativa manual.

O backend real usa `npm --prefix backend run dev` com a credencial apenas em `backend/.env`. A demonstração simulada comprova o fluxo operacional local. Disponibilidade e quota dos modelos, calibração e latência reais têm registros separados.
