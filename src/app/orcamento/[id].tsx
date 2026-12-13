import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, CircleCheck } from 'lucide-react-native';
import { useCallback } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';
import { Botao, Cartao } from '@/components/orcamento/controles';
import { AcoesPdf } from '@/components/orcamentos/acoes-pdf';
import { dataHora } from '@/components/orcamentos/linha-orcamento';
import { ThemedText } from '@/components/themed-text';
import { EstadoConsulta } from '@/components/ui/estado-consulta';
import { obterDetalhe } from '@/database/consultas-orcamento';
import type { ConexaoSql } from '@/database/tipos';
import { moeda } from '@/domain/orcamento/financeiro';
import { useConsulta } from '@/hooks/use-consulta';
import { useTheme } from '@/hooks/use-theme';

export default function Orcamento() {
  const { id } = useLocalSearchParams();
  const validado = z.string().min(1).safeParse(id);
  if (!validado.success) return <Ausente />;
  return <Detalhe key={validado.data} id={validado.data} />;
}

function Ausente() {
  return <View style={{ padding: 16, gap: 12 }}>
    <EstadoConsulta mensagem="Orçamento não encontrado neste dispositivo." />
    <Botao titulo="Voltar" icone={ArrowLeft} agir={() => router.canGoBack() ? router.back() : router.replace('/')} />
  </View>;
}

function Detalhe({ id }: { id: string }) {
  const tema = useTheme();
  const ler = useCallback((db: ConexaoSql) => obterDetalhe(db, id), [id]);
  const { resultado, recarregar } = useConsulta(ler, 'Não foi possível ler este orçamento.');
  if (resultado.estado === 'erro') return <EstadoConsulta repetir={recarregar} mensagem={resultado.mensagem} />;
  if (resultado.estado === 'carregando') return <EstadoConsulta mensagem="Lendo orçamento…" carregando />;
  const detalhe = resultado.dados;
  if (!detalhe) return <Ausente />;
  return <SafeAreaView edges={['left','right','bottom']} style={{ flex: 1 }}>
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
      <Cartao>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <CircleCheck color={tema.success} size={20} />
          <ThemedText type="smallBold" style={{ flex: 1 }}>Confirmado · {detalhe.origem === 'manual' ? 'Manual' : 'Inteligente'}</ThemedText>
        </View>
        <ThemedText type="title" accessibilityLabel={`Total de ${moeda(detalhe.totalCentavos)}`}>{moeda(detalhe.totalCentavos)}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">{dataHora(detalhe.confirmadoEm)}</ThemedText>
        <ThemedText selectable type="small" themeColor="textSecondary">ID {detalhe.id}</ThemedText>
      </Cartao>
      <ThemedText type="subtitle" accessibilityRole="header">Serviços ({detalhe.itens.length})</ThemedText>
      <Cartao>
        {detalhe.itens.map((item, indice) => <View key={item.id}
          style={{ gap: 6, borderTopColor: tema.border, borderTopWidth: indice ? 1 : 0, paddingTop: indice ? 12 : 0 }}>
          <ThemedText style={{ fontWeight: '700' }}>{item.snapshot.nome}</ThemedText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'space-between' }}>
            <ThemedText type="small" themeColor="textSecondary">{item.quantidade.replace('.', ',')} {item.snapshot.codigoUnidade} × {moeda(item.snapshot.precoCentavos)}</ThemedText>
            <ThemedText type="smallBold">{moeda(item.subtotalCentavos)}</ThemedText>
          </View>
        </View>)}
      </Cartao>
      <AcoesPdf detalhe={detalhe} />
    </ScrollView>
  </SafeAreaView>;
}
