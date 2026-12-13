# Ambiente da 002 em 13/12/2026

A base inicial na main, 3d057b3, estava limpa. Node v24.24.0 e npm 11.21.3, SDK 58, TypeScript strict e lockfiles presentes na raiz e em backend. A validação inicial com loopback passou com 13 testes de cada projeto, lint, tipos e diff. Não foram usados comandos reais de IA.

O comando npx expo install expo-file-system usou o mapa local do SDK em modo offline. A versão 58.0.18 instalada coincide com a faixa ~58.0.18 indicada no mapa. Uma linha adicionada em cada manifesto da raiz (package.json e package-lock.json), sem troca das demais versões.

O simctl encontrou iPhone 17 com iOS 26.5 ativo. ADB sem dispositivo, lista de AVD vazia e diretório de imagens Android ausente. A presença do simulador não comprova leitor de tela ou recebimento do PDF por destino externo.
