import { openDatabaseAsync, deleteDatabaseAsync } from 'expo-sqlite';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Botao } from '@/components/orcamento/controles';
import { ThemedText } from '@/components/themed-text';
import { enderecoApi } from '@/services/endereco-api';
import { cadastrarServicosAceite, verificarAceiteTresServicos, verificarPersistenciaAceite } from '../../tests/integration/aceite-tres-servicos';
import { verificarFluxoMock } from '../../tests/integration/confirmacao.test';
import { verificarCatalogo } from '../../tests/integration/sqlite-catalogo.test';
import { verificarOrcamento } from '../../tests/integration/sqlite-orcamento.test';

export default function TestesSqlite() {
  const [resultado, setResultado] = useState<string[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const { executar: automaticamente, mock } = useLocalSearchParams<{ executar?: string; mock?: string }>();
  const iniciou = useRef<string | null>(null);
  const executar = useCallback(async () => {
    setOcupado(true);
    const nome = `teste-orcafacil-${Date.now()}.db`;
    const saida: string[] = [];
    try {
      if (automaticamente === 'aceite') {
        const cadastro = await openDatabaseAsync(nome, { useNewConnection: true });
        try { await cadastrarServicosAceite(cadastro); }
        finally { await cadastro.closeAsync(); }
        saida.push('Cadastro sintético gravado no SQLite.');
        const revisao = await openDatabaseAsync(nome, { useNewConnection: true });
        try { await verificarAceiteTresServicos(revisao, enderecoApi); }
        finally { await revisao.closeAsync(); }
        const leitura = await openDatabaseAsync(nome, { useNewConnection: true });
        try { await verificarPersistenciaAceite(leitura); }
        finally { await leitura.closeAsync(); }
        saida.push('Banco reaberto após salvar. Três itens, quantidades, unidades, preços e subtotais conferidos.');
        saida.push('Revisão e confirmação verificadas com o backend simulado.');
        saida.push('Total confirmado e persistido: R$ 847,50.');
      } else {
        const db = await openDatabaseAsync(nome, { useNewConnection: true });
        try {
          await verificarCatalogo(db);
          saida.push('Catálogo e migrações: aprovado.');
          await verificarOrcamento(db);
          saida.push('Snapshots, idempotência e rollback: aprovados.');
          if (mock === '1') {
            await verificarFluxoMock(db, enderecoApi);
            saida.push('REST simulado, revisão humana e orçamento persistido: aprovados.');
          }
        } finally { await db.closeAsync(); }
      }
    } catch (erro) {
      saida.push(erro instanceof Error ? erro.message : 'Falha na suíte SQLite ou no backend simulado.');
    } finally {
      try { await deleteDatabaseAsync(nome); } catch { saida.push('Falha ao remover banco de teste.'); }
      setResultado(saida);
      setOcupado(false);
    }
  }, [automaticamente, mock]);

  useEffect(() => {
    const modo = automaticamente === 'aceite' ? 'aceite' : mock === '1' ? 'mock' : 'sqlite';
    if (__DEV__ && Platform.OS !== 'web' && (automaticamente === '1' || automaticamente === 'aceite') && iniciou.current !== modo) {
      iniciou.current = modo;
      void executar();
    }
  }, [automaticamente, executar, mock]);

  if (!__DEV__ || Platform.OS === 'web') return <Redirect href="/" />;
  return <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ gap: 16, padding: 20 }}>
    <Botao titulo="Executar suíte nativa" agir={executar} bloqueado={ocupado} />
    {resultado.map(linha => <ThemedText key={linha} accessibilityLiveRegion="polite">{linha}</ThemedText>)}
  </ScrollView>;
}
