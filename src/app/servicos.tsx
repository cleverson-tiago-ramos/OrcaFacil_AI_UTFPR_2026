import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Botao, Cartao } from '@/components/orcamento/controles';
import { FormularioServico } from '@/components/servicos/formulario-servico';
import { ThemedText } from '@/components/themed-text';
import { bancoLocal } from '@/database/connection';
import { salvarServico } from '@/database/catalogo-repository';
import { gerarId } from '@/database/id';
import type { Servico } from '@/domain/orcamento/catalogo';
import { moeda } from '@/domain/orcamento/financeiro';
import { useCatalogoLocal } from '@/hooks/use-catalogo-local';
import { useTheme } from '@/hooks/use-theme';

export default function Servicos() {
  const tema = useTheme();
  const { origem } = useLocalSearchParams<{ origem?: string }>();
  const { catalogo, recarregar } = useCatalogoLocal();
  const [edicao, setEdicao] = useState<Servico | null | undefined>(origem === 'orcamento' ? null : undefined);
  const [salvou, setSalvou] = useState(false);

  return <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: tema.background }} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
    <View style={styles.conteudo}>
      <ThemedText>Cadastre os serviços e preços usados nos orçamentos.</ThemedText>
      {catalogo.estado === 'carregando' && <ThemedText accessibilityLiveRegion="polite">Carregando catálogo…</ThemedText>}
      {catalogo.estado === 'erro' && <>
        <ThemedText accessibilityRole="alert">Não foi possível abrir o catálogo local.</ThemedText>
        <Botao titulo="Recarregar catálogo" agir={recarregar} secundario />
      </>}
      {salvou && <ThemedText accessibilityLiveRegion="polite">Serviço salvo no catálogo.</ThemedText>}
      {origem === 'orcamento' && catalogo.servicos.length > 0 && router.canGoBack() &&
        <Botao titulo="Voltar para a proposta" agir={() => router.back()} secundario />}
      {edicao !== undefined ? <FormularioServico key={edicao?.id ?? 'novo'} servico={edicao}
        fechar={() => setEdicao(undefined)} salvar={async dados => {
          try {
            const db = await bancoLocal();
            await salvarServico(db, { ...dados, id: edicao?.id ?? await gerarId(db) });
            recarregar();
            setSalvou(true);
            setEdicao(undefined);
          } catch { throw new Error('Não foi possível salvar o serviço no catálogo.'); }
        }} /> : <Botao titulo="Novo serviço" agir={() => setEdicao(null)} />}
      {catalogo.servicos.map(s => <Cartao key={s.id}>
        <ThemedText type="subtitle">{s.nome}</ThemedText>
        {s.descricao ? <ThemedText>{s.descricao}</ThemedText> : null}
        <ThemedText>{s.gratuito ? 'Gratuito' : moeda(s.precoCentavos)} / {s.codigoUnidade}</ThemedText>
        <Botao titulo={`Editar ${s.nome}`} agir={() => setEdicao(s)} secundario />
      </Cartao>)}
    </View>
  </ScrollView>;
}
const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 48 },
  conteudo: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: 16 },
});
