import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

// Executa o hook com as fronteiras nativas substituídas no processo isolado do teste.
const dependencias = registerHooks({
  resolve(nome, contexto, proximo) {
    const fonte = nome === 'expo-router'
      ? 'export const useNavigation = () => ({ dispatch: () => { throw Error("ação interceptada novamente") } }); export let bloqueio; export function usePreventRemove(ativo, cb) { bloqueio = ativo && cb }'
      : nome === 'react-native'
        ? 'export const Alert = { alert: (_, __, botoes) => { Alert.botoes = botoes } }'
        : null;
    if (fonte) return { shortCircuit: true, url: 'data:text/javascript,' + encodeURIComponent(fonte) };
    if (nome === '../services/tentativas') return proximo(nome + '.ts', contexto);
    return proximo(nome, contexto);
  },
});
const carregar = async (nome: string) => import(nome);
const router = await carregar('expo-router');
const { Alert } = await carregar('react-native');
const { useDescarteProposta } = await import('../../src/hooks/use-descarte-proposta.ts');
dependencias.deregister();

test('continuar mantém a proposta e descartar retoma a ação bloqueada uma vez após limpar', () => {
  const eventos: string[] = [];
  useDescarteProposta(true, () => eventos.push('descartou'));
  const voltar = () => router.bloqueio({ data: { action: {} }, repeat: () => eventos.push('retomou') });
  voltar();
  Alert.botoes.find((b: { text: string }) => b.text === 'Continuar revisando').onPress();
  assert.deepEqual(eventos, []);
  voltar();
  Alert.botoes.find((b: { text: string }) => b.text === 'Descartar').onPress();
  assert.deepEqual(eventos, ['descartou', 'retomou']);
});

test('durante a gravação não abre diálogo nem retoma a saída', () => {
  Alert.botoes = undefined;
  useDescarteProposta(true, assert.fail, true);
  router.bloqueio({ data: { action: {} }, repeat: assert.fail });
  assert.equal(Alert.botoes, undefined);
});
